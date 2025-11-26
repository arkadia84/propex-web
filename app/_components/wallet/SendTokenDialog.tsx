"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../Button";
import { Input } from "../Input";
import { Label } from "../Label";
import { DialogHeader, DialogTitle, Dialog, DialogContent } from "../Dialog";
import Image from "next/image";
import { IWallet } from "@/app/_types/wallet";
import SuccessModal from "@/public/images/success-modal.png";
import { LuWallet } from "react-icons/lu";
import { IoIosArrowDown } from "react-icons/io";
import toast from "react-hot-toast";
import { postTransferFunds } from "@/app/_services/wallet";
import { IMultiSigWallet } from "@/app/_types/property";
import { postMultisigTransferFunds } from "@/app/_services/property";
import { useParams } from "next/navigation";

interface SendTokenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: IWallet[] | IMultiSigWallet[];
  isMultiSig?: boolean;
}

export default function SendTokenDialog({
  open,
  onOpenChange,
  token,
  isMultiSig = false,
}: SendTokenDialogProps) {
  const [step, setStep] = useState<"input" | "confirm" | "success">("input");
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState("");
  const [selectedToken, setSelectedToken] = useState<IWallet | IMultiSigWallet>(token[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const params = useParams<{ id: string }>();

  useEffect(() => {
    setSelectedToken(token[0]);
  }, [token]);

  useEffect(() => {
    if (open) {
      setStep("input");
    }
  }, [open]);

  const handleSend = () => {
    if (amount === "" || address === "") {
      toast.error("Please fill in all fields");
      return;
    }
    if(Number(amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    // if (amount > selectedToken.balance) {
    //     toast.error('Insufficient balance');
    //     return;
    // }
    setStep("confirm");
  };

  const handleConfirmMultiSig = async () => {
    setLoading(true);
    try {
      const bal =
        typeof selectedToken?.balance === "number"
          ? selectedToken?.balance
          : parseFloat(String(selectedToken?.balance)) || 0;

      const res = await postMultisigTransferFunds({
        id: Number(params.id),
        tokenAddress: "tokenAddress" in selectedToken ? selectedToken?.tokenAddress || "" : "",
        to: address,
        amount: parseFloat(amount),
      });

      if (parseFloat(amount) > bal) {
        toast.error("Insufficient balance");
        setLoading(false);
        return;
      }
      if (res.status === 200) {
        toast.success("Transfer success");
        setStep("success");
      } else {
        toast.error(res.message || "Transfer failed");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error submitting property:", error);
      if (error?.response?.data?.message) {
        if (error.response.data.message.toLowerCase().includes("invalid address")) {
          console.log("Invalid address");
          toast.error("Invalid address");
          setLoading(false);
          return;
        }
        toast.error(error.response.data.message);
      } else {
        toast.error("Transfer failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const bal =
        typeof selectedToken?.balance === "number"
          ? selectedToken?.balance
          : parseFloat(String(selectedToken?.balance)) || 0;
      if (parseFloat(amount) > bal) {
        toast.error("Insufficient balance");
        setLoading(false);
        return;
      }
      const res = await postTransferFunds({
        walletId: "id" in selectedToken ? selectedToken.id : 0,
        to: address,
        amount: parseFloat(amount),
      });
      if (res.status === 200) {
        toast.success("Transfer success");
        setStep("success");
      } else {
        toast.error(res.message || "Transfer failed");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error submitting property:", error);
      if (error?.response?.data?.message) {
        if (error.response.data.message.toLowerCase().includes("invalid address")) {
          toast.error("Invalid address");
          setLoading(false);
          return;
        }
        toast.error(error.response.data.message);
      } else {
        toast.error("Transfer failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("input");
    setAmount("");
    setAddress("");
    onOpenChange(false);
  };

  const renderTokenImage = (tokenSymbol: string) => {
    if (tokenSymbol === "USDC") {
      return "/images/logo-token-usdc.png";
    }
    if (tokenSymbol === "USDT") {
      return "https://assets.coingecko.com/coins/images/325/standard/Tether.png?1696501661";
    }
    return "/images/logo-token-eth.png";
  };

  const renderContent = () => {
    switch (step) {
      case "input":
        return (
          <>
            <div className="space-y-6 px-5 max-md:px-0">
              <div className="space-y-2">
                <Label className="text-base font-semibold">Send</Label>
                <div className="relative flex flex-col gap-4 rounded-lg border border-[#D9E1EC] p-4">
                  <div className="flex flex-row justify-between">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-2/3 text-4xl font-semibold focus:outline-none"
                      placeholder="0"
                    />
                    <div className="inset-y-0 right-0 flex items-center">
                      <div className="flex h-full items-center rounded-full bg-gray-100 p-1 pr-3 text-base font-semibold">
                        <div className="relative">
                          <div
                            className="flex h-full cursor-pointer items-center rounded-full bg-gray-100 p-1 pr-3 text-base font-semibold"
                            onClick={() => setIsDropdownOpen((prev) => !prev)}
                          >
                            {selectedToken && (
                              <>
                                <div className="relative mr-2 flex h-8 w-8 items-center justify-center rounded-full">
                                  <Image
                                    src={renderTokenImage(selectedToken.symbol)}
                                    alt="token-logo"
                                    className="h-8 w-8"
                                    width={32}
                                    height={32}
                                  />
                                  {selectedToken.network === "base" && (
                                    <Image
                                      src="/images/logo-base.png"
                                      alt="overlay-token-logo"
                                      className="absolute right-0 bottom-0 h-3 w-3"
                                      width={32}
                                      height={32}
                                    />
                                  )}
                                </div>
                                <span>{selectedToken.symbol}</span>
                                <IoIosArrowDown
                                  className={`ml-2 ${isDropdownOpen ? "rotate-180" : ""} transition-transform duration-300`}
                                />
                              </>
                            )}
                          </div>

                          {isDropdownOpen && (
                            <div className="absolute z-10 mt-2 w-full rounded border border-gray-200 bg-white shadow-lg">
                              {token.map((t, idx) => (
                                <div
                                  key={idx}
                                  className="flex cursor-pointer items-center px-3 py-2 hover:bg-gray-100"
                                  onClick={() => {
                                    setSelectedToken(t);
                                    setIsDropdownOpen(false);
                                  }}
                                >
                                  <div className="relative mr-2 flex h-8 w-8 items-center justify-center rounded-full">
                                    <Image
                                      src={renderTokenImage(t.symbol)}
                                      alt="token-logo"
                                      className="h-8 w-8"
                                      width={32}
                                      height={32}
                                    />
                                    {t.network === "base" && (
                                      <Image
                                        src="/images/logo-base.png"
                                        alt="overlay-token-logo"
                                        className="absolute right-0 bottom-0 h-3 w-3"
                                        width={32}
                                        height={32}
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

                  <div className="flex items-center justify-between text-sm text-gray-500 max-md:flex-col max-md:items-start max-md:gap-2">
                    <span className="flex items-center gap-1 text-sm">
                      <LuWallet />
                      {selectedToken?.balance} {selectedToken?.symbol}
                    </span>
                    <div className="space-x-2">
                      {["25%", "50%", "75%", "Max"].map((percent) => {
                        const isMax = percent === "Max";
                        const bal =
                          typeof selectedToken?.balance === "number"
                            ? selectedToken?.balance
                            : parseFloat(String(selectedToken?.balance)) || 0;
                        const value = isMax ? bal : (parseFloat(percent) / 100) * bal;

                        return (
                          <button
                            key={percent}
                            className="cursor-pointer rounded-lg border border-[#D9E1EC] px-3 py-1 text-xs transition-colors hover:bg-gray-200"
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
              <div className="relative flex flex-col rounded-lg border border-[#D9E1EC] px-4 py-2">
                <Label className="text-xs">To</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Input Wallet Address"
                  className="!focus:outline-none h-8 border-none bg-white p-0 text-base focus:border-none focus:ring-0 focus:ring-transparent focus:ring-offset-0 focus-visible:border-none focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0"
                />
              </div>
            </div>
            <div className="flex justify-end border-t border-t-[#D9E1EC] p-5">
              <Button
                onClick={handleSend}
                className="cursor-pointer rounded-xl bg-[#00272C] text-white hover:bg-emerald-700"
              >
                Send Token
              </Button>
            </div>
          </>
        );

      case "confirm":
        return (
          <>
            <div className="px-5 max-md:px-0">
              <div className="space-y-4">
                <div className="space-y-3 rounded-xl bg-[#F7F9FB] p-4 text-xs max-md:px-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">You send</span>
                    <div className="flex items-center">
                      {selectedToken && (
                        <div className="relative mr-1 flex h-4 w-4 items-center justify-center rounded-full">
                          <Image
                            src={
                              selectedToken.symbol === "USDC"
                                ? "/images/logo-token-usdc.png"
                                : "/images/logo-token-eth.png"
                            }
                            alt="token-logo"
                            className="h-4 w-4"
                            width={16}
                            height={16}
                          />
                          {selectedToken.network === "base" && (
                            <Image
                              src="/images/logo-base.png"
                              alt="overlay-token-logo"
                              className="absolute right-0 bottom-0 h-2 w-2"
                              width={16}
                              height={16}
                            />
                          )}
                        </div>
                      )}

                      <span className="font-semibold">{amount} USDC</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs max-md:gap-2">
                    <span className="text-gray-600">To</span>
                    <span className="font-semibold max-md:text-[11px] break-all text-right max-w-3xs">{address}</span>
                  </div>
                </div>
                <p className="text-sm text-[#344054] max-md:text-xs">
                  You&#39;re about to send {amount} {selectedToken?.symbol} to <span className="break-all">{address}</span>. Do you
                  want to proceed?
                </p>
              </div>
            </div>
            <div className="flex justify-end space-x-3 border-t border-t-[#D9E1EC] p-5">
              <Button
                variant="outline"
                className="cursor-pointer rounded-xl"
                onClick={() => setStep("input")}
              >
                Cancel
              </Button>
              <Button
                onClick={isMultiSig ? handleConfirmMultiSig : handleConfirm}
                className="cursor-pointer rounded-xl bg-[#00272C] text-white hover:bg-emerald-700"
                disabled={loading}
              >
                {loading ? "Processing..." : "Send Token"}
              </Button>
            </div>
          </>
        );

      case "success":
        return (
          <>
            <div className="flex flex-col items-center px-5 pt-6 max-md:px-0">
              <div className="mb-4 flex w-full items-center justify-center">
                <Image
                  src={SuccessModal}
                  alt="success-image"
                  width={300}
                  height={300}
                  className="h-auto w-full"
                />
              </div>
              <div className="items-left mb-4 w-full">
                <h3 className="mb-2 text-xl font-semibold">Send Token Success</h3>
                <p className="text-sm text-gray-500">Your transaction has been completed</p>
              </div>
              <div className="w-full space-y-3 rounded-xl bg-[#F7F9FB] p-4 text-xs max-md:px-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">You send</span>
                  <div className="flex items-center">
                    {selectedToken && (
                      <div className="relative mr-1 flex h-4 w-4 items-center justify-center rounded-full">
                        <Image
                          src={
                            selectedToken.symbol === "USDC"
                              ? "/images/logo-token-usdc.png"
                              : "/images/logo-token-eth.png"
                          }
                          alt="token-logo"
                          className="h-4 w-4"
                          width={16}
                          height={16}
                        />
                        {selectedToken.network === "base" && (
                          <Image
                            src="/images/logo-base.png"
                            alt="overlay-token-logo"
                            className="absolute right-0 bottom-0 h-2 w-2"
                            width={16}
                            height={16}
                          />
                        )}
                      </div>
                    )}

                    <span className="font-semibold">{amount} USDC</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">To</span>
                  <span className="font-semibold">{address}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end border-t border-t-[#D9E1EC] px-5 py-4">
              <Button
                onClick={handleClose}
                className="cursor-pointer rounded-xl bg-[#00272C] px-4 py-[9.5px] text-sm text-white hover:bg-emerald-700"
              >
                Close
              </Button>
            </div>
          </>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-[425px]">
        {step !== "success" && (
          <div className="relative flex w-full items-center justify-center border-b border-b-[#D9DFDF] py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute left-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
            <DialogHeader>
              <DialogTitle className="text-base">
                {step === "input" ? "Send" : "Proceed Send Token"}
              </DialogTitle>
            </DialogHeader>
          </div>
        )}
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
