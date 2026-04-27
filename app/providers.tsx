"use client";

import dynamic from "next/dynamic";

import { ReactQueryProvider } from "./_providers/ReactQueryProvider";
import { GlobalContextProvider } from "./_providers/GlobalContextProvider";
import { Web3Provider } from "./_providers/Web3Provider";
import { UnifiedAuthProvider } from "./_providers/UnifiedAuthProvider";
import { ChatProvider } from "./_providers/ChatProvider";
import { SessionContextProvider } from "./_providers/SessionContext";
import { UserProvider } from "./_providers/UserProvider";
import { AuthDialogProvider } from "./_providers/AuthDialogProvider";
import AuthGuard from "./_providers/AuthGuard";
import { Suspense } from "react";
import { LoadingState } from "./_components/ui/LoadingState";
import { SessionProvider } from "next-auth/react";
import GoogleOneTap from "./_components/GoogleOneTap";
const MoonPayProvider = dynamic(
  () => import("@moonpay/moonpay-react").then((mod) => mod.MoonPayProvider),
  { ssr: false }
);

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <MoonPayProvider apiKey={process.env.NEXT_PUBLIC_MOONPAY_API_KEY ?? ""}>
      <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
        <SessionContextProvider>
          <ReactQueryProvider>
            <UserProvider>
              <GlobalContextProvider>
                <Web3Provider>
                  <Suspense fallback={<LoadingState isLoading={true} message="Loading..." />}>
                    <UnifiedAuthProvider>
                      <ChatProvider>
                        <AuthDialogProvider>
                          <GoogleOneTap />
                          <AuthGuard>{children}</AuthGuard>
                        </AuthDialogProvider>
                      </ChatProvider>
                    </UnifiedAuthProvider>
                  </Suspense>
                </Web3Provider>
              </GlobalContextProvider>
            </UserProvider>
          </ReactQueryProvider>
        </SessionContextProvider>
      </SessionProvider>
    </MoonPayProvider>
  );
};
