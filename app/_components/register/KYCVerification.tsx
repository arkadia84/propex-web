"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/app/_components/Button";
import Image from "next/image";
import { getInfo, postVerifiedStatus } from "@/app/_services/auth";
import { appConfig } from "@/app/_libs/config";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

const clientId = process.env.NEXT_PUBLIC_CLIENT_ID;

if (!clientId) {
  throw new Error("NEXT_PUBLIC_CLIENT_ID is not set");
}

type FormData = {
  isVerified: boolean;
};

interface KYCVerificationProps {
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  onClose: () => void;
}

interface BlockpassKYCConnectInstance {
  startKYCConnect: () => void;
  on: (event: string, callback: () => void) => void;
}

interface WindowWithBlockpass extends Window {
  BlockpassKYCConnect: new (clientId: string) => BlockpassKYCConnectInstance;
}

export function KYCVerification({ formData, updateFormData, onClose }: KYCVerificationProps) {
  const router = useRouter();
  const [blockpassReady, setBlockpassReady] = useState(false);
  const blockpassInstance = useRef<BlockpassKYCConnectInstance | null>(null);
  const { state, dispatch } = useGlobalContext();

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.blockpass.org/widget/scripts/release/3.0.2/blockpass-kyc-connect.prod.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (typeof window !== "undefined" && "BlockpassKYCConnect" in window) {
        const blockpass = new (window as WindowWithBlockpass).BlockpassKYCConnect(clientId || "");

        blockpassInstance.current = blockpass;
        setBlockpassReady(true);
      }
    };

    script.onerror = () => {
      console.error("Failed to load Blockpass script.");
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleConnectBlockpass = () => {
    if (blockpassInstance.current) {
      blockpassInstance.current.startKYCConnect();

      blockpassInstance.current.on("KYCConnectSuccess", () => {
        updateFormData({ isVerified: true });
      });
    } else {
      console.error("Blockpass is not loaded yet.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <div className="relative h-24 w-24">
          <Image
            src="/images/kyc-icon.png"
            alt="KYC Verification"
            className="pointer-events-none h-full w-full"
            width={96}
            height={96}
          />
        </div>

        <div className="mb-2 flex flex-col items-center space-y-2">
          <h3 className="text-lg font-medium">Complete KYC Process</h3>
          <button
            className={`text-xs font-semibold ${
              formData.isVerified ? "bg-[#CCFFD0] text-[#006609]" : "bg-[#F6FFDC] text-[#454D10]"
            } rounded-full px-3 py-1`}
          >
            {formData.isVerified ? "ACCOUNT VERIFIED" : "PENDING VERIFICATION"}
          </button>

          {!formData.isVerified && (
            <Button
              type="button"
              id="blockpass-kyc-connect"
              onClick={handleConnectBlockpass}
              className="text-white md:w-[200px]"
              disabled={!blockpassReady}
            >
              {blockpassReady ? "Verify your Account" : "Loading..."}
            </Button>
          )}
        </div>

        <Button
          onClick={async () => {
            try {
              await postVerifiedStatus({ verified: true });

              // Refresh user info to get updated verification status
              const userInfo = await getInfo();

              // Update global state with new user info
              dispatch({ user: userInfo.data });
              // Close KYC dialog
              onClose();
            } catch (error: any) {
              if (error?.response?.data?.message) {
                toast.error(error.response.data.message);
              }
            }
          }}
          className="cursor-pointer rounded-lg border border-[#D9DFDF] bg-white py-3 text-sm font-semibold text-[#00272C] hover:bg-[#D9DFDF] disabled:cursor-not-allowed disabled:opacity-50 md:w-[200px]"
        >
          Skip KYC
        </Button>
      </div>
    </div>
  );
}
