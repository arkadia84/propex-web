"use client";

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Label } from '../Label';
import { DialogHeader, DialogTitle, Dialog, DialogContent } from '../Dialog';
import Image from 'next/image';
import { IWallet } from '@/app/_types/wallet';
import SuccessModal from '@/public/images/success-modal.png';

interface SendTokenDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    balance: number | undefined;
    token: IWallet[];
}

export default function SendTokenDialog({ open, onOpenChange, balance, token }: SendTokenDialogProps) {
    const [step, setStep] = useState<'input' | 'confirm' | 'success'>('input');
    const [amount, setAmount] = useState('');
    const [address, setAddress] = useState('');
    const [selectedToken, setSelectedToken] = useState<IWallet>(token[0]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        if (open) {
            setStep('input');
        }
    }, [open]);

    const handleSend = () => {
        setStep('confirm');
    };

    const handleConfirm = () => {
        setStep('success');
    };

    const handleClose = () => {
        setStep('input');
        setAmount('');
        setAddress('');
        onOpenChange(false);
    };

    const renderContent = () => {
        switch (step) {
            case 'input':
                return (
                    <>
                        <div className="space-y-6 px-5">
                            <div className="space-y-2">
                                <Label className="text-base font-semibold">Send</Label>
                                <div className="relative flex flex-col border border-[#D9E1EC] rounded-lg p-4 gap-4">
                                    <div className="flex flex-row justify-between">
                                        <input
                                            type="number"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            className="text-4xl w-2/3 font-semibold"
                                            placeholder="0"
                                        />
                                        <div className="inset-y-0 right-0 flex items-center">
                                            <div className="flex items-center text-base font-semibold px-3 py-1 bg-gray-100 rounded-full h-full">
                                                <div className="relative">
                                                    <div
                                                        className="flex items-center text-base font-semibold px-3 py-1 bg-gray-100 rounded-full h-full cursor-pointer"
                                                        onClick={() => setIsDropdownOpen((prev) => !prev)}
                                                    >
                                                        {selectedToken && (
                                                            <>
                                                                <div className="relative w-4 h-4 rounded-full flex items-center justify-center mr-2">
                                                                    <Image
                                                                        src={selectedToken.symbol === "USDC" ? "/images/logo-token-usdc.png" : "/images/logo-token-eth.png"}
                                                                        alt="token-logo"
                                                                        className="h-10 w-10"
                                                                        width={100}
                                                                        height={100}
                                                                    />
                                                                    {selectedToken.network === "base" && (
                                                                        <Image
                                                                            src="/images/logo-base.png"
                                                                            alt="overlay-token-logo"
                                                                            className="absolute bottom-0 right-0 h-3 w-3"
                                                                            width={100}
                                                                            height={100}
                                                                        />
                                                                    )}
                                                                </div>
                                                                <span>{selectedToken.symbol}</span>
                                                            </>
                                                        )}
                                                    </div>

                                                    {isDropdownOpen && (
                                                        <div className="absolute mt-2 w-full bg-white border border-gray-200 rounded shadow-lg z-10">
                                                            {token.map((t) => (
                                                                <div
                                                                    key={t.id}
                                                                    className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                                                    onClick={() => {
                                                                        setSelectedToken(t);
                                                                        setIsDropdownOpen(false);
                                                                    }}
                                                                >
                                                                    <div className="relative w-4 h-4 rounded-full flex items-center justify-center mr-2">
                                                                        <Image
                                                                            src={t.symbol === "USDC" ? "/images/logo-token-usdc.png" : "/images/logo-token-eth.png"}
                                                                            alt="token-logo"
                                                                            className="h-10 w-10"
                                                                            width={100}
                                                                            height={100}
                                                                        />
                                                                        {t.network === "base" && (
                                                                            <Image
                                                                                src="/images/logo-base.png"
                                                                                alt="overlay-token-logo"
                                                                                className="absolute bottom-0 right-0 h-3 w-3"
                                                                                width={100}
                                                                                height={100}
                                                                            />
                                                                        )}
                                                                    </div>
                                                                    <span>{t.symbol}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between text-sm text-gray-500 items-center">
                                        <span className="text-sm">{balance} USDC</span>
                                        <div className="space-x-2">
                                            {['25%', '50%', '75%', 'Max'].map((percent) => {
                                                const isMax = percent === 'Max';
                                                const value = isMax
                                                    ? (balance || 0)
                                                    : (parseFloat(percent) / 100) * (balance || 0);

                                                return (
                                                    <button
                                                        key={percent}
                                                        className="cursor-pointer px-3 py-1 border border-[#D9E1EC] rounded-lg text-xs hover:bg-gray-200 transition-colors"
                                                        onClick={() => setAmount(value.toString())}
                                                    >
                                                        {percent}
                                                    </button>
                                                );
                                            })}

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-base font-semibold">To</Label>
                                <Input
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Input Wallet Address"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end p-5 border-t border-t-[#D9E1EC]">
                            <Button onClick={handleSend} className="bg-[#00272C] rounded-xl text-white hover:bg-emerald-700">
                                Send Token
                            </Button>
                        </div>
                    </>
                );

            case 'confirm':
                return (
                    <>
                        <div className="px-5">
                            <div className="space-y-4">
                                <div className="text-xs bg-[#F7F9FB] p-4 rounded-xl space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">You send</span>
                                        <div className="flex items-center">
                                            {selectedToken && (
                                                <div className="relative w-4 h-4 rounded-full flex items-center justify-center mr-2">
                                                    <Image
                                                        src={selectedToken.symbol === "USDC" ? "/images/logo-token-usdc.png" : "/images/logo-token-eth.png"}
                                                        alt="token-logo"
                                                        className="h-10 w-10"
                                                        width={100}
                                                        height={100}
                                                    />
                                                    {selectedToken.network === "base" && (
                                                        <Image
                                                            src="/images/logo-base.png"
                                                            alt="overlay-token-logo"
                                                            className="absolute bottom-0 right-0 h-3 w-3"
                                                            width={100}
                                                            height={100}
                                                        />
                                                    )}
                                                </div>
                                            )}

                                            <span className="font-medium">{amount} USDC</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">To</span>
                                        <span className="font-medium">{address}</span>
                                    </div>
                                </div>
                                <p className="text-[#344054] text-sm">
                                    You&#39;re about to purchase 23 Token for Villa Ombak Biru. Do you want to proceed with the payment?
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3 p-5 border-t border-t-[#D9E1EC]">
                            <Button variant="outline" className="rounded-xl" onClick={() => setStep('input')}>
                                Cancel
                            </Button>
                            <Button onClick={handleConfirm} className="bg-[#00272C] rounded-xl text-white hover:bg-emerald-700">
                                Send Token
                            </Button>
                        </div>
                    </>
                );

            case 'success':
                return (
                    <>
                        <div className="flex flex-col items-center pt-6 px-5">
                            <div className="flex items-center justify-center mb-4 w-full">
                                <Image src={SuccessModal} alt="success-image" width={300} height={300} className="w-full h-auto" />
                            </div>
                            <div className="w-full items-left mb-4">
                                <h3 className="text-xl font-semibold mb-2">Send Token Success</h3>
                                <p className="text-sm text-gray-500">Your transaction has been completed</p>
                            </div>
                            <div className="text-xs bg-[#F7F9FB] p-4 rounded-xl space-y-3 w-full">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">You send</span>
                                    <div className="flex items-center">
                                        {selectedToken && (
                                            <div className="relative w-4 h-4 rounded-full flex items-center justify-center mr-2">
                                                <Image
                                                    src={selectedToken.symbol === "USDC" ? "/images/logo-token-usdc.png" : "/images/logo-token-eth.png"}
                                                    alt="token-logo"
                                                    className="h-10 w-10"
                                                    width={100}
                                                    height={100}
                                                />
                                                {selectedToken.network === "base" && (
                                                    <Image
                                                        src="/images/logo-base.png"
                                                        alt="overlay-token-logo"
                                                        className="absolute bottom-0 right-0 h-3 w-3"
                                                        width={100}
                                                        height={100}
                                                    />
                                                )}
                                            </div>
                                        )}

                                        <span className="font-medium">{amount} USDC</span>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">To</span>
                                    <span className="font-medium">{address}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end p-5 border-t border-t-[#D9E1EC]">
                            <Button onClick={handleClose} className="bg-[#00272C] rounded-xl text-white hover:bg-emerald-700">
                                Close
                            </Button>
                        </div>
                    </>
                );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white">
                {step !== 'success' && (
                    <div className="border-b border-b-[#D9DFDF] w-full relative flex items-center justify-center py-4">
                        <button
                            onClick={() => onOpenChange(false)}
                            className="absolute left-4 rounded-sm opacity-70 transition-opacity hover:opacity-100"
                        >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Close</span>
                        </button>
                        <DialogHeader>
                            <DialogTitle className="text-base">{step === "input" ? "Send" : "Proceed Send Token"}</DialogTitle>
                        </DialogHeader>
                    </div>
                )}
                {renderContent()}
            </DialogContent>
        </Dialog>
    );
}