import { SiweMessage } from "siwe";

export type LoginProvider = "wallet" | "google" | "email";

export interface WalletLoginPayload {
  message: SiweMessage;
  signature: string;
  nonceToken: string;
}

export interface GoogleLoginPayload {
  credential: string;
}

export interface EmailLoginPayload {
  verificationToken: string;
  otp: string;
}

export type IRequestAuth =
  | ({
      provider: "wallet";
    } & WalletLoginPayload)
  | ({
      provider: "google";
    } & GoogleLoginPayload)
  | ({
      provider: "email";
    } & EmailLoginPayload);

export interface IRequestEmail {
  email: string;
}

export interface IRequestRole {
  accessToken: string;
  role: 1 | 2; // 1 = investor, 2 = owner
}

export interface DataUserInfo {
  id: number;
  username: string | null;
  name: string | null;
  email: string | null;
  profilePicture: string | null;
  authProvider: string | null;
  role: null | 1 | 2;
  baseAddress: string | null;
  verified: boolean | null;
  premium: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  wallets: Wallet[] | null;
}

export interface Wallet {
  id: number;
  network: string;
  address: string;
  symbol: string;
  decimals: number;
  balance: string;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface GoogleAuthResponse {
  clientId: string;
  credential: string;
  client_id: string;
  select_by: string;
}

export interface IResponseAuth {
  token: string;
  newUser: boolean | null;
}

export interface IResponseNonce {
  nonce: string;
  nonceToken: string;
}

export interface IRequestProfile {
  name: string,
  profilePicture?: string,
  role: number
}