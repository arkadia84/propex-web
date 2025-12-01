import axios from "axios";
import { getSession } from "next-auth/react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// Public API instance without authentication
export const propexPublicAPI = axios.create({
  baseURL: apiUrl,
});

// Authenticated API instance with interceptor
export const propexAPI = axios.create({
  baseURL: apiUrl,
});

// Add request interceptor to attach the token from next-auth session
propexAPI.interceptors.request.use(
  async (config) => {
    const session = await getSession();
    
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    } else {
      throw new Error("No session token found");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Legacy instance for backwards compatibility
export const instanceApi = propexPublicAPI;
