"use client";

import React from "react";
import { Config, WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { baseSepolia } from "viem/chains";
import { Web3ContextProvider } from "../_libs/wallet-kit/providers/Web3ContextProvider";
import { defaultConfig } from "../_libs/wallet-kit/configs/default-config";

const config = defaultConfig({
  ssr: true,
  chains: [baseSepolia],
}) as Config;

const queryClient = new QueryClient();

export const Web3Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Web3ContextProvider>{children}</Web3ContextProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};
