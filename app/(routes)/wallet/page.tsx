"use client";

import React from "react";
import dynamic from "next/dynamic";
import WalletPage from "@/app/_components/wallet/WalletPage";

const MoonPayProvider = dynamic(
  () => import("@moonpay/moonpay-react").then((mod) => mod.MoonPayProvider),
  { ssr: false }
);

function WalletContainer() {
  return (
    <MoonPayProvider apiKey={process.env.NEXT_PUBLIC_MOONPAY_API_KEY ?? ""}>
      <WalletPage />
    </MoonPayProvider>
  );
}

export default WalletContainer;
