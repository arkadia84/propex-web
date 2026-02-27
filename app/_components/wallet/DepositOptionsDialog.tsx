"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/_components/ui/Dialog";
import React, { useEffect, useState } from "react";
import { CloseIcon } from "../Icons";
import Image from "next/image";
import { MOONPAY_URL } from "@/app/_config/appConfig";
import { getSignedUrl } from "@/app/_services/payment";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";

type DepositOption = "crypto" | "moonpay" | null;

interface DepositOptionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCryptoTransfer: () => void;
}

export default function DepositOptionsDialog({
  open,
  onOpenChange,
  onSelectCryptoTransfer,
}: DepositOptionsDialogProps) {
  const [depositOption, setDepositOption] = useState<DepositOption>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { userInfo } = useUnifiedAuth();

  useEffect(() => {
    if (!open) {
      setDepositOption(null);
    }
  }, [open]);

  const handleContinue = async () => {
    if (depositOption === "crypto") {
      onOpenChange(false);
      onSelectCryptoTransfer();
    } else if (depositOption === "moonpay") {
      try {
        setIsLoading(true);
        const walletAddress = userInfo?.baseAddress;
        let moonpayUrl = MOONPAY_URL || "";
        if (walletAddress) {
          const separator = moonpayUrl.includes("?") ? "&" : "?";
          moonpayUrl = `${moonpayUrl}${separator}walletAddress=${walletAddress}`;
        }
        const { signedUrl } = await getSignedUrl(moonpayUrl);
        window.open(signedUrl, "_blank");
        onOpenChange(false);
      } catch {
        if (MOONPAY_URL) {
          window.open(MOONPAY_URL, "_blank");
        }
        onOpenChange(false);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white w-[440px]">
        <div className="relative flex w-full items-center justify-center border-b border-b-border py-4">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute left-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
          <DialogHeader>
            <DialogTitle className="text-base">Deposit</DialogTitle>
          </DialogHeader>
        </div>

        <div className="flex flex-col pt-6 pb-0 w-full px-0">
          <div className="px-[20px] mb-6">
            {/* Crypto Transfer Option */}
            <button
              onClick={() => setDepositOption("crypto")}
              className={`relative mb-4 border ${
                depositOption === "crypto" ? "border-foreground" : "border-[#999999]"
              } rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:border-foreground hover:shadow-sm w-full`}
            >
              <label className="flex items-start gap-3 cursor-pointer w-full">
                <input
                  type="radio"
                  name="depositOption"
                  checked={depositOption === "crypto"}
                  onChange={() => setDepositOption("crypto")}
                  className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
                />
                <div className="flex-1 text-left">
                  <div className="text-base font-semibold mb-1">Crypto Transfer</div>
                  <p className="text-sm text-secondary">Deposit using your crypto wallet address</p>
                </div>
              </label>
            </button>

            <div className="flex items-center gap-2 my-4">
              <div className="flex-1 border-t border-border"></div>
              <span className="text-sm text-secondary">OR</span>
              <div className="flex-1 border-t border-border"></div>
            </div>

            {/* MoonPay Option */}
            <button
              onClick={() => setDepositOption("moonpay")}
              className={`relative border ${
                depositOption === "moonpay" ? "border-foreground" : "border-[#999999]"
              } rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:border-foreground hover:shadow-sm w-full`}
            >
              <label className="flex items-start gap-3 cursor-pointer w-full">
                <input
                  type="radio"
                  name="depositOption"
                  checked={depositOption === "moonpay"}
                  onChange={() => setDepositOption("moonpay")}
                  className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
                />
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-base font-semibold">Moon Pay</div>
                    <Image
                      src="/images/logo-moonpay.png"
                      alt="MoonPay"
                      width={72}
                      height={20}
                      className="h-5 w-auto"
                    />
                  </div>
                  <p className="text-sm text-secondary">Buy crypto with card or bank transfer</p>
                </div>
              </label>
            </button>
          </div>

          <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
            <button
              onClick={handleContinue}
              disabled={!depositOption || isLoading}
              className="bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-2 border-white inline-block mr-2" />
                  Loading...
                </>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
