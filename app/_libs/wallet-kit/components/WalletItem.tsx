import { useEffect } from "react";
import { WalletProps } from "../wallets/useWallets";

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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  callback: (response: any) => void;
} & React.HTMLAttributes<HTMLDivElement>) => {
  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          callback: callback,
          auto_select: false,
        });

        window.google.accounts.id.renderButton(document.getElementById("googleSignInButton"), {
          type: "standard",
          theme: "outline",
          size: "large",
          text: " ",
        });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div id="googleSignInButton" {...props} />;
};
