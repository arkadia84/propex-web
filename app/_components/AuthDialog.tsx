"use client";

import { ChevronDownIcon, CloseIcon, XellarIcon } from "@/app/_components/Icons";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/app/_components/ui/Dialog";
import { GoogleWalletItem } from "@/app/_libs/wallet-kit/components/WalletItem";
import { useAuthDialog } from "@/app/_providers/AuthDialogProvider";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import { useUser } from "@/app/_providers/UserProvider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
});

type LoginForm = z.infer<typeof loginSchema>;
type OtpForm = z.infer<typeof otpSchema>;

export default function AuthDialog() {
  const { isOpen, closeAuthDialog } = useAuthDialog();
  const { loginGoogle, handleRequestEmailOtp, loginEmail } = useUnifiedAuth();
  const { status } = useSession();
  const { user, getTmpPath, removeTmpPath } = useUser();

  const [isLoading, setIsLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [email, setEmail] = useState("");
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(15);
  const [canResend, setCanResend] = useState(false);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetEmailForm,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const {
    handleSubmit: handleSubmitOtp,
    setValue: setOtpValue,
    formState: { errors: otpErrors },
    clearErrors: clearOtpErrors,
  } = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
  });

  // OTP countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showOtp && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showOtp, timer]);

  // Reset form state when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setShowOtp(false);
      setOtpValues(["", "", "", "", "", ""]);
      setError(null);
      setTimer(15);
      setCanResend(false);
      resetEmailForm();
    }
  }, [isOpen, resetEmailForm]);

  // Post-login redirect/close
  useEffect(() => {
    if (status !== "authenticated" || !user || !isOpen) return;

    if (user.role && !user.verified) {
      window.location.href = "/register/kyc";
      return;
    }
    if (user.role === 1) {
      const tmpPath = getTmpPath();
      if (tmpPath) {
        removeTmpPath();
        window.location.href = tmpPath;
      } else {
        closeAuthDialog();
      }
      return;
    }
    if (user.role === 2) {
      window.location.href = "/property-owner/listings";
      return;
    }
    // New user with no role → complete profile
    window.location.href = "/register/profile";
  }, [user, status, isOpen]);

  const handleRequestOtp = async (data: LoginForm) => {
    try {
      setError(null);
      setIsLoading(true);
      await handleRequestEmailOtp(data.email);
      setEmail(data.email);
      setShowOtp(true);
      setTimer(15);
      setCanResend(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (formData: OtpForm) => {
    try {
      setError(null);
      setIsLoading(true);
      await loginEmail(formData.otp);
      setOtpValues(["", "", "", "", "", ""]);
      setShowOtp(false);
    } catch (err: any) {
      setError(err?.message || "Failed to verify OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    try {
      setError(null);
      setIsLoading(true);
      await handleRequestEmailOtp(email);
      setTimer(15);
      setCanResend(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to resend OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    clearOtpErrors("otp");
    const newValue = value.replace(/[^0-9]/g, "");
    if (newValue.length <= 1) {
      const newOtpValues = [...otpValues];
      newOtpValues[index] = newValue;
      setOtpValues(newOtpValues);
      setOtpValue("otp", newOtpValues.join(""));
      if (newValue.length === 1 && index < 5) {
        otpInputs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("Text").replace(/[^0-9]/g, "");
    if (pasted.length === 6) {
      const newOtpValues = pasted.split("");
      setOtpValues(newOtpValues);
      setOtpValue("otp", pasted);
      otpInputs.current[5]?.focus();
      e.preventDefault();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  const setInputRef = (index: number) => (el: HTMLInputElement | null) => {
    otpInputs.current[index] = el;
  };

  const handleBack = () => {
    setShowOtp(false);
    setOtpValues(["", "", "", "", "", ""]);
    clearOtpErrors();
    setError(null);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeAuthDialog();
      }}
    >
      <DialogContent
        className="relative overflow-hidden p-0 !max-w-[440px]"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">Sign in / Register</DialogTitle>

        <button
          type="button"
          onClick={closeAuthDialog}
          className="text-foreground hover:bg-background-200 absolute top-4 right-4 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-white shadow-sm transition"
          aria-label="Close sign in dialog"
        >
          <CloseIcon className="size-4" />
        </button>

        <div className="flex flex-col items-center px-8 pt-12 pb-8">
          <h1 className="mb-1 w-full text-2xl font-bold">Sign in / Register</h1>
          <p className="mb-6 w-full text-sm text-secondary">
            Your Blockchain Wallet with one click
          </p>

          {/* Google auth */}
          <div className="mb-5 w-full">
            <GoogleWalletItem callback={loginGoogle} />
          </div>

          {/* Divider */}
          <div className="mb-5 flex w-full items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-secondary">or continue with email</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {!showOtp ? (
            <form className="w-full" onSubmit={handleSubmit(handleRequestOtp)}>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your Email"
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm transition focus:border-primary focus:outline-none"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="mb-4 flex w-full cursor-pointer items-center justify-center rounded-lg bg-primary py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Continue"}
              </button>
            </form>
          ) : (
            <form className="w-full" onSubmit={handleSubmitOtp(handleVerifyOtp)}>
              <div className="mb-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="mb-4 flex cursor-pointer items-center text-primary hover:opacity-80"
                >
                  <ChevronDownIcon className="size-6 rotate-90" />
                </button>
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  Enter OTP
                </label>
                <p className="mb-4 text-sm text-gray-500">
                  We&apos;ve sent a verification code to {email}
                </p>
                {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
                <div className="mb-2 flex justify-center gap-2">
                  {otpValues.map((value, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength={1}
                      value={value}
                      ref={setInputRef(index)}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      className="h-12 w-12 rounded-lg border border-border text-center text-lg transition focus:border-primary focus:outline-none"
                    />
                  ))}
                </div>
                {otpErrors.otp && (
                  <p className="mt-1 text-sm text-red-600">{otpErrors.otp.message}</p>
                )}
                <div className="mt-2 flex items-center justify-center text-center text-sm">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={!canResend}
                    className={`text-primary ${!canResend ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                  >
                    {`Resend OTP (${timer}s)`}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="mb-4 flex w-full cursor-pointer items-center justify-center rounded-lg bg-primary py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Verify OTP"}
              </button>
            </form>
          )}

          <div className="mt-1 flex items-center justify-center gap-2 text-xs text-[#A1A7C4]">
            Powered by <XellarIcon />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
