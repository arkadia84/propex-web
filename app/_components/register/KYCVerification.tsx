"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/app/_components/Button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";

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
  onPrevious: () => void;
  setIsModalOpen: (isOpen: boolean) => void;
}

interface BlockpassKYCConnectInstance {
  startKYCConnect: () => void;
  on: (event: string, callback: () => void) => void;
}

interface WindowWithBlockpass extends Window {
  BlockpassKYCConnect: new (clientId: string) => BlockpassKYCConnectInstance;
}

export function KYCVerification({
  formData,
  updateFormData,
  onPrevious,
  setIsModalOpen,
}: KYCVerificationProps) {
  const router = useRouter();
  const [blockpassReady, setBlockpassReady] = useState(false);
  const blockpassInstance = useRef<BlockpassKYCConnectInstance | null>(null);
  const { state } = useGlobalContext();

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.blockpass.org/widget/scripts/release/3.0.2/blockpass-kyc-connect.prod.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (typeof window !== "undefined" && "BlockpassKYCConnect" in window) {
        const blockpass = new (window as WindowWithBlockpass).BlockpassKYCConnect(
          clientId || ""
        );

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
        console.log("User verified via Blockpass");
        updateFormData({ isVerified: true });
      });
    } else {
      console.error("Blockpass is not loaded yet.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <div className="relative w-24 h-24">
          <Image
            src="/images/kyc-icon.png"
            alt="KYC Verification"
            className="w-full h-full pointer-events-none"
            width={96}
            height={96}
          />
        </div>

        <div className="flex flex-col space-y-2">
          <h3 className="text-lg font-medium">Complete KYC Process</h3>
          <button
            className={`text-xs font-semibold ${formData.isVerified
              ? "text-[#006609] bg-[#CCFFD0]"
              : "text-[#454D10] bg-[#F6FFDC]"
              } py-1 px-3 rounded-full`}
          >
            {formData.isVerified ? "ACCOUNT VERIFIED" : "PENDING VERIFICATION"}
          </button>

          {!formData.isVerified && (
            <Button
              type="button"
              id="blockpass-kyc-connect"
              onClick={handleConnectBlockpass}
              className="md:w-[200px] text-white"
              disabled={!blockpassReady}
            >
              {blockpassReady ? "Verify your Account" : "Loading..."}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:justify-between w-full">
          <Button
            type="button"
            variant="outline"
            onClick={onPrevious}
            className="md:w-[200px] hover:text-white"
          >
            Previous: Select Role
          </Button>
          <Button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="md:w-[200px] text-white"
            disabled={!formData.isVerified}
          >
            Create your Profile
          </Button>
          {/* {
            appConfig.isDevelopment === "development" ? (
              <Button
                type="button"
                onClick={async () => {
                  try {
                    await postVerifiedStatus({ verified: true });
                    localStorage.removeItem("firstName");
                    localStorage.removeItem("lastName");
                    localStorage.removeItem("referralCode");
                    if (state?.user?.role === 2) {
                      router.push("/property-owner/listings");
                    } else {
                      router.push("/home");
                    }
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  } catch (error: any) {
                    if (error?.response?.data?.message) {
                      toast.error(error.response.data.message);
                    }
                  }
                }}
                className="md:w-[200px] text-white"
              >
                Skip KYC for testing
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="md:w-[200px] text-white"
                disabled={!formData.isVerified}
              >
                Create your Profile
              </Button>
            )
          } */}
        </div>
      </div>
    </div>
  );
}
