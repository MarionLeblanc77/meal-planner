import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import toCamelCase from "./caseConvertor";

interface RetryableAxiosRequestConfig extends AxiosRequestConfig {
  isRetry?: boolean;
}

interface QueueItem {
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}

let isRefreshing = false;
let failedQueue: QueueItem[] = [];
let accessToken: string | null = null;

const getBackendEndpoint = (): string => {
  if (typeof window !== "undefined" && window.APP_CONFIG) {
    return window.APP_CONFIG.BACKEND_ENDPOINT;
  }
  return "http://localhost:3000";
};

const processQueue = (error: unknown) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(null);
    }
  });
  failedQueue = [];
};

export const axiosInstance = axios.create({
  baseURL: `${getBackendEndpoint()}/`,
  withCredentials: true,
});

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

axiosInstance.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    response.data = toCamelCase(response.data);
    return response;
  },
  async (error) => {
    const originalRequest = error.config as RetryableAxiosRequestConfig;

    if (
      error.response?.status === 401 &&
      !originalRequest.isRetry &&
      !originalRequest.url?.includes("/auth/refresh_token")
    ) {
      
      if (isRefreshing) {
        return new Promise<AxiosResponse>((resolve, reject) => {
          failedQueue.push({
            resolve: async () => {
              try {
                const response = await axiosInstance(originalRequest);
                resolve(response);
              } catch (retryError) {
                reject(retryError);
              }
            },
            reject,
          });
        });
      }

      originalRequest.isRetry = true;
      isRefreshing = true;

      try {        
        const response = await axiosInstance.get("/auth/refresh_token");
        setAccessToken(response.data.accessToken);
        processQueue(null);
        return await axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        localStorage.removeItem("rememberMe");
        window.location.href = "/";
        return await Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);