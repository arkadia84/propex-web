"use client";

import { QueryObserverResult, useQuery } from "@tanstack/react-query";
import { ReactNode, createContext, useContext } from "react";
import { getListPortfolio, getPortfolioStats } from "@/app/_services/portfolio";
import { PortfolioItem, IResponsePortfolioStats } from "@/app/_types/portfolio";
import { useUnifiedAuth } from "./UnifiedAuthProvider";

interface PortfolioProviderProps {
  children: ReactNode;
}

interface PortfolioContextType {
  portfolio: PortfolioItem[];
  isPortfolioLoading: boolean;
  portfolioError: Error | null;
  refetchPortfolio: () => Promise<QueryObserverResult<PortfolioItem[], Error>>;

  portfolioStats: IResponsePortfolioStats | null;
  isPortfolioStatsLoading: boolean;
  portfolioStatsError: Error | null;
  refetchPortfolioStats: () => Promise<QueryObserverResult<IResponsePortfolioStats, Error>>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

// Query keys for React Query
const portfolioQueryKeys = {
  portfolio: ["portfolio"] as const,
  portfolioStats: ["portfolio-stats"] as const,
};

export function PortfolioProvider({ children }: PortfolioProviderProps) {
  const { userInfo } = useUnifiedAuth();

  // Fetch portfolio list
  const {
    data: portfolioData,
    isLoading: isPortfolioLoading,
    error: portfolioError,
    refetch: refetchPortfolio,
  } = useQuery({
    queryKey: portfolioQueryKeys.portfolio,
    queryFn: async () => {
      const res = await getListPortfolio();
      return res.data.data;
    },
    enabled: !!userInfo,
  });

  // Fetch portfolio stats
  const {
    data: portfolioStatsData,
    isLoading: isPortfolioStatsLoading,
    error: portfolioStatsError,
    refetch: refetchPortfolioStats,
  } = useQuery({
    queryKey: portfolioQueryKeys.portfolioStats,
    queryFn: async () => {
      const res = await getPortfolioStats();
      return res.data;
    },
    enabled: !!userInfo,
  });

  const value: PortfolioContextType = {
    portfolio: portfolioData ?? [],
    isPortfolioLoading,
    portfolioError,
    refetchPortfolio,

    portfolioStats: portfolioStatsData ?? null,
    isPortfolioStatsLoading,
    portfolioStatsError,
    refetchPortfolioStats,
  };

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (context === undefined) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
}
