let accessToken: string | null = null;
let refreshToken: string | null = null;

export const tokenManager = {
  get: () => accessToken,
  getRefresh: () => refreshToken,
  set: (token: string | null) => {
    accessToken = token;
  },
  setRefresh: (token: string | null) => {
    refreshToken = token;
  },
  setAll: (acc: string | null, refresh: string | null) => {
    accessToken = acc;
    refreshToken = refresh;
  },
  clear: () => {
    accessToken = null;
    refreshToken = null;
  },
};
