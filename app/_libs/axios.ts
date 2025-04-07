import axios from "axios";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export const instanceApi = axios.create({
  baseURL: apiUrl,
});

export const apiWithToken = () => {
  const instance = axios.create({
    baseURL: apiUrl,
  });

  instance.interceptors.request.use(
    (config) => {
      let token = localStorage.getItem("token");

      if (token && token.startsWith('"') && token.endsWith('"')) {
        token = token.slice(1, -1);
      }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        throw new Error("No session token found");
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return instance;
};

export const api = () => {
  return axios.create({
    baseURL: apiUrl,
  });
};

export const propexAPI = apiWithToken();
export const propexPublicAPI = api();
