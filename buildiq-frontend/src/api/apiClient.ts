import axios from "axios";
import type { AxiosError, AxiosResponse } from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error(
    "Missing VITE_API_BASE_URL. Create .env.development / .env.production in project root.",
  );
}

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

type BackendError = {
  message?: string;
  error?: string;
  detail?: string;
};

api.interceptors.request.use((config) => {
  const method = (config.method ?? "get").toLowerCase();
  if (["post", "put", "patch"].includes(method)) {
    config.headers = config.headers ?? {};
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<unknown>) => {
    // erro de rede / CORS / timeout
    if (!error.response) {
      return Promise.reject(new Error("Network error. Check your connection."));
    }

    const { status, data } = error.response;

    let backendMessage = "Unexpected error";

    if (typeof data === "object" && data !== null) {
      const err = data as BackendError;
      backendMessage = err.message || err.error || err.detail || backendMessage;
    }

    switch (status) {
      case 400:
        return Promise.reject(new Error(backendMessage));
      case 401:
        return Promise.reject(new Error("Unauthorized"));
      case 403:
        return Promise.reject(new Error("Forbidden"));
      case 404:
        return Promise.reject(new Error("Resource not found"));
      case 409:
        return Promise.reject(new Error(backendMessage || "Conflict"));
      case 500:
        return Promise.reject(new Error("Internal server error"));
      default:
        return Promise.reject(new Error(backendMessage));
    }
  },
);
