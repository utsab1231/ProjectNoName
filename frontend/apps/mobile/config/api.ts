import { setBaseURL } from "@choremon/api";

export const initApi = () => {
  const apiBaseUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://0.0.0.0:5146";

  setBaseURL(apiBaseUrl);
};
