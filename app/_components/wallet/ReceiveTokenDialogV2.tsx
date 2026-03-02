"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/_components/ui/Dialog";
import { Button } from "../ui/NewButton";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import QRCode from "react-qr-code";
import React, { useState } from "react";
import { CloseIcon, CopyIcon, ChevronDownIcon, InfoIcon } from "../Icons";
import { Label } from "../ui/Label";
import Image from "next/image";
import { shortenAddress } from "@/app/_libs/utils";
import MoonPayDialog from "./MoonPayDialog";

type Tab = "crypto" | "card";

interface ReceiveTokenDialogV2Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMultiSig?: boolean;
  address?: string;
}

export default function ReceiveTokenDialogV2({
  open,
  onOpenChange,
  isMultiSig = false,
  address,
}: ReceiveTokenDialogV2Props) {
  const { userInfo } = useUnifiedAuth();
  const [activeTab, setActiveTab] = useState<Tab>("crypto");
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState(60);
  const [showMoonPayDialog, setShowMoonPayDialog] = useState(false);

  const addressToCopy = isMultiSig ? address || "" : userInfo?.baseAddress || "";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(addressToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleProceed = () => {
    onOpenChange(false);
    setShowMoonPayDialog(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-white w-[440px] px-0">
          {/* Header */}
          <div className="relative flex w-full items-center justify-center border-b border-b-border py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute left-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
            >
              <CloseIcon className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
            <DialogHeader>
              <DialogTitle className="text-base">Wallet</DialogTitle>
            </DialogHeader>
          </div>

          <div className="px-5 space-y-4">
            {/* Tab Switcher */}
            <div className="pt-2">
              <div className="flex bg-background-200 rounded-full p-1">
                <button
                  onClick={() => setActiveTab("crypto")}
                  className={`flex-1 py-2 rounded-full text-xs font-medium transition-all cursor-pointer hover:opacity-80 ${activeTab === "crypto"
                      ? "bg-white shadow text-primary font-semibold"
                      : "text-secondary"
                    }`}
                >
                  Deposit Crypto
                </button>
                <button
                  onClick={() => setActiveTab("card")}
                  className={`flex-1 py-2 rounded-full text-xs font-medium transition-all cursor-pointer hover:opacity-80 ${activeTab === "card"
                      ? "bg-white shadow text-primary font-semibold"
                      : "text-secondary"
                    }`}
                >
                  Credit Card or Bank
                </button>
              </div>
            </div>

            {/* Deposit Crypto Tab */}
            {activeTab === "crypto" && (
              <>
                <div className="flex flex-col items-center">
                  <div className="mb-4">
                    <h3 className="text-center text-base font-medium">Scan QR to deposit funds</h3>
                  </div>
                  <div className="w-full space-y-4 rounded-lg bg-background-200 p-4">
                    <div className="rounded-lg p-4 flex items-center justify-center">
                      <QRCode value={addressToCopy} size={180} level="H" />
                    </div>
                    <div className="text-center">
                      <p className="mb-1 text-sm text-secondary leading-[135%]">Address</p>
                      <p className="text-sm font-medium break-all text-foreground leading-[135%]">
                        {addressToCopy}
                      </p>
                    </div>
                    <Button
                      onClick={handleCopyAddress}
                      className="w-full cursor-pointer rounded-xl bg-primary text-white hover:bg-emerald-700"
                      disabled={copied}
                    >
                      <CopyIcon className="mx-2 h-4 w-4" />
                      {copied ? "Success Copied" : "Copy Address"}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-background-200 rounded-lg p-4">
                  <Label className="text-xs text-foreground leading-[135%]">Network</Label>
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 bg-[#0000FF]"></div>
                    <div className="text-xs text-foreground font-semibold leading-[135%]">Base</div>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-lg bg-background-200 p-3 mb-6">
                  <p className="text-sm text-[#344054]">
                    ⚠️ <span className="font-semibold">Only send funds on the Base network.</span>{" "}
                    <br />
                    Deposits from other networks will result in permanent loss
                  </p>
                </div>
              </>
            )}

            {/* Credit Card or Bank Tab */}
            {activeTab === "card" && (
              <div className="pb-6 flex flex-col gap-5">
                {/* Step 1 — Payment Method */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white text-sm font-semibold">
                      1
                    </div>
                    <span className="text-sm font-semibold text-foreground">Payment Method</span>
                  </div>
                  <div className="ml-9 border border-border rounded-lg p-3 flex items-center gap-3 bg-background-200">
                    <div className="rounded-lg flex items-center justify-center overflow-hidden">
                      <Image
                        src="/images/logo-moonpay.png"
                        alt="MoonPay"
                        width={100}
                        height={100}
                        className="w-9"
                      />
                    </div>
                    <span className="text-sm font-medium text-foreground">MoonPay</span>
                  </div>
                </div>

                {/* Step 2 — Enter Amount */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white text-sm font-semibold">
                      2
                    </div>
                    <span className="text-sm font-semibold text-foreground">Enter Amount</span>
                  </div>

                  <div className="ml-9 flex flex-col gap-3">
                    {/* Amount input with stepper buttons */}
                    <div className="border border-border rounded-lg px-3 py-2.5 flex items-center justify-between">
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-xs text-secondary mb-0.5">Enter Amount</span>
                        <div className="flex items-baseline gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={amount}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "") {
                                setAmount(1);
                                return;
                              }
                              const num = parseInt(val, 10);
                              if (!isNaN(num) && num >= 1) setAmount(num);
                            }}
                            className="w-full min-w-0 text-base font-medium text-foreground bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <span className="text-base font-medium text-foreground shrink-0">USDC</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-0.5 ml-2 shrink-0">
                        <button
                          onClick={() => setAmount((a) => a + 1)}
                          type="button"
                          className="cursor-pointer text-secondary hover:text-foreground transition-colors"
                          aria-label="Increase amount"
                        >
                          <ChevronDownIcon className="h-3.5 w-3.5 rotate-180" />
                        </button>
                        <button
                          onClick={() => setAmount((a) => Math.max(1, a - 1))}
                          type="button"
                          className="cursor-pointer text-secondary hover:text-foreground transition-colors"
                          aria-label="Decrease amount"
                        >
                          <ChevronDownIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Exchange rate */}
                    <div className="flex items-center gap-1.5 text-xs text-secondary">
                      <InfoIcon className="h-4 w-4 shrink-0" />
                      <span>1 USDC = 1 USD</span>
                    </div>

                    {/* Summary card */}
                    <div className="bg-background-200 rounded-lg p-3 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-secondary">You deposit</span>
                        <div className="flex items-center gap-1.5">
                          <Image
                            src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                            alt="USDC"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                          />
                          <span className="text-sm font-semibold text-foreground">{amount} USDC</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-secondary">To</span>
                        <span className="text-sm font-semibold text-foreground">
                          {shortenAddress(addressToCopy)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-secondary">Network</span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3.5 h-3.5 bg-[#0000FF]"></div>
                          <span className="text-sm font-semibold text-foreground">Base</span>
                        </div>
                      </div>
                    </div>

                    {/* Proceed button */}
                    <button
                      onClick={handleProceed}
                      className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-base leading-[135%] hover:opacity-90 transition cursor-pointer"
                    >
                      Proceed
                    </button>
                  </div>
                </div>

                {/* Step 3 — Follow Instructions */}
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-border text-secondary text-sm font-semibold">
                    3
                  </div>
                  <span className="text-sm text-secondary">Follow Instructions on MoonPay</span>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <MoonPayDialog
        open={showMoonPayDialog}
        onOpenChange={setShowMoonPayDialog}
        walletAddress={addressToCopy}
        baseCurrencyAmount={String(amount)}
      />
    </>
  );
}
