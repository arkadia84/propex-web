import axios from "axios";
import { isJsonString } from "../_helpers";
import CryptoJsHelper from "../_helpers/crypto-js-helper";

const cryptoJsHelper = new CryptoJsHelper();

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
      const ls = localStorage.getItem("global-state");
      const decrypLs = cryptoJsHelper.decrypt(ls || "");
      let token = null;

      if (isJsonString(decrypLs)) {
        const parsed = JSON.parse(decrypLs);
        token = parsed.token;
      };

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
