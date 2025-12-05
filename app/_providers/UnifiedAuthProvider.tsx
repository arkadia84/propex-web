// src/app/_providers/UnifiedAuthProvider.tsx

"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { WalletProps } from "@/app/_libs/wallet-kit";
import { useConnect, useAccount, useDisconnect, useChainId, useSignMessage } from "wagmi";
import {
  authLogin,
  generateNonce,
  requestEmailOtp,
  requestWhatsappOtp,
} from "@/app/_services/auth";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { DataUserInfo, GoogleAuthResponse } from "@/app/_types/auth";
import useSWR from "swr";
import { propexAPI } from "../_libs/axios";
import { useRouter, useSearchParams } from "next/navigation";
import { SiweMessage } from "siwe";
import { toast } from "react-hot-toast";
import { AxiosError } from "axios";

interface UnifiedAuthContextType {
  isLoggedIn: boolean;
  loginWallet: (wallet: WalletProps) => void;
  loginGoogle: (credential: GoogleAuthResponse) => Promise<void>;
  loginEmail: (otp: string) => void;
  loginWhatsapp: (otp: string) => void;
  handleRequestEmailOtp: (email: string) => void;
  handleRequestWhatsappOtp: (phoneNumber: string) => void;
  logout: () => void;
  walletAddress?: string;
  userInfo?: DataUserInfo;
  isLoading: boolean;
}

const UnifiedAuthContext = createContext<UnifiedAuthContextType | undefined>(undefined);

export const UnifiedAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { connect } = useConnect();
  const { signMessageAsync } = useSignMessage();
  const chainId = useChainId();
  const params = useSearchParams();
  const referralCode = params.get("ref");

  const { state, dispatch } = useGlobalContext();
  const router = useRouter();

  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isLoggedIn = !!(state.token || isConnected);

  const { data: userInfo } = useSWR(state.token ? "/auth" : null, async (url) => {
    const { data } = await propexAPI.get(url);
    return data.data;
  });

  useEffect(() => {
    console.log("UnifiedAuthProvider - Updating user in global state:", userInfo);
    dispatch({ user: userInfo });
  }, [userInfo]);

  const loginWallet = async (wallet: WalletProps) => {
    connect({ connector: wallet.connector });
  };

  const loginGoogle = async (credential: GoogleAuthResponse): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await authLogin({
        provider: "google",
        credential: credential.credential,
      });
      dispatch({
        token: res.data.token,
        tokenGoogle: credential.credential,
        loginMethod: "google",
      });

      // Handle redirection based on user status
      if (res.data.newUser) {
        if (referralCode) {
          router.push(`/register/profile?ref=${referralCode}`);
        } else {
          router.push("/register/profile");
        }
      }

      console.log(res.data);
    } catch (err) {
      console.error("Google login failed:", err);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const loginEmail = async (otp: string) => {
    setIsLoading(true);
    try {
      const res = await authLogin({
        provider: "email",
        verificationToken: verificationToken || "",
        otp,
      });
      setVerificationToken(null);
      console.log("UnifiedAuthProvider - Email login successful:", res.data);
      dispatch({ token: res.data.token, loginMethod: "email" });

      // Handle redirection based on user status
      if (res.data.newUser) {
        console.log("UnifiedAuthProvider - New user, redirecting to profile");
        if (referralCode) {
          router.push(`/register/profile?ref=${referralCode}`);
        } else {
          router.push("/register/profile");
        }
      } else {
        console.log("UnifiedAuthProvider - Existing user, letting AuthGuard handle redirection");
        // For existing users, let AuthGuard handle the redirection
        // The user data will be fetched by SWR and AuthGuard will redirect accordingly
      }
    } catch (err) {
      console.error("Email login failed:", err);
      if (err instanceof AxiosError) {
        toast.error(err.response?.data.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginWhatsapp = async (otp: string) => {
    setIsLoading(true);
    try {
      const res = await authLogin({
        provider: "whatsapp",
        verificationToken: verificationToken || "",
        otp,
      });
      setVerificationToken(null);
      dispatch({ token: res.data.token, loginMethod: "whatsapp" });

      // Handle redirection based on user status
      if (res.data.newUser) {
        if (referralCode) {
          router.push(`/register/profile?ref=${referralCode}`);
        } else {
          router.push("/register/profile");
        }
      }
    } catch (err) {
      console.error("WhatsApp login failed:", err);
      if (err instanceof AxiosError) {
        toast.error(err.response?.data.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestEmailOtp = async (email: string) => {
    try {
      const res = await requestEmailOtp({ email });
      setVerificationToken(res.data);
    } catch (err) {
      console.error("Email verification failed:", err);
    }
  };

  const handleRequestWhatsappOtp = async (phoneNumber: string) => {
    try {
      const res = await requestWhatsappOtp({ phoneNumber });
      setVerificationToken(res.data);
    } catch (err) {
      console.error("Whatsapp verification failed:", err);
    }
  };

  const handleSiweVerification = async () => {
    setIsLoading(true);
    try {
      const { data } = await generateNonce();
      const { nonce, nonceToken } = data;

      // Build message
      const message = new SiweMessage({
        domain: window.location.host,
        address,
        statement: "Sign in to access Propex",
        uri: window.location.origin,
        version: "1",
        chainId,
        nonce,
      });

      const signature = await signMessageAsync({ message: message.prepareMessage() });

      const { data: response } = await authLogin({
        provider: "wallet",
        message,
        signature,
        nonceToken,
      });

      // Register
      dispatch({ token: response.token, loginMethod: "wallet" });

      if (response.newUser) {
        if (referralCode) {
          router.push(`/register/profile?ref=${referralCode}`);
        } else {
          router.push("/register/profile");
        }
      }
    } catch (error) {
      console.error("Siwe verification failed:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    disconnect();
    dispatch({ token: undefined, user: undefined, tokenGoogle: undefined, loginMethod: "none" });
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  };

  // Handle logout if 401
  useEffect(() => {
    // Axios interceptor to catch 401 errors and logout
    const interceptor = propexAPI.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.response?.status === 401) {
          logout();
          toast.error("Session expired. Please login again.");
          router.push("/login");
        }
        return Promise.reject(error);
      }
    );
    return () => {
      propexAPI.interceptors.response.eject(interceptor);
    };
    // We want to set this up once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle wallet auto login
  useEffect(() => {
    if (address && isConnected && !state.token) {
      handleSiweVerification();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, isConnected]);

  return (
    <UnifiedAuthContext.Provider
      value={{
        isLoggedIn,
        loginWallet,
        loginGoogle,
        loginEmail,
        loginWhatsapp,
        handleRequestEmailOtp,
        handleRequestWhatsappOtp,
        logout,
        walletAddress: address,
        userInfo: userInfo || undefined,
        isLoading,
      }}
    >
      {children}
    </UnifiedAuthContext.Provider>
  );
};

export const useUnifiedAuth = () => {
  const context = useContext(UnifiedAuthContext);
  if (context === undefined) {
    throw new Error("useUnifiedAuth must be used within UnifiedAuthProvider");
  }
  return context;
};
