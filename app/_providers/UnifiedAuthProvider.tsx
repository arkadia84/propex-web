// src/app/_providers/UnifiedAuthProvider.tsx

"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { WalletProps } from "@/app/_libs/wallet-kit";
import { useConnect, useAccount, useDisconnect, useChainId, useSignMessage } from "wagmi";
import { generateNonce, requestEmailOtp, requestWhatsappOtp } from "@/app/_services/auth";
import { DataUserInfo, GoogleAuthResponse } from "@/app/_types/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { SiweMessage } from "siwe";
import { toast } from "react-hot-toast";
import { AxiosError } from "axios";
import { signIn, signOut, useSession } from "next-auth/react";
import { useGlobalContext } from "./GlobalContextProvider";
import { useAppSession } from "./SessionContext";
import { useUser } from "./UserProvider";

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
  const { session, status } = useAppSession();
  const { user } = useUser();

  const router = useRouter();
  const { clearUser } = useGlobalContext();

  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isLoggedIn = status === "authenticated";
  const userInfo = user ?? undefined;

  const loginWallet = async (wallet: WalletProps) => {
    connect({ connector: wallet.connector });
  };

  const loginGoogle = async (credential: GoogleAuthResponse): Promise<void> => {
    setIsLoading(true);
    try {
      const result = await signIn("google-one-tap", {
        credential: credential.credential,
        redirect: false,
        callbackUrl: "/",
      });

      if (result?.error) {
        console.error("❌ Sign in error:", result.error);
        throw new Error(result.error);
      }

      if (!result?.ok) {
        console.error("❌ Sign in not successful");
        throw new Error("Sign in failed");
      }

      // Redirect based on user status - will be handled by AuthGuard
    } catch (err) {
      console.error("❌ Google login failed:", err);
      toast.error("Google login failed. Please try again.");
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const loginEmail = async (otp: string) => {
    setIsLoading(true);
    try {
      const result = await signIn("email", {
        verificationToken: verificationToken || "",
        otp,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      setVerificationToken(null);
    } catch (err) {
      console.error("Email login failed:", err);
      if (err instanceof AxiosError) {
        toast.error(err.response?.data.message);
      } else {
        toast.error("Email login failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginWhatsapp = async (otp: string) => {
    setIsLoading(true);
    try {
      const result = await signIn("whatsapp", {
        verificationToken: verificationToken || "",
        otp,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      setVerificationToken(null);
    } catch (err) {
      console.error("WhatsApp login failed:", err);
      if (err instanceof AxiosError) {
        toast.error(err.response?.data.message);
      } else {
        toast.error("WhatsApp login failed");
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

      const result = await signIn("wallet", {
        message: JSON.stringify(message),
        signature,
        nonceToken,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error("Siwe verification failed:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    clearUser();
    disconnect();
    await signOut({ redirect: false });
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }

    // Small delay to ensure session is fully cleared
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Use window.location for hard redirect to clear all state
    window.location.href = "/login";
  };

  // Handle wallet auto login
  useEffect(() => {
    if (address && isConnected && !isLoggedIn) {
      handleSiweVerification();
    }
  }, [address, isConnected, isLoggedIn]);

  // Redirect based on user status after login
  // Only redirect to register if user is new AND doesn't have a role yet
  useEffect(() => {
    if (session?.newUser && userInfo && !userInfo.role) {
      if (referralCode) {
        router.push(`/register/profile?ref=${referralCode}`);
      } else {
        router.push("/register/profile");
      }
    }
  }, [session, userInfo, referralCode, router]);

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
