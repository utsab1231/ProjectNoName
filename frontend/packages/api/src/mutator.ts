import axios, { AxiosHeaders, AxiosRequestConfig } from "axios";
import { tokenManager } from "./tokenManager";

let baseURL = "https://localhost:7146";

export const setBaseURL = (url: string) => {
  baseURL = url;
};

const instance = axios.create({ withCredentials: true });

// attach access token
instance.interceptors.request.use(async (config) => {
  const token = tokenManager.get();
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

// response interceptor handled in mutator retry logic below

const plainAxios = axios.create();

const shouldSkipRefresh = (url: string) => {
  const normalized = url.toLowerCase();
  return (
    normalized.includes("/api/auth/login") ||
    normalized.includes("/api/auth/register") ||
    normalized.includes("/api/auth/verify-otp") ||
    normalized.includes("/api/auth/refresh") ||
    normalized.includes("/api/auth/logout")
  );
};

export const mutator = <T extends any>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const controller = new AbortController();

  const makeRequest = () =>
    instance.request<T>({
      baseURL,
      ...config,
      ...options,
      signal: controller.signal,
    });

  const promise = makeRequest()
    .catch(async (err) => {
      const status = err?.response?.status;
      // if 401, attempt refresh only for protected-resource calls
      if (status === 401) {
        const originalRequest = err.config as AxiosRequestConfig & {
          _retry?: boolean;
        };
        // do not try to refresh if already retried
        if (originalRequest?._retry) {
          tokenManager.clear();
          // notify app to logout
          try {
            window.dispatchEvent(new CustomEvent("auth:logged_out"));
          } catch {}
          throw err;
        }

        // avoid refreshing for unauthenticated auth endpoints
        const url = (originalRequest?.url ?? "").toString();
        if (shouldSkipRefresh(url)) {
          tokenManager.clear();
          try {
            window.dispatchEvent(new CustomEvent("auth:logged_out"));
          } catch {}
          throw err;
        }

        try {
          // call refresh endpoint — refresh token is an HTTP-only cookie, so include credentials
          const resp = await plainAxios.post(
            `${baseURL}/api/auth/refresh`,
            {},
            { withCredentials: true, baseURL },
          );
          const data = resp.data as any;
          // expect response to include a new access token at `token` (AuthResponse)
          const newToken = data?.token;
          if (!newToken) {
            tokenManager.clear();
            try {
              window.dispatchEvent(new CustomEvent("auth:logged_out"));
            } catch {}
            throw err;
          }

          // set new token
          tokenManager.set(newToken);

          // mark as retried and retry original request
          try {
            (config as any)._retry = true;
          } catch {}
          if (originalRequest) originalRequest._retry = true;
          // remove existing Authorization header so request interceptor will attach the new token
          try {
            if ((config as any).headers) {
              const h = AxiosHeaders.from((config as any).headers);
              h.delete("Authorization");
              (config as any).headers = h;
            }
          } catch {}

          const retryRes = await makeRequest();
          return retryRes.data;
        } catch (refreshErr) {
          tokenManager.clear();
          try {
            window.dispatchEvent(new CustomEvent("auth:logged_out"));
          } catch {}
          throw refreshErr;
        }
      }
      throw err;
    })
    .then((res) => (res as any).data ?? res) as Promise<T>;

  // @ts-ignore — React Query calls this on unmount / query key change
  promise.cancel = () => controller.abort();

  return promise;
};
