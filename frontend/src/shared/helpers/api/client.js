import axios from "axios";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(ACCESS_TOKEN);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Shared by all requests that fail at the same time, so that only one refresh is sent.
let pendingRefresh = null;

function refreshAccessToken() {
  if (!pendingRefresh) {
    // Plain axios, so that a rejected refresh does not trigger another one.
    pendingRefresh = axios
      .post(`${import.meta.env.VITE_API_URL}/api/auth/refresh`, {
        refreshToken: localStorage.getItem(REFRESH_TOKEN),
      })
      .then((res) => {
        localStorage.setItem(ACCESS_TOKEN, res.data.accessToken);
        return res.data.accessToken;
      })
      .finally(() => {
        pendingRefresh = null;
      });
  }
  return pendingRefresh;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const canRefresh =
      error.response?.status === 401 &&
      !request.retried &&
      !request.url.startsWith("/api/auth/") &&
      localStorage.getItem(REFRESH_TOKEN);

    if (!canRefresh) return Promise.reject(error);

    try {
      await refreshAccessToken();
    } catch (refreshError) {
      // Only a rejected token ends the session. A network failure does not.
      if (refreshError.response?.status === 401) {
        localStorage.clear();
        window.location.assign("/login");
      }
      return Promise.reject(error);
    }

    // The request interceptor adds the new access token.
    return apiClient({ ...request, retried: true });
  }
);

export { apiClient };
export default apiClient;
