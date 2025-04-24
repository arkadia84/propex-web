import { AxiosResponse } from "axios";
import { propexPublicAPI, propexAPI } from "../_libs/axios";
import { DataUserInfo, IRequestAuth, IRequestRole } from "../_types/auth";
import { IResponseData } from "../_types/global";

// Google OAuth Configuration
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_REDIRECT_URI = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI;

// Telegram Bot Configuration
// const TELEGRAM_BOT_NAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME;

if (!GOOGLE_CLIENT_ID || !GOOGLE_REDIRECT_URI) {
  throw new Error("Missing Google OAuth configuration");
}

// if (!TELEGRAM_BOT_NAME) {
//   throw new Error("Missing Telegram Bot configuration");
// }

export const authLogin = async (data: IRequestAuth) =>
  await propexPublicAPI.post<IRequestAuth, AxiosResponse<IResponseData<string>>>("/auth/login", data).then((res) => res.data);

export const postSelectRole = async (data: IRequestRole) =>
  await propexPublicAPI.post<IRequestAuth, AxiosResponse<IResponseData<string>>>("/auth/role", data).then((res) => res.data);

export const getInfo = async () =>
  await propexAPI.get<AxiosResponse<IResponseData<DataUserInfo>>>("/auth").then((res) => res.data);

// Google Auth
export const getGoogleAuthUrl = () => {
  // const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";
  // const options = {
  //   redirect_uri: GOOGLE_REDIRECT_URI,
  //   client_id: GOOGLE_CLIENT_ID,
  //   access_type: "offline",
  //   response_type: "code",
  //   prompt: "consent",
  //   scope: [
  //     "https://www.googleapis.com/auth/userinfo.profile",
  //     "https://www.googleapis.com/auth/userinfo.email",
  //   ].join(" "),
  // };

  // const qs = new URLSearchParams(options);
  // return `${rootUrl}?${qs.toString()}`;
};

export const handleGoogleCallback = async (code: string) => {
  try {
    const response = await propexPublicAPI.post("/auth/google/callback", { code });
    return response.data;
  } catch (error) {
    console.error("Google callback error:", error);
    throw error;
  }
};

// Telegram Auth
// export const getTelegramAuthUrl = () => {
//   return `https://t.me/${TELEGRAM_BOT_NAME}?start=auth`;
// };

// export const handleTelegramCallback = async (data: {
//   id: number;
//   first_name: string;
//   last_name?: string;
//   username?: string;
//   photo_url?: string;
//   auth_date: number;
//   hash: string;
// }) => {
//   try {
//     const response = await propexPublicAPI.post("/auth/telegram/callback", data);
//     return response.data;
//   } catch (error) {
//     console.error("Telegram callback error:", error);
//     throw error;
//   }
// };

