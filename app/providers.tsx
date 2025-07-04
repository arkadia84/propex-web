import { ReactQueryProvider } from "./_providers/ReactQueryProvider";
import { GlobalContextProvider } from "./_providers/GlobalContextProvider";
import { Web3Provider } from "./_providers/Web3Provider";
import { UnifiedAuthProvider } from "./_providers/UnifiedAuthProvider";
import { JotaiProvider } from "./_providers/JotaiProvider";
import { ChatProvider } from "./_providers/ChatProvider";
import AuthGuard from "./_components/AuthGuard";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReactQueryProvider>
      <JotaiProvider>
        <GlobalContextProvider>
          <Web3Provider>
            <UnifiedAuthProvider>
              <ChatProvider>
                <AuthGuard>
                  {children}
                </AuthGuard>
              </ChatProvider>
            </UnifiedAuthProvider>
          </Web3Provider>
        </GlobalContextProvider>
      </JotaiProvider>
    </ReactQueryProvider >
  );
};
