import { SiweMessage } from "siwe";

export type LoginProvider = "wallet" | "google" | "email" | "whatsapp";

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

export interface WhatsappLoginPayload {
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
    } & EmailLoginPayload)
  | ({
      provider: "whatsapp";
    } & WhatsappLoginPayload);

export interface IRequestEmail {
  email: string;
}

export interface IRequestWhatsapp {
  phoneNumber: string;
}

export interface IRequestRole {
  accessToken: string;
  role: 1 | 2; // 1 = investor, 2 = owner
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

export interface IRequestSetReferrer {
  referralCode: string
}

export interface DataUserInfo {
  id:                number;
  username:          string;
  name:              string;
  email:             string;
  profilePicture:    string;
  authProvider:      string;
  role:              number;
  baseAddress:       string;
  verificationToken: null;
  smartAccountId:    string;
  aaEthereumId:      string;
  verified:          boolean;
  createdAt:         Date;
  updatedAt:         Date;
  wallets:           Wallet[];
  refererId
: 
null
referralCode
: 
"XQ7SPOS4"
}

export type LoginMethod = "google" | "email" | "whatsapp" | "wallet";
