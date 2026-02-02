import axios from "axios";
import { getSession, signOut } from "next-auth/react";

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
      console.warn("⚠️ Axios: No session token found for authenticated request");
      // Let the request proceed - the backend will return 401 if needed
      // This prevents the interceptor from breaking the session
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 errors and FAST_JWT_EXPIRED
propexAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Check for FAST_JWT_EXPIRED code in various possible response structures
    const errorData = error.response?.data;
    const errorCode = 
      errorData?.code || 
      errorData?.error?.code || 
      errorData?.errorCode ||
      errorData?.message?.code;

    if (errorCode === "FAST_JWT_EXPIRED" || errorCode === "VERSION_MISMATCH") {
      // Immediately sign out the user
      await signOut({ redirect: false });
      // Redirect to login page
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // Don't automatically sign out - let the component handle it
    }
    return Promise.reject(error);
  }
);

// Legacy instance for backwards compatibility
export const instanceApi = propexPublicAPI;

export const beehiivAPI = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_BEEHIIV_PUBLIC_API_URL}/${process.env.NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID}`,
  headers: {
    Authorization: `Bearer ${process.env.NEXT_PUBLIC_BEEHIIV_API_KEY}`,
    "Content-Type": "application/json",
  },
});
