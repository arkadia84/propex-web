import { Metadata } from "next";

import OurClients from "@/app/_components/landing/business/OurClients";
import FooterCTA from "@/app/_components/landing/business/FooterCTA";
import ForBusiness from "@/app/_components/landing/business/ForBusiness";
import Hero from "@/app/_components/landing/business/Hero";
import Problem from "@/app/_components/landing/business/Problem";
import Seamless from "@/app/_components/landing/business/Seamless";
import Story from "@/app/_components/landing/business/Story";
import Why from "@/app/_components/landing/business/Why";
import { APP_URL } from "@/app/_config/appConfig";

export const metadata: Metadata = {
  title: "Propex - For Business",
  description: "Legally sell real estate worldwide in seconds",
  metadataBase: new URL(APP_URL || "https://home.propex.app"),
  openGraph: {
    images: [
      {
        url: "/images/propex-business-og.png",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function Home() {
  return (
    <main className="overflow-hidden">
      <Hero />
      <div className="overflow-hidden max-w-[1440px] p-4 space-y-4 mx-auto">
        <OurClients />
        <Problem />
        <ForBusiness />
        <Seamless />
        <Why />
        <Story />
        <FooterCTA />
      </div>
    </main>
  );
}
