// Axios configuration and interceptors for API calls

import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { API_BASE_URL } from "../constants/api";

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for session-based auth (cookies)
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // You can add auth tokens here if needed
    // For session-based auth, cookies are automatically sent with withCredentials: true

    if (!config.baseURL) {
      config.baseURL = API_BASE_URL;
    }

    const resolvedUrl = `${config.baseURL ?? ""}${config.url ?? ""}`;

    console.log(`[API Request] ${config.method?.toUpperCase()} ${resolvedUrl}`);
    return config;
  },
  (error: AxiosError) => {
    console.error("[API Request Error]", error);
    return Promise.reject(error);
  },
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(
      `[API Response] ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`,
    );
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status, data } = error.response;

      console.error(`[API Error] Status: ${status}`, data);

      // Handle specific error cases
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          console.error("Unauthorized access - redirecting to login");
          // Clear any stored auth state
          localStorage.removeItem("isAuthenticated");
          // Optionally redirect to login
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          break;

        case 403:
          // Forbidden - user doesn't have permission
          console.error("Access forbidden - insufficient permissions");
          break;

        case 404:
          console.error("Resource not found");
          break;

        case 500:
          console.error("Internal server error");
          break;

        default:
          console.error("An error occurred:", error.message);
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error("[API Error] No response received:", error.request);
      console.error("Network error - please check your connection");
    } else {
      // Something happened in setting up the request
      console.error("[API Error] Request setup error:", error.message);
    }

    return Promise.reject(error);
  },
);

// Helper function to handle API errors consistently
export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.details) {
    return error.response.data.details.join(", ");
  }
  if (error.message) {
    return error.message;
  }
  return "An unexpected error occurred";
};

export default api;
