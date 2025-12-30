"use client";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useUnifiedAuth } from "../../_providers/UnifiedAuthProvider";
import { Button } from "../ui/NewButton";
import { CopyIcon, LinkIcon } from "../ui/Icons";

export function ReferralHeader() {
  const { userInfo } = useUnifiedAuth();
  const [isCopied, setIsCopied] = useState(false);
  const [isCopiedLink, setIsCopiedLink] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL;

  const handleCopyReferralCode = () => {
    navigator.clipboard.writeText(userInfo?.referralCode || "");
    toast.success("Referral code copied to clipboard");
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const handleCopyReferralLink = () => {
    navigator.clipboard.writeText(`${baseUrl}/login?ref=${userInfo?.referralCode}`);
    toast.success("Referral link copied to clipboard");
    setIsCopiedLink(true);
    setTimeout(() => {
      setIsCopiedLink(false);
    }, 2000);
  };
  return (
    <div
      style={{
        boxShadow: "14px 27px 45px 4px #7090B033",
      }}
      className="w-full space-y-6 rounded-[14px] bg-white px-5 py-6"
    >
      <div className="space-y-2">
        <h1 className="text-2xl leading-[135%] font-semibold">Referral</h1>
        <p className="text-secondary leading-[135%]">
          Share your referral link and earn 5% commission from every transaction made by your
          referrals.
        </p>
      </div>

      <div className="border-border-300 flex justify-between gap-4 rounded-2xl border p-4 max-lg:flex-col lg:items-end">
        <div className="space-y-3">
          <h2 className="text-foreground-100 text-sm">Referral Code</h2>
          <div className="flex items-center gap-3">
            <p className="text-foreground-100 text-2xl font-semibold">{userInfo?.referralCode}</p>
            <Button
              variant="outline"
              onClick={handleCopyReferralCode}
              className="flex max-w-[94px] items-center justify-center gap-2 rounded-xl hover:text-white"
            >
              {isCopied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="border-border-400 flex h-10 w-full max-w-[486px] items-center gap-4 overflow-hidden rounded-xl border lg:w-[486px] lg:pr-4">
            <div className="bg-background-600 flex h-full w-fit items-center justify-center gap-2 rounded-r-xl px-4 text-black max-lg:w-full lg:px-3">
              <LinkIcon />
              <span className="mb-1 text-sm leading-0 font-semibold max-lg:hidden">{baseUrl}</span>
              <span className="mb-1 text-sm leading-0 font-semibold lg:hidden">Referral Link</span>
            </div>
            <span className="text-sm max-lg:hidden">/login?ref={userInfo?.referralCode}</span>
          </div>
          <Button
            variant="outline"
            onClick={handleCopyReferralLink}
            className="flex max-w-[94px] items-center justify-center gap-2 rounded-xl hover:text-white"
          >
            {isCopiedLink ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
