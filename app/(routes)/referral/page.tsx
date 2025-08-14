"use client";
import { ReferralHeader } from "@/app/_components/referral/ReferralHeader";
import { ReferralSection } from "@/app/_components/referral/ReferralSection";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import { useEffect } from "react";
import { redirect } from "next/navigation";
import { LoadingState } from "@/app/_components/LoadingState";

export default function ReferralPage() {
  const { userInfo } = useUnifiedAuth();

  useEffect(() => {
    if (userInfo) {
      if (userInfo?.role !== 1) {
        redirect("/property-owner/listings");
      }
    }
  }, [userInfo]);

  if (!userInfo) {
    return <LoadingState isLoading={true} message="Loading..." />;
  }

  return (
    <>
      <div className="fixed inset-0 z-0 h-full bg-white" />
      <section className="relative z-10 mx-auto max-w-[1008px] space-y-6.5 px-6 py-10.5">
        <ReferralHeader />
        <ReferralSection />
      </section>
    </>
  );
}
