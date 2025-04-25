"use client";
import Image from "next/image";
import IconTelegram from "@/app/_assets/svg/IconTelegram";
import IconXellar from "@/app/_assets/svg/IconXellar";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authLogin, getInfo } from "@/app/_services/auth";
import { useGlobalContext } from "@/app/_providers/stores";
import { useRouter } from "next/navigation";
// import { ConnectButton } from "@xellar/kit";
// import { useAccount } from "wagmi";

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
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  // const { address, isConnected } = useAccount();

  const {
    register,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
          auto_select: false,
        });
        
        window.google.accounts.id.renderButton(
          document.getElementById("googleSignInButton"),
          { 
            type: "standard",
            theme: "outline",
            size: "large",
            text: " ",
          }
        );
      }
    };

    // Load Google script
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleSignIn;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleGoogleResponse = (response: { credential: string }) => {
    if (response.credential) {
      authLogin({
        provider: "google",
        credential: response.credential,
      })
      .then(data => {
        dispatch({
          token: data.data,
          tokenGoogle: response.credential,
        })
      })
      .catch(error => {
        console.error("Error:", error);
      });
    }
  };

  useEffect(() => {
    if (state.token &&!state.user) {
      getInfo()
        .then((res) => {
          console.log(res.data, "res data")
          dispatch({
            user: res.data
          })
          if (res.data.role === 1) {
            router.push("/");
          } else {
            router.push("/property-owner/listings");
          }
        })
        .catch((err) => {
          if (err.response.data.status === 401) {
            router.push("/register/profile")
          }
        })
    }
  }, [state.token, state.user]);

  // const handleTelegramLogin = () => {
  //   const authUrl = getTelegramAuthUrl();
  //   window.location.href = authUrl;
  // };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">
      {/* SECTION KIRI */}
      <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center items-center min-h-screen px-4 py-8">
        <div className="w-full max-w-md">

          {/* Title & Subtitle */}
          <h1 className="text-3xl font-bold mb-2">Sign in / Register</h1>
          <p className="text-[#6D6D6D] mb-8 text-base">
            Your Blockchain Wallet with one click
          </p>

          {/* Social Auth */}
          <div className="flex gap-4 mb-6">
            <div
              id="googleSignInButton"
            >
            </div>
            <button
              // onClick={handleTelegramLogin}
              className="flex-1 flex items-center justify-center border border-[#D9DFDF] rounded-lg py-1.5 hover:bg-[#F7F9FB] transition disabled:cursor-not-allowed disabled:opacity-50"
              disabled
            >
              <div className="w-[25px] h-[25px]">
                <IconTelegram />
              </div>
            </button>
          </div>

          {/* Email Input */}
          <div className="mb-4">
            <label className="block text-[#222] text-sm font-semibold mb-2">Email</label>
            <input
              type="email"
              placeholder="Enter your Email"
              className="w-full border border-[#D9DFDF] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#00272C] transition"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
          {isShowPassword && (
            <div className="mb-4">
              <label className="block text-[#222] text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                placeholder="Enter your Password"
                className="w-full border border-[#D9DFDF] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#00272C] transition"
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
                console.log("masuk")
                setIsShowPassword(true);
              } else {
                // handleSubmit(onSubmit)();
              }
            }}
            className="w-full bg-[#00272C] text-white rounded-lg py-3 font-semibold text-base flex items-center justify-center hover:bg-[#004851] transition mb-4 disabled:cursor-not-allowed disabled:opacity-50"
            // disabled={isLoading}
            disabled={true}
          >
            {isLoading ? "Loading..." : isShowPassword ? "Sign In" : "Continue"}
          </button>

          {/* Divider */}
          <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-[#E7E7E7]" />
            <span className="mx-4 text-[#6D6D6D] text-xs">Or</span>
            <div className="flex-1 h-px bg-[#E7E7E7]" />
          </div>

          {/* Connect Wallet */}
          {/* <ConnectButton.Custom>
            {({ openConnectModal }) => (
              <button 
                onClick={openConnectModal}
                className="w-full border border-[#D9DFDF] rounded-lg py-3 font-semibold text-[#00272C] flex items-center justify-center hover:bg-[#F7F9FB] transition"
              >
                {isConnected ? `Connected: ${address?.slice(0, 6)}...${address?.slice(-4)}` : "Connect Wallet"}
              </button>
            )}
          </ConnectButton.Custom> */}

          {/* Powered by */}
          <div className="mt-8 text-center text-xs text-[#A1A7C4] justify-center flex items-center gap-2">
            Powered by <IconXellar />
          </div>
        </div>
      </div>

      {/* SECTION KANAN */}
      <div className="hidden lg:flex w-1/2 min-h-screen items-end justify-end bg-[url(/images/login-right-section.jpg)] bg-cover rounded-tl-2xl">
        <div className="w-full max-w-4xl-2xl overflow-hidden pl-[83px]">
          <div className="relative w-full h-[600px] flex items-center justify-center">
            <Image
              src="/images/propex-marketplace-preview.jpg"
              alt="Propex Marketplace Preview"
              fill
              className="object-cover rounded-tl-2xl"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  );
}



