import axios from "axios";

const getBackendEndpoint = (): string => {
  if (typeof window !== "undefined" && window.APP_CONFIG) {
    return window.APP_CONFIG.BACKEND_ENDPOINT;
  }
  return import.meta.env.DEV ? 'http://localhost:3000' : '';
};

const backendEndpoint = getBackendEndpoint().replace(/\/+$/, '');

export const axiosInstance = axios.create({
  baseURL: `${backendEndpoint}/api/`,
  withCredentials:  window.APP_CONFIG.APP_ENV !== "dev",
});