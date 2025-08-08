import { ReferralHeader } from "@/app/_components/referral/ReferralHeader";
import { ReferralSection } from "@/app/_components/referral/ReferralSection";

export default function ReferralPage() {
  return (
    <section className="mx-auto max-w-[1008px] px-6 py-10.5 space-y-6.5">
      <ReferralHeader />
      <ReferralSection />
    </section>
  );
}
