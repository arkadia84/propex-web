import "next-auth";
import "next-auth/jwt";
import { DataUserInfo } from "./auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    provider: string;
    newUser?: boolean;
    user: DataUserInfo;
  }

  interface User {
    accessToken?: string;
    provider?: string;
    newUser?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    provider?: string;
    newUser?: boolean;
  }
}

