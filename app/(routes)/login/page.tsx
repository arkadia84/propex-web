"use client";

import Image from "next/image";
import IconXellar from "@/app/_assets/svg/IconXellar";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWallets } from "@/app/_libs/wallet-kit";
import { GoogleWalletItem, InjectedWalletItem } from "@/app/_libs/wallet-kit/components/WalletItem";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
  }
}

export default function AuthPage() {
  const [isLoading] = useState(false);
  const [isShowPassword, setIsShowPassword] = useState(false);
  const wallets = useWallets();

  const { loginGoogle, loginWallet } = useUnifiedAuth();

  const {
    register,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <div className="flex min-h-screen w-full flex-col bg-white lg:flex-row">
      {/* SECTION KIRI */}
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-4 py-8 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Title & Subtitle */}
          <h1 className="mb-2 text-3xl font-bold">Sign in / Register</h1>
          <p className="mb-8 text-base text-[#6D6D6D]">Your Blockchain Wallet with one click</p>

          {/* Wallets */}
          <div className="flex gap-2">
            {wallets.map((wallet) => (
              <InjectedWalletItem
                key={wallet.id}
                wallet={wallet}
                onClick={() => loginWallet(wallet)}
              />
            ))}
          </div>

          {/* Divider */}
          <div className="my-4 flex items-center">
            <div className="h-px flex-1 bg-[#E7E7E7]" />
            <span className="mx-4 text-xs text-[#6D6D6D]">Or</span>
            <div className="h-px flex-1 bg-[#E7E7E7]" />
          </div>

          {/* Social Auth */}
          <div className="mb-6 flex gap-4">
            <GoogleWalletItem callback={loginGoogle} />
          </div>

          {/* Email Input */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-[#222]">Email</label>
            <input
              type="email"
              placeholder="Enter your Email"
              className="w-full rounded-lg border border-[#D9DFDF] px-4 py-3 text-sm transition focus:border-[#00272C] focus:outline-none"
              {...register("email")}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>
          {isShowPassword && (
            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-[#222]">Password</label>
              <input
                type="password"
                placeholder="Enter your Password"
                className="w-full rounded-lg border border-[#D9DFDF] px-4 py-3 text-sm transition focus:border-[#00272C] focus:outline-none"
                {...register("password")}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={() => {
              if (!isShowPassword) {
                console.log("masuk");
                setIsShowPassword(true);
              } else {
                // handleSubmit(onSubmit)();
              }
            }}
            className="mb-4 flex w-full items-center justify-center rounded-lg bg-[#00272C] py-3 text-base font-semibold text-white transition hover:bg-[#004851] disabled:cursor-not-allowed disabled:opacity-50"
            // disabled={isLoading}
            disabled={true}
          >
            {isLoading ? "Loading..." : isShowPassword ? "Sign In" : "Continue"}
          </button>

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
  );
}
