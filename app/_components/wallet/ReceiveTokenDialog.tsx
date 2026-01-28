"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/_components/ui/Dialog";
// import { useToast } from '@/hooks/use-toast';
import { Button } from "../ui/NewButton";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import QRCode from "react-qr-code";
import React, { useState } from "react";
import { CloseIcon, CopyIcon } from "../Icons";
import { Label } from "../ui/Label";

interface ReceiveTokenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMultiSig?: boolean;
  address?: string;
}

export default function ReceiveTokenDialog({
  open,
  onOpenChange,
  isMultiSig = false,
  address,
}: ReceiveTokenDialogProps) {
  // const { toast } = useToast();
  const { userInfo } = useUnifiedAuth();
  const [copied, setCopied] = useState(false);

  const addressToCopy = isMultiSig ? address || "" : userInfo?.baseAddress || "";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(addressToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

        <div className="flex flex-col items-center">
          <div className="mb-4">
            <h3 className="text-center text-base font-medium">Scan QR to deposit funds</h3>
          </div>
          <div className="w-full space-y-4 rounded-lg bg-background-200 p-4">
            <div className="rounded-lg p-4 flex items-center justify-center">
              <QRCode value={addressToCopy} size={200} level="H" />
            </div>
            <div className="text-center">
              <p className="mb-1 text-sm text-secondary leading-[135%]">Address</p>
              <p className="text-sm font-medium break-all text-foreground leading-[135%]">{addressToCopy}</p>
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
            <div className="text-xs text-foreground font-semibold leading-[135%]">
              {"Base"}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-background-200 p-3 mb-6">
          <p className="text-sm text-[#344054]">
            ⚠️ <span className="font-semibold">Only send funds on the Base network.</span> <br/>
            Deposits from other networks will result in permanent loss
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
