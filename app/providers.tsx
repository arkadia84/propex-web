import { ReactQueryProvider } from "./_providers/ReactQueryProvider";
import { GlobalContextProvider } from "./_providers/GlobalContextProvider";
import { Web3Provider } from "./_providers/Web3Provider";
import { UnifiedAuthProvider } from "./_providers/UnifiedAuthProvider";
import { JotaiProvider } from "./_providers/JotaiProvider";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReactQueryProvider>
      <JotaiProvider>
        <GlobalContextProvider>
          <Web3Provider>
            <UnifiedAuthProvider>{children}</UnifiedAuthProvider>
          </Web3Provider>
        </GlobalContextProvider>
      </JotaiProvider>
    </ReactQueryProvider>
  );
};
