import { AxiosResponse } from "axios";
import { propexPublicAPI, propexAPI } from "../_libs/axios";
import {
  DataUserInfo,
  IRequestAuth,
  IRequestEmail,
  IRequestRole,
  IResponseAuth,
  IResponseNonce,
  IRequestProfile,
  IRequestWhatsapp,
  IRequestSetReferrer,
} from "../_types/auth";
import { IResponseData } from "../_types/global";
import { ReferralResponse } from "../_types/referral";

// Google OAuth Configuration
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_REDIRECT_URI = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI;

if (!GOOGLE_CLIENT_ID || !GOOGLE_REDIRECT_URI) {
  throw new Error("Missing Google OAuth configuration");
}

export const authLogin = async (data: IRequestAuth) =>
  await propexPublicAPI
    .post<IRequestAuth, AxiosResponse<IResponseData<IResponseAuth>>>("/auth/login", data)
    .then((res) => res.data);

export const generateNonce = async () =>
  await propexPublicAPI.get<IResponseData<IResponseNonce>>("/auth/nonce").then((res) => res.data);

export const requestEmailOtp = async (data: IRequestEmail) =>
  await propexPublicAPI
    .post<IRequestEmail, AxiosResponse<IResponseData<string>>>("/auth/request-otp", data)
    .then((res) => res.data);

export const requestWhatsappOtp = async (data: IRequestWhatsapp) =>
  await propexPublicAPI
    .post<
      IRequestWhatsapp,
      AxiosResponse<IResponseData<string>>
    >("/auth/request-whatsapp-otp", data)
    .then((res) => res.data);

export const postVerifiedStatus = async (data: { verified: boolean }) =>
  await propexAPI
    .post<{ verified: boolean }, AxiosResponse<IResponseData<string>>>("/auth/verified", data)
    .then((res) => res.data);
// User Info

export const postSelectRole = async (data: IRequestRole) =>
  await propexPublicAPI
    .post<IRequestAuth, AxiosResponse<IResponseData<string>>>("/auth/role", data)
    .then((res) => res.data);

export const updateProfile = async (data: IRequestProfile) =>
  await propexAPI
    .put<IRequestProfile, AxiosResponse<IResponseData<string>>>("/auth/profile", data)
    .then((res) => res.data);

export const setReferrer = async (data: IRequestSetReferrer) =>
  await propexAPI
    .post<IRequestSetReferrer, AxiosResponse<IResponseData<string>>>("/auth/referer", data)
    .then((res) => res.data);

export const getReferral = async (params: { page: number; limit: number }) =>
  await propexAPI
    .get<IResponseData<ReferralResponse>>("/auth/referrals", { params })
    .then((res) => res.data.data);

export const getInfo = async () =>
  await propexAPI.get<IResponseData<DataUserInfo>>("/auth").then((res) => res.data);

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
