"use client";

import SectionBuyProperty from "@/app/_components/landing/personal/SectionBuyProperty";
import Hero from "@/app/_components/landing/personal/Hero";
import SectionPropexInvestor from "@/app/_components/landing/personal/SectionPropexInvestor";
import SectionPropexPropertyOwners from "@/app/_components/landing/personal/SectionPropexPropertyOwner";
import SectionMap from "@/app/_components/landing/personal/SectionMap";
import SectionPropexAI from "@/app/_components/landing/personal/SectionPropexAI";
import SectionFaq from "@/app/_components/landing/personal/SectionFaq";

export default function Home() {
  return (
    <main className="overflow-hidden max-w-[1440px] px-4 pb-4 mx-auto space-y-4">
      <Hero />
      <SectionBuyProperty />
      <SectionPropexInvestor />
      <SectionPropexPropertyOwners />
      <SectionMap />
      <SectionPropexAI />
      <SectionFaq />
    </main>
  );
}
