import { JotaiProvider } from "./_providers/jotaiProviders";
import { ReactQueryProvider } from "./_providers/reactQueryProviders";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReactQueryProvider>
      <JotaiProvider>{children}</JotaiProvider>
    </ReactQueryProvider>
  );
};
