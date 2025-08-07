import { useCallback, useEffect, useRef, useState } from "react";
import { WalletProps } from "../wallets/useWallets";
import { GoogleAuthResponse } from "@/app/_types/auth";
import { usePathname } from "next/navigation";

export const InjectedWalletItem = ({
  wallet,
  ...props
}: {
  wallet: WalletProps;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  return (
    <button
      className="flex size-10 cursor-pointer items-center justify-center rounded-md border-[1px] border-[#D9DFDF] p-2"
      {...props}
    >
      {wallet.icon}
    </button>
  );
};

export const GoogleWalletItem = ({
  callback,
  ...props
}: {
  callback: (response: GoogleAuthResponse) => Promise<void>;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const handleCallback = useCallback(
    async (response: GoogleAuthResponse) => {
      try {
        setLoading(true);
        await callback(response);
      } catch (error) {
        console.error(error);
      } finally {
        if (pathname === "/login") {
          setLoading(true);
        } else {
          setLoading(false);
        }
      }
    },
    [callback, pathname]
  );

  console.log({ loading });

  useEffect(() => {
    let script: HTMLScriptElement | null = null;

    const initializeGoogleSignIn = () => {
      if (window.google && buttonRef.current) {
        // Explicitly disable auto-select to prevent automatic account detection
        window.google.accounts.id.disableAutoSelect();

        window.google.accounts.id.initialize({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          callback: handleCallback,
          auto_select: false,
        });

        window.google.accounts.id.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "signin_with",
          locale: "en",
          auto_select: false,
        });

        const btn = buttonRef.current?.querySelector("span");
        if (btn) {
          btn.innerText = loading ? "Signing in..." : "Sign in with Google";
        }
      }
    };

    if (!window.google) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleSignIn;
      document.body.appendChild(script);
    } else {
      initializeGoogleSignIn();
    }

    return () => {
      if (script) {
        document.body.removeChild(script);
      }
    };
  }, [handleCallback, loading]);

  // Optionally, you could overlay a loading spinner or disable pointer events when loading
  return (
    <div
      ref={buttonRef}
      aria-busy={loading}
      style={loading ? { pointerEvents: "none", opacity: 0.7 } : undefined}
      {...props}
    />
  );
};
