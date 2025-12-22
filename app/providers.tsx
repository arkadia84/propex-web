"use client";
import { ReactQueryProvider } from "./_providers/ReactQueryProvider";
import { GlobalContextProvider } from "./_providers/GlobalContextProvider";
import { Web3Provider } from "./_providers/Web3Provider";
import { UnifiedAuthProvider } from "./_providers/UnifiedAuthProvider";
import { JotaiProvider } from "./_providers/JotaiProvider";
import { ChatProvider } from "./_providers/ChatProvider";
import { SessionContextProvider } from "./_providers/SessionContext";
import { UserProvider } from "./_providers/UserProvider";
import AuthGuard from "./_providers/AuthGuard";
import { Suspense } from "react";
import { LoadingState } from "./_components/ui/LoadingState";
import { SessionProvider } from "next-auth/react";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
      <SessionContextProvider>
        <ReactQueryProvider>
          <UserProvider>
            <JotaiProvider>
              <GlobalContextProvider>
                <Web3Provider>
                  <Suspense fallback={<LoadingState isLoading={true} message="Loading..." />}>
                    <UnifiedAuthProvider>
                      <ChatProvider>
                        <AuthGuard>{children}</AuthGuard>
                      </ChatProvider>
                    </UnifiedAuthProvider>
                  </Suspense>
                </Web3Provider>
              </GlobalContextProvider>
            </JotaiProvider>
          </UserProvider>
        </ReactQueryProvider>
      </SessionContextProvider>
    </SessionProvider>
  );
};
