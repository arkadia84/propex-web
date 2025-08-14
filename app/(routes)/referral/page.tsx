import { ReferralHeader } from "@/app/_components/referral/ReferralHeader";
import { ReferralSection } from "@/app/_components/referral/ReferralSection";

export default function ReferralPage() {
  return (
    <>
      <div className="fixed inset-0 h-full bg-white z-0" />
      <section className="mx-auto max-w-[1008px] space-y-6.5 px-6 py-10.5 z-10 relative">
        <ReferralHeader />
        <ReferralSection />
      </section>
    </>
  );
}
