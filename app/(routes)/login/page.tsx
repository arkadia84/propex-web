"use client";

import Image from "next/image";
import IconXellar from "@/app/_assets/svg/IconXellar";
import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { GoogleWalletItem } from "@/app/_libs/wallet-kit/components/WalletItem";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import { IoChevronBack } from "react-icons/io5";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { useRouter, useSearchParams } from "next/navigation";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
});

const whatsappSchema = z.object({
  phoneNumber: z.string().min(10, "Nomor telepon tidak valid"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "OTP harus 6 digit"),
});

type LoginForm = z.infer<typeof loginSchema>;
type WhatsappForm = z.infer<typeof whatsappSchema>;
type OtpForm = z.infer<typeof otpSchema>;

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
  }
}

export default function AuthPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"email" | "whatsapp">("email");
  const [timer, setTimer] = useState(15); // 15 seconds
  const [canResend, setCanResend] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);

  const {
    loginGoogle,
    handleRequestEmailOtp,
    handleRequestWhatsappOtp,
    loginEmail,
    loginWhatsapp,
  } = useUnifiedAuth();
  const { state } = useGlobalContext();
  const router = useRouter();
  const params = useSearchParams();
  const referralCode = params.get("ref");
  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const {
    register: registerWhatsapp,
    handleSubmit: handleSubmitWhatsapp,
    formState: { errors: whatsappErrors },
  } = useForm<WhatsappForm>({
    resolver: zodResolver(whatsappSchema),
  });

  const {
    handleSubmit: handleSubmitOtp,
    setValue: setOtpValue,
    formState: { errors: otpErrors },
    clearErrors: clearOtpErrors,
  } = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
  });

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

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleRequestOtp = async (data: LoginForm) => {
    try {
      setError(null);
      setIsLoading(true);
      await handleRequestEmailOtp(data.email);
      setEmail(data.email);
      setShowOtp(true);
      setTimer(15);
      setCanResend(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to send OTP. Please try again.");
      }
      console.error("Error requesting OTP:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsappOtpRequest = async (data: WhatsappForm) => {
    try {
      setError(null);
      setIsLoading(true);
      await handleRequestWhatsappOtp(data.phoneNumber);
      setPhoneNumber(data.phoneNumber);
      setShowOtp(true);
      setTimer(15);
      setCanResend(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to send OTP. Please try again.");
      }
      console.error("Error requesting WhatsApp OTP:", error);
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

      // Update form value
      const combinedOtp = newOtpValues.join("");
      setOtpValue("otp", combinedOtp);

      // Auto focus to next input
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
      // Fokus ke input terakhir
      otpInputs.current[5]?.focus();
      e.preventDefault();
    }
  };

  const handleVerifyOtp = async (formData: OtpForm) => {
    try {
      setError(null);
      setIsLoading(true);
      if (loginMethod === "email") {
        await loginEmail(formData.otp);
      } else {
        await loginWhatsapp(formData.otp);
      }

      // Reset form after successful verification
      setOtpValues(["", "", "", "", "", ""]);
      setShowOtp(false);
      /* eslint-disable  @typescript-eslint/no-explicit-any */
    } catch (error: any) {
      console.error("Error verifying OTP:", error);
      if (error?.message) {
        setError(error.message);
      } else {
        setError("Failed to verify OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    try {
      setError(null);
      setIsLoading(true);
      if (loginMethod === "email") {
        await handleRequestEmailOtp(email);
      } else {
        await handleRequestWhatsappOtp(phoneNumber);
      }
      setTimer(15);
      setCanResend(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to resend OTP. Please try again.");
      }
      console.error("Error resending OTP:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  // Fix TypeScript ref error
  const setInputRef = (index: number) => (el: HTMLInputElement | null) => {
    otpInputs.current[index] = el;
  };

  const handleBack = () => {
    setShowOtp(false);
    setOtpValues(["", "", "", "", "", ""]);
    clearOtpErrors();
  };

  // Check user info and handle redirection
  useEffect(() => {
    if (state.user && state.token) {
      if (state.user.role && !state.user.verified) {
        window.location.href = "/register/kyc";
      } else if (state.user.role === 1) {
        window.location.href = "/home";
      } else if (state.user.role === 2) {
        window.location.href = "/property-owner/listings";
      } else {
        if (referralCode) {
          window.location.href = `/register/profile?ref=${referralCode}`;
        } else {
          window.location.href = "/register/profile";
        }
      }
    }
  }, [state.user, state.token, router]);

  return (
    <>
      {/* <LoadingState isLoading={true} /> */}
      <div className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
        {/* SECTION KIRI */}
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-4 py-8 lg:w-1/2">
          <div className="w-full max-w-md">
            {/* Title & Subtitle */}
            <h1 className="mb-2 text-3xl font-bold">Sign in / Register</h1>
            <p className="mb-8 text-base text-[#6D6D6D]">Your Blockchain Wallet with one click</p>

            {/* Social Auth */}
            <div className="mb-6 flex gap-4">
              <GoogleWalletItem callback={loginGoogle} />
            </div>

            {!showOtp ? (
              loginMethod === "email" ? (
                // Email Input Form
                <form onSubmit={handleSubmitEmail(handleRequestOtp)}>
                  <div className="mb-4">
                    <label className="mb-2 block text-sm font-semibold text-[#222]">Email</label>
                    <input
                      type="email"
                      placeholder="Enter your Email"
                      className="w-full rounded-lg border border-[#D9DFDF] px-4 py-3 text-sm transition focus:border-[#00272C] focus:outline-none"
                      {...registerEmail("email")}
                    />
                    {emailErrors.email && (
                      <p className="mt-1 text-sm text-red-600">{emailErrors.email.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mb-4 flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#00272C] py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                  >
                    {isLoading ? "Loading..." : "Continue"}
                  </button>

                  <p className="mb-4 text-center text-sm text-gray-500">
                    <button
                      type="button"
                      onClick={() => setLoginMethod("whatsapp")}
                      className="cursor-pointer text-[#004851] hover:underline"
                    >
                      Login with WhatsApp
                    </button>
                  </p>
                </form>
              ) : (
                // WhatsApp Input Form
                <form onSubmit={handleSubmitWhatsapp(handleWhatsappOtpRequest)}>
                  <div className="mb-4">
                    <label className="mb-2 block text-sm font-semibold text-[#222]">
                      Whatsapp Number
                    </label>
                    <input
                      type="tel"
                      placeholder="Whatsapp Number: ex 6281234567890"
                      className="w-full rounded-lg border border-[#D9DFDF] px-4 py-3 text-sm transition focus:border-[#00272C] focus:outline-none"
                      {...registerWhatsapp("phoneNumber")}
                    />
                    {whatsappErrors.phoneNumber && (
                      <p className="mt-1 text-sm text-red-600">
                        {whatsappErrors.phoneNumber.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mb-4 flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#00272C] py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                  >
                    {isLoading ? "Loading..." : "Continue"}
                  </button>

                  <p className="mb-4 text-center text-sm text-gray-500">
                    <button
                      type="button"
                      onClick={() => setLoginMethod("email")}
                      className="cursor-pointer text-[#004851] hover:underline"
                    >
                      Login with Email
                    </button>
                  </p>
                </form>
              )
            ) : (
              // OTP Input Form
              <form onSubmit={handleSubmitOtp(handleVerifyOtp)}>
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="mb-4 flex cursor-pointer items-center text-[#00272C] hover:opacity-80"
                  >
                    <IoChevronBack size={24} />
                  </button>
                  <label className="mb-2 block text-sm font-semibold text-[#222]">Enter OTP</label>
                  <p className="mb-2 text-sm text-gray-500">
                    We&apos;ve sent a verification code to{" "}
                    {loginMethod === "email" ? email : phoneNumber}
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
                        className="h-12 w-12 rounded-lg border border-[#D9DFDF] text-center text-lg transition focus:border-[#00272C] focus:outline-none"
                      />
                    ))}
                  </div>
                  {otpErrors.otp && (
                    <p className="mt-1 text-sm text-red-600">{otpErrors.otp.message}</p>
                  )}
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-gray-500">Time remaining: {formatTime(timer)}</span>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      className={`text-[#00272C] ${!canResend ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                      disabled={!canResend}
                    >
                      Resend OTP
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mb-4 flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#00272C] py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Verify OTP"}
                </button>
              </form>
            )}

            {/* Powered by */}
            <div className="mt-2 flex items-center justify-center gap-2 text-center text-xs text-[#A1A7C4]">
              Powered by <IconXellar />
            </div>
          </div>
        </div>

        {/* SECTION KANAN */}
        <div className="hidden min-h-screen w-1/2 items-end justify-end rounded-tl-2xl bg-[url(/images/login-right-section.jpg)] bg-cover lg:flex">
          <div className="max-w-4xl-2xl w-full overflow-hidden pl-[83px]">
            <div className="relative flex h-[600px] w-full items-center justify-center">
              <Image
                src="/images/propex-marketplace-preview.jpg"
                alt="Propex Marketplace Preview"
                fill
                className="rounded-tl-2xl object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
