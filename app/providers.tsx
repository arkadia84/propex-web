import { JotaiProvider } from "./_providers/jotaiProviders";
import { ReactQueryProvider } from "./_providers/reactQueryProviders";
import { GlobalContextProvider } from "./_providers/stores";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReactQueryProvider>
      <JotaiProvider>
        <GlobalContextProvider>
        {children}
        </GlobalContextProvider>
      </JotaiProvider>
    </ReactQueryProvider>
  );
};
