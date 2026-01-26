"use client";
import { LINK_PROPEX_APP } from "@/app/_config/appConfig";
import { motion } from "motion/react";
import { UsersIcon } from "../../Icons";
import { PrimaryButton } from "../ui/Button";
import { Ripple } from "../ui/Ripple";
import { GlobeDemo } from "./GlobeComponent";

export default function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.2 } }}
      style={{ boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.16)" }}
      className="bg-background-landing-600 mt-30 flex w-full flex-row rounded-2xl px-12"
    >
      <div className="my-8 flex w-full max-w-[531px] flex-col justify-center gap-[35px]">
        <div className="flex flex-col gap-6">
          <h1 className="font-openSans-semibold text-3xl text-white lg:text-5xl">
            Real Estate Ownership Reinvented
          </h1>
          <p className="text-muted-landing-100 max-w-[24rem] text-sm">
            Buy, Trade, or Finance Property in Minutes — No Banks. No Borders. No Barriers.
          </p>
        </div>

        <div className="flex flex-row">
          <div className="flex flex-col border-r border-[#666666] pr-6">
            <p className="text-muted-landing-100 text-xs">Total Properties</p>
            <p className="font-openSans-semibold text-base text-white">123</p>
          </div>
          <hr />
          <div className="flex flex-col border-r border-[#666666] px-6">
            <p className="text-muted-landing-100 text-xs">Amount Invested</p>
            <p className="font-openSans-semibold text-base text-white">$132,000</p>
          </div>
          <hr />
          <div className="flex flex-col pl-6">
            <p className="text-muted-landing-100 text-xs">Investors</p>
            <div className="flex items-center gap-1">
              <UsersIcon className="text-white" />
              <p className="font-openSans-semibold text-base text-white">250</p>
            </div>
          </div>
        </div>
        <PrimaryButton
          onClick={() => window.open(LINK_PROPEX_APP, "_blank")}
          className="h-fit w-fit cursor-pointer px-8 py-5 text-xl"
        >
          Browse Properties
        </PrimaryButton>
      </div>
      <div className="bg-background-landing-600 relative flex size-[522px] w-full items-center justify-center max-md:hidden">
        {/* Globe */}
        <div className="absolute left-1/2 z-20 flex h-[464px] w-[464px] -translate-x-1/2 items-center justify-center">
          <GlobeDemo />
        </div>

        {/* Ripple */}
        <Ripple mainCircleSize={300} mainCircleOpacity={0.24} numCircles={4} className="z-10" />

        <div className="from-background-landing-600 absolute left-0 z-20 h-full w-6 bg-gradient-to-r to-transparent" />
      </div>
    </motion.section>
  );
}
