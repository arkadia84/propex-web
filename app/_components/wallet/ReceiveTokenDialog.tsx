"use client";

import { Copy, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/app/_components/Dialog';
// import { useToast } from '@/hooks/use-toast';
import { Button } from '../Button';
import { useUnifiedAuth } from '@/app/_providers/UnifiedAuthProvider';
import QRCode from "react-qr-code";
import React, { useState } from 'react';

interface ReceiveTokenDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function ReceiveTokenDialog({ open, onOpenChange }: ReceiveTokenDialogProps) {
    // const { toast } = useToast();
    const { userInfo } = useUnifiedAuth();
    const [copied, setCopied] = useState(false);

    const handleCopyAddress = () => {
        navigator.clipboard.writeText(userInfo?.baseAddress || "");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white">
                <div className="border-b border-b-[#D9DFDF] w-full relative flex items-center justify-center py-4">
                    <button
                        onClick={() => onOpenChange(false)}
                        className="absolute left-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                    <DialogHeader>
                        <DialogTitle className="text-base">Receive</DialogTitle>
                    </DialogHeader>
                </div>


                <div className="flex flex-col items-center px-6">
                    <div className="mb-6">
                        <h3 className="text-base font-medium text-center mb-2">Your QR Code</h3>
                        <div className="p-4 bg-white rounded-lg">
                            <QRCode
                                value={userInfo?.baseAddress || ""}
                                size={200}
                                level="H"
                            />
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
                        <div className="text-center bg-[#F7F9FB] p-4 rounded-lg">
                            <p className="text-sm text-gray-500 mb-1">Your Address</p>
                            <p className="text-sm font-medium break-all">{userInfo?.baseAddress || ""}</p>
                        </div>
                    </div>
                </div>
                <div className="border-t border-t-[#D9DFDF] w-full relative flex items-center justify-center py-4">
                    <Button
                        onClick={handleCopyAddress}
                        className="w-full bg-[#00272C] rounded-xl text-white hover:bg-emerald-700 mx-6 cursor-pointer"
                        disabled={copied}
                    >
                        <Copy className="mx-2 h-4 w-4" />
                        {copied ? 'Success Copied' : 'Copy Address'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}