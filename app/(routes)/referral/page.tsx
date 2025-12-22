"use client";
import { ReferralHeader } from "@/app/_components/referral/ReferralHeader";
import { ReferralSection } from "@/app/_components/referral/ReferralSection";
import { useUnifiedAuth } from "@/app/_providers/UnifiedAuthProvider";
import { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import { LoadingState } from "@/app/_components/ui/LoadingState";
import { getReferral } from "@/app/_services/auth";
import { useQuery } from "@tanstack/react-query";

export default function ReferralPage() {
  const { userInfo } = useUnifiedAuth();
  const [page, setPage] = useState(1);

  const { data: referralData, isLoading: isLoadingReferral } = useQuery({
    queryKey: ["referral", page],
    queryFn: () => getReferral({ page: page, limit: 10 }),
  });

  useEffect(() => {
    if (userInfo) {
      if (userInfo?.role !== 1) {
        redirect("/property-owner/listings");
      }
    }
  }, [userInfo]);

  if (!userInfo || isLoadingReferral ) {
    return <LoadingState isLoading={true} message="Loading..." />;
  }

  return (
    <>
      <div className="fixed inset-0 z-0 h-full bg-white" />
      <section className="relative z-10 mx-auto max-w-[1008px] space-y-6.5 px-6 py-10.5">
        <ReferralHeader />
        <ReferralSection
          referralData={referralData}
          setPage={setPage}
          page={page}
          isLoading={isLoadingReferral}
        />
      </section>
    </>
  );
}
