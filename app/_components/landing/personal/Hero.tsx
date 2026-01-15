"use client";
import { motion } from "motion/react";
import { LINK_PROPEX_APP } from "@/app/_config/appConfig";
import { FiUsers } from "react-icons/fi";
import { Ripple } from "../ui/Ripple";
import { GlobeDemo } from "./GlobeComponent";
import { PrimaryButton } from "../ui/Button";

export default function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.2 } }}
      style={{ boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.16)" }}
      className="bg-background-landing-600 w-full px-12 mt-30 rounded-2xl flex flex-row"
    >
      <div className="flex flex-col justify-center max-w-[531px] gap-[35px] my-8 w-full">
        <div className="flex flex-col gap-6">
          <h1 className="font-openSans-semibold text-white text-3xl lg:text-5xl">
            Real Estate Ownership Reinvented
          </h1>
          <p className="text-muted-landing-100 text-sm max-w-[24rem]">
            Buy, Trade, or Finance Property in Minutes — No Banks. No Borders. No Barriers.
          </p>
        </div>

        <div className="flex flex-row">
          <div className="flex flex-col pr-6 border-r border-[#666666]">
            <p className="text-muted-landing-100 text-xs">Total Properties</p>
            <p className="text-white text-base font-openSans-semibold">123</p>
          </div>
          <hr />
          <div className="flex flex-col px-6 border-r border-[#666666]">
            <p className="text-muted-landing-100 text-xs">Amount Invested</p>
            <p className="text-white text-base font-openSans-semibold">
              $132,000
            </p>
          </div>
          <hr />
          <div className="flex flex-col pl-6">
            <p className="text-muted-landing-100 text-xs">Investors</p>
            <div className="flex items-center gap-1">
              <FiUsers color="white" />
              <p className="text-white text-base font-openSans-semibold">250</p>
            </div>
          </div>
        </div>
        <PrimaryButton
          onClick={() => window.open(LINK_PROPEX_APP, "_blank")}
          className="px-8 py-5 w-fit h-fit text-xl cursor-pointer"
        >
          Browse Properties
        </PrimaryButton>
      </div>
      <div className="relative w-full flex items-center justify-center size-[522px] bg-background-landing-600 max-md:hidden">
        {/* Globe */}
        <div className="absolute flex items-center justify-center h-[464px] w-[464px] left-1/2 -translate-x-1/2 z-20">
          <GlobeDemo />
        </div>

        {/* Ripple */}
        <Ripple
          mainCircleSize={300}
          mainCircleOpacity={0.24}
          numCircles={4}
          className="z-10"
        />

        <div className="absolute left-0 h-full w-6 bg-gradient-to-r from-background-landing-600 to-transparent z-20" />
      </div>
    </motion.section>
  );
}
