"use client";

import { postMultisigTransferFunds } from "@/app/_services/property";
import { postRequestWithdrawalOtp, postTransferFundsWithOtp } from "@/app/_services/wallet";
import { IMultiSigWallet } from "@/app/_types/property";
import { IWallet } from "@/app/_types/wallet";
import SuccessModal from "@/public/images/success-modal.png";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import { ChevronDownIcon, CloseIcon } from "../Icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Label } from "../ui/Label";
import { Button } from "../ui/NewButton";
import { useUser } from "@/app/_providers/UserProvider";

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
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [timer, setTimer] = useState(59);
  const [canResend, setCanResend] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);
  const params = useParams<{ id: string }>();
  const { user } = useUser();

  useEffect(() => {
    setSelectedToken(token[0]);
  }, [token]);

  useEffect(() => {
    if (open) {
      setStep("input");
      setOtpValues(["", "", "", "", "", ""]);
      setVerificationToken(null);
      setOtpError(false);
      setTimer(59);
      setCanResend(false);
    }
  }, [open]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "confirm" && timer > 0 && !canResend) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer, canResend]);

  const handleOtpChange = (index: number, value: string) => {
    setOtpError(false);
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtpValues((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.split("").concat(Array(6 - pasted.length).fill(""));
    setOtpError(false);
    setOtpValues(next.slice(0, 6));
    const focusIndex = Math.min(pasted.length, 6) - 1;
    if (focusIndex >= 0) otpInputs.current[focusIndex]?.focus();
  };

  const requestOtp = async () => {
    const bal =
      typeof selectedToken?.balance === "number"
        ? selectedToken?.balance
        : parseFloat(String(selectedToken?.balance)) || 0;
    if (parseFloat(amount) > bal) {
      toast.error("Insufficient balance");
      return null;
    }
    const walletId = "id" in selectedToken ? selectedToken.id.toString() : "";
    if (!walletId) {
      toast.error("Wallet not found");
      return null;
    }
    const res = await postRequestWithdrawalOtp({
      walletId,
      amount: parseFloat(amount),
    });
    return res;
  };

  const handleSend = async () => {
    if (amount === "" || address === "") {
      toast.error("Please fill in all fields");
      return;
    }
    if (Number(amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    // Multi-sig flow doesn't use OTP
    if (isMultiSig) {
      setStep("confirm");
      return;
    }

    setLoading(true);
    try {
      const res = await requestOtp();
      if (!res) return;
      if (res.status === 200) {
        setVerificationToken(res.data.verificationToken);
        setOtpValues(["", "", "", "", "", ""]);
        setOtpError(false);
        setStep("confirm");
        setTimer(59);
        setCanResend(false);
        toast.success("The OTP will be sent yo your email shortly. Please check your email.");
      } else {
        toast.error(res.message || "Failed to request OTP");
      }
    } catch (error: any) {
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to request OTP");
      }
    } finally {
      setLoading(false);
    }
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
    } catch (error: any) {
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

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const otp = otpValues.join("");
      if (otp.length !== 6) {
        toast.error("Please enter OTP");
        setOtpError(true);
        return;
      }
      if (!verificationToken) {
        toast.error("Verification token missing. Please resend code.");
        setOtpError(true);
        return;
      }
      const walletId = "id" in selectedToken ? selectedToken.id : 0;
      const res = await postTransferFundsWithOtp({
        walletId,
        to: address,
        amount: parseFloat(amount),
        verificationToken,
        otp,
      });
      if (res.status === 200) {
        toast.success("Transfer success");
        setStep("success");
      } else {
        setOtpError(true);
        toast.error(res.message || "Transfer failed");
      }
    } catch (error: any) {
      if (error?.response?.data?.message) {
        if (error.response.data.message.toLowerCase().includes("invalid address")) {
          toast.error("Invalid address");
          setLoading(false);
          return;
        }
        setOtpError(true);
        toast.error(error.response.data.message);
      } else {
        setOtpError(true);
        toast.error("Transfer failed");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setAmount("");
      setAddress("");
      setSelectedToken(token[0]);
    }
  }, [open]);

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
    return "/images/logo-token-eth.png";
  };

  const renderContent = () => {
    switch (step) {
      case "input":
        return (
          <>
            <div className="space-y-6 px-5 max-md:px-0">
              <div className="space-y-2">
                <Label className="text-base font-semibold">Withdraw</Label>
                <div className="relative flex flex-col gap-4 rounded-lg border border-border-100 p-4">
                  <div className="flex flex-row justify-between">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-2/3 text-4xl font-semibold focus:outline-none"
                      placeholder="0"
                    />
                    <div className="relative">
                      <div
                        className="flex cursor-pointer items-center gap-2 rounded-full bg-background-200 p-1 text-base font-semibold text-foreground leading-[24px]"
                        onClick={() => setIsDropdownOpen((prev) => !prev)}
                      >
                        {selectedToken && (
                          <>
                            <div className="relative flex h-8 w-8 items-center justify-center rounded-full">
                              <Image
                                src={renderTokenImage(selectedToken.symbol)}
                                alt="token-logo"
                                className="h-8 w-8"
                                width={32}
                                height={32}
                              />
                              {selectedToken.network === "base" && (
                                <div
                                  className="absolute right-0 bottom-0 h-2 w-2 bg-[#0000FF]"
                                />
                              )}
                            </div>
                            <span>{selectedToken.symbol}</span>
                            <ChevronDownIcon
                              className={`ml-1 h-4 w-4 ${isDropdownOpen ? "rotate-180" : ""} transition-transform duration-300`}
                            />
                          </>
                        )}
                      </div>

                      {isDropdownOpen && (
                        <div className="absolute right-0 z-10 mt-2 w-full min-w-[150px] rounded-lg border border-border-100 bg-white shadow-lg">
                          {token.map((t, idx) => (
                            <div
                              key={idx}
                              className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-gray-100"
                              onClick={() => {
                                setSelectedToken(t);
                                setIsDropdownOpen(false);
                              }}
                            >
                              <div className="relative flex h-8 w-8 items-center justify-center rounded-full">
                                <Image
                                  src={renderTokenImage(t.symbol)}
                                  alt="token-logo"
                                  className="h-8 w-8"
                                  width={32}
                                  height={32}
                                />
                                {t.network === "base" && (
                                  <div
                                    className="absolute right-0 bottom-0 h-3 w-3 bg-[#0000FF] rounded-full"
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

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sm">
                      {selectedToken?.balance?.toLocaleString()} {selectedToken?.symbol}
                    </span>
                    <div className="flex gap-2">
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
                            className="border border-border cursor-pointer rounded-lg bg-white px-3 py-2 text-xs text-secondary-landing transition-colors hover:bg-gray-200 leading-[135%]"
                            onClick={() => setAmount(value.toString())}
                          >
                            {percent}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <Label className="text-xs text-foreground leading-[135%]">Network</Label>
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 bg-[#0000FF]"></div>
                      <div className="text-xs text-foreground font-semibold leading-[135%]">
                        {selectedToken?.network === "base" ? "Base" : selectedToken?.network || "Base"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative flex flex-col rounded-lg border border-border-100 px-4 py-2">
                <Label className="text-xs">To</Label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Input Wallet Address"
                  className="!focus:outline-none h-8 border-none bg-white p-0 text-base focus:border-none focus:ring-0 focus:ring-transparent focus:ring-offset-0 focus-visible:border-none focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0"
                />
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-background-200 p-3">
                <p className="text-sm text-[#344054]">
                  ⚠️ <span className="font-semibold">This address must support the Base network.</span> <br/>
                  Withdrawing to another network may result in permanent loss.
                </p>
              </div>
            </div>
            <div className="flex justify-end border-t border-t-border-100 p-5">
              <Button
                onClick={handleSend}
                disabled={loading}
                className="cursor-pointer rounded-xl bg-primary text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Sending..." : "Withdraw"}
              </Button>
            </div>
          </>
        );

      case "confirm":
        return (
          <>
            <div className="px-5 max-md:px-0">
              <div className="space-y-4">
                <div className="space-y-3 rounded-xl bg-background-200 p-4 text-xs max-md:px-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground">You withdraw</span>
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
                            <div className="absolute right-0 bottom-0 h-2 w-2 bg-[#0000FF]"></div>
                          )}
                        </div>
                      )}

                      <span className="font-semibold">{amount} USDC</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs max-md:gap-2">
                    <span className="text-foreground">To</span>
                    <span className="max-w-5xs text-right font-semibold break-all max-md:text-[11px]">
                      {address}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs max-md:gap-2">
                    <span className="text-foreground">Network</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 bg-[#0000FF]"></div>
                      <span className="max-w-5xs text-right font-semibold break-all max-md:text-[11px]">
                        Base
                      </span>
                    </div>
                  </div>
                </div>

                {!isMultiSig && (
                  <div className="pt-2">
                    <div className="mb-2 text-xl font-semibold text-[#344054] leading-[135%]">Enter code</div>
                    <p className="mb-3 text-sm text-[#344054] leading-[135%]">
                      Please enter the 6-digit code we sent to{" "}
                      <span className="font-semibold">{user?.email || "your email"}</span> to confirm your
                      withdrawal.
                    </p>
                    <div className="mb-2 flex justify-center gap-4">
                      {otpValues.map((value, index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={value}
                          ref={(el) => {
                            otpInputs.current[index] = el;
                          }}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={handleOtpPaste}
                          className={`h-16 w-16 rounded-lg border text-center text-lg transition focus:outline-none ${
                              otpError ? "border-[#990000] focus:border-[#990000" : "border-border focus:border-primary"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center text-sm text-[#344054] mt-8">
                      {otpError ? <div className="mr-1 text-[#990000]">Code invalid</div> : <span className="mr-1">Didn&apos;t receive the code?</span>}
                      
                      <button
                        type="button"
                        disabled={!canResend || loading}
                        className={`underline ${
                          !canResend || loading ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                        } ${otpError ? "text-[#990000]" : "text-primary"}`}
                        onClick={async () => {
                          if (!canResend) return;
                          setLoading(true);
                          try {
                            const res = await requestOtp();
                            if (res?.status === 200) {
                              setVerificationToken(res.data.verificationToken);
                              setOtpValues(["", "", "", "", "", ""]);
                              setOtpError(false);
                              setTimer(59);
                              setCanResend(false);
                              toast.success(
                                "The OTP will be sent yo your email shortly. Please check your email."
                              );
                            } else if (res) {
                              toast.error(res.message || "Failed to request OTP");
                            }
                          } catch (error: any) {
                            toast.error(error?.response?.data?.message || "Failed to request OTP");
                          } finally {
                            setLoading(false);
                          }
                        }}
                      >
                        {canResend ? "Resend code" : `Resend code in ${timer}s`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 border-t border-t-border-100 p-5">
              <Button
                variant="outline"
                className="cursor-pointer rounded-xl hover:bg-background-100"
                onClick={() => setStep("input")}
              >
                Cancel
              </Button>
              <Button
                onClick={isMultiSig ? handleConfirmMultiSig : handleConfirm}
                className="cursor-pointer rounded-xl bg-primary text-white hover:bg-emerald-700"
                disabled={loading || (!isMultiSig && otpValues.join("").length !== 6)}
              >
                {loading ? "Processing..." : "Withdraw"}
              </Button>
            </div>
          </>
        );

      case "success":
        return (
          <>
            <div className="flex flex-col items-center pt-4 max-md:px-0">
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
                <h3 className="mb-2 text-xl font-semibold">Withdraw Success</h3>
                <p className="text-sm text-gray-500">Your transaction has been completed</p>
              </div>
              <div className="w-full space-y-3 rounded-xl bg-background-200 p-4 text-xs max-md:px-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">You withdraw</span>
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
            <div className="flex justify-end border-t border-t-border-100 py-4">
              <Button
                onClick={handleClose}
                className="cursor-pointer rounded-xl bg-primary px-4 py-[9.5px] text-sm text-white hover:bg-emerald-700"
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
          <div className="relative flex w-full items-center justify-center border-b border-b-border py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute left-4 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100"
            >
              <CloseIcon className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
            <DialogHeader>
              <DialogTitle className="text-base">
                {step === "input" ? "Withdrawal" : "Confirm withdrawal"}
              </DialogTitle>
            </DialogHeader>
          </div>
        )}
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
