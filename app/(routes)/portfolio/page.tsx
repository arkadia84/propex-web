"use client";
import { useEffect } from "react";

import PortfolioView from "@/app/_components/portfolio/PortfolioView";
import { usePortfolio } from "@/app/_providers/PortfolioProvider";
import { useUser } from "@/app/_providers/UserProvider";

const MyPortfolio = () => {
  const { setTmpPath } = useUser();
  const { portfolio, isPortfolioLoading } = usePortfolio();

  useEffect(() => {
    setTmpPath("/portfolio");
  }, []);

  if (isPortfolioLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return <PortfolioView items={portfolio} />;
};

export default MyPortfolio;
