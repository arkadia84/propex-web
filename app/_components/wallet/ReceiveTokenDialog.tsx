"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/_components/ui/Dialog";
// import { useToast } from '@/hooks/use-toast';
import { Button } from "../ui/NewButton";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import QRCode from "react-qr-code";
import React, { useState } from "react";
import { CloseIcon, CopyIcon } from "../Icons";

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
      <DialogContent className="bg-white sm:max-w-[425px]">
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

        <div className="flex flex-col items-center px-6">
          <div className="mb-6">
            <h3 className="mb-2 text-center text-base font-medium">Your QR Code</h3>
            <div className="rounded-lg bg-white p-4">
              <QRCode value={addressToCopy} size={200} level="H" />
              {/* TO DO  
                            <QRCodeSVG
                                value={address}
                                size={200}
                                level="H"
                                includeMargin
                                imageSettings={{
                                    src: "/propex-logo.png",
                                    x: undefined,
                                    y: undefined,
                                    height: 40,
                                    width: 40,
                                    excavate: true,
                                }}
                            /> */}
            </div>
          </div>
          <div className="w-full space-y-4">
            <div className="rounded-lg bg-background-200 p-4 text-center">
              <p className="mb-1 text-sm text-gray-500">Your Address</p>
              <p className="text-sm font-medium break-all">{addressToCopy}</p>
            </div>
          </div>
        </div>
        <div className="relative flex w-full items-center justify-center border-t border-t-border py-4">
          <Button
            onClick={handleCopyAddress}
            className="mx-6 w-full cursor-pointer rounded-xl bg-primary text-white hover:bg-emerald-700"
            disabled={copied}
          >
            <CopyIcon className="mx-2 h-4 w-4" />
            {copied ? "Success Copied" : "Copy Address"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
