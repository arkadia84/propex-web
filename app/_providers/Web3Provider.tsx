"use client";
import React from "react";
import { Config, WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { XellarKitProvider, defaultConfig, darkTheme } from "@xellar/kit";
import { polygonAmoy } from "viem/chains";

const xellarEnv = process.env.NEXT_PUBLIC_XELLAR_ENV as "sandbox" | "production";

const config = defaultConfig({
  appName: "Xellar",
  // Required for WalletConnect
  walletConnectProjectId: process.env.NEXT_PUBLIC_XELLAR_CONNECT_PROJECT_ID || '',
  // Required for Xellar Passport
  xellarAppId: process.env.NEXT_PUBLIC_XELLAR_APP_ID || '',
  xellarEnv: xellarEnv,
  ssr: false, // Use this if you're using Next.js App Router
  chains: [polygonAmoy],
}) as Config;

const queryClient = new QueryClient();

export const Web3Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <XellarKitProvider
          theme={darkTheme}
          showConfirmationModal={true}
        >
          {children}
        </XellarKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}; 