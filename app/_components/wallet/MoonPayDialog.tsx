"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/_components/ui/Dialog";
import React from "react";
import { CloseIcon } from "../Icons";
import dynamic from "next/dynamic";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import { getSignedUrl } from "@/app/_services/payment";

const MoonPayBuyWidget = dynamic(
  () => import("@moonpay/moonpay-react").then((mod) => mod.MoonPayBuyWidget),
  { ssr: false }
);

interface MoonPayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  walletAddress?: string;
  baseCurrencyAmount?: string;
}

/**
 * Extracts the signature for the MoonPay widget.
 * The backend may return either the full signed URL (with ?signature=xxx) or just the signature string.
 */
function getSignatureForWidget(signedResponse: string): string {
  try {
    if (signedResponse.startsWith("http://") || signedResponse.startsWith("https://")) {
      const url = new URL(signedResponse);
      const sig = url.searchParams.get("signature");
      return sig || signedResponse;
    }
    return signedResponse;
  } catch {
    return signedResponse;
  }
}

export default function MoonPayDialog({
  open,
  onOpenChange,
  walletAddress,
  baseCurrencyAmount = "100",
}: MoonPayDialogProps) {
  const { userInfo } = useUnifiedAuth();

  const resolvedWalletAddress = walletAddress ?? userInfo?.baseAddress ?? undefined;

  const handleUrlSignatureRequested = async (url: string): Promise<string> => {
    const { signedUrl } = await getSignedUrl(url);
    return getSignatureForWidget(signedUrl);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-white w-full max-w-[360px] lg:max-w-[540px] p-0 overflow-hidden flex flex-col h-[90vh] lg:h-auto">
          <div className="relative flex w-full items-center justify-center border-b border-b-border py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute left-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
            >
              <CloseIcon className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
            <DialogHeader>
              <DialogTitle className="text-base">Buy with Moon Pay</DialogTitle>
            </DialogHeader>
          </div>

          <div className="flex-1 min-h-0 w-full flex items-center justify-center lg:min-h-[500px]">
            <MoonPayBuyWidget
              variant="embedded"
              baseCurrencyCode="usd"
              baseCurrencyAmount={baseCurrencyAmount}
              defaultCurrencyCode="usdc"
              walletAddress={resolvedWalletAddress}
              onUrlSignatureRequested={resolvedWalletAddress ? handleUrlSignatureRequested : undefined}
              onClose={async () => onOpenChange(false)}
              visible={open}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
