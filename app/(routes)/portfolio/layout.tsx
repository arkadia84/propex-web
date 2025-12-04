import { PortfolioProvider } from "@/app/_providers/PortfolioProvider";

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <PortfolioProvider>{children}</PortfolioProvider>;
}
