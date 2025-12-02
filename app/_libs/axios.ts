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
      console.log("🔐 Axios: Token attached to request");
    } else {
      console.warn("⚠️ Axios: No session token found for authenticated request");
      // Let the request proceed - the backend will return 401 if needed
      // This prevents the interceptor from breaking the session
    }
    return config;
  },
  (error) => {
    console.error("❌ Axios interceptor error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 errors
propexAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.error("❌ Axios: 401 Unauthorized - Token may be invalid");
      // Don't automatically sign out - let the component handle it
    }
    return Promise.reject(error);
  }
);

// Legacy instance for backwards compatibility
export const instanceApi = propexPublicAPI;
