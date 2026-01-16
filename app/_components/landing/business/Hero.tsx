"use client";

import Image from "next/image";
import { PrimaryButton, SecondaryButton } from "../ui/Button";
import { motion } from "motion/react";
import { LINK_BUILD_WITH_PROPEX } from "@/app/_config/appConfig";

/* ---------------- Animation presets ---------------- */

const glowAnim = (delay: number) => ({
  initial: { opacity: 0, scale: 0.7 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay },
  },
});

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: "4rem" },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay },
  },
});

const heroImageAnim = {
  initial: { opacity: 0, rotateX: -20, y: "4rem", scale: 0.9 },
  animate: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, delay: 0.6 },
  },
};

/* ---------------- Component ---------------- */

export default function Hero() {
  return (
    <section className="bg-background-landing-600 relative min-h-screen overflow-hidden flex items-center lg:items-end py-32 lg:pb-0 lg:pt-50 text-white w-full">
      {/* Glow right */}
      <motion.div
        {...glowAnim(0.2)}
        style={{
          background: "#192B2D",
          mixBlendMode: "plus-lighter",
          filter: "blur(150px)",
        }}
        className="rounded-full size-[400px] absolute bottom-full translate-y-1/2 left-full -translate-x-1/2"
      />

      {/* Glow left */}
      <motion.div
        {...glowAnim(0.4)}
        style={{
          background: "#192B2D",
          mixBlendMode: "plus-lighter",
          filter: "blur(150px)",
        }}
        className="rounded-full size-[990px] absolute top-full -translate-y-[60%] left-0"
      />

      {/* Bottom gradient */}
      <div className="from-background-landing-600 to-transparent bg-gradient-to-t absolute h-20 bottom-0 w-full left-0 z-20" />

      <div className="max-w-[1200px] w-full h-full justify-end flex mx-auto px-4 flex-col gap-12 lg:gap-19 relative z-10">
        {/* Text */}
        <div className="space-y-6">
          <motion.div
            {...fadeUp(0.2)}
            className="text-3xl lg:text-5xl mx-auto font-openSans-semibold leading-[135%] max-w-[811px] text-center"
          >
            Sell Real Estate Globally Instantly, Legally, and Without Upfront Costs
          </motion.div>

          <motion.div
            {...fadeUp(0.4)}
            className="flex items-center flex-col justify-center gap-8"
          >
            <p className="text-muted-landing-100 text-center text-sm leading-[135%]">
              Sell real estate online, onboard global buyers, and transfer ownership with a click
            </p>

            <div className="flex items-center gap-6">
              <PrimaryButton
                onClick={() => window.open(LINK_BUILD_WITH_PROPEX, "_blank")}
              >
                Build with Propex
              </PrimaryButton>

              <SecondaryButton
                onClick={() =>
                  window.open(
                    "https://the-property-developers--2yf93zc.gamma.site/",
                    "_blank"
                  )
                }
              >
                Learn More
              </SecondaryButton>
            </div>
          </motion.div>
        </div>

        {/* Image */}
        <div className="relative h-full w-full mx-auto">
          <div className="h-full w-full" style={{ perspective: "1000px" }}>
            <motion.div
              {...heroImageAnim}
              style={{ transformStyle: "preserve-3d" }}
            >
              <Image
                src="/images/img-hero-business.png"
                alt="image"
                width={3200}
                height={3200}
                className="w-full h-full lg:h-[500px] object-cover object-top"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
