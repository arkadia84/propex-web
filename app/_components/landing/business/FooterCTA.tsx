"use client";

import { LINK_BUILD_WITH_PROPEX } from "@/app/_config/appConfig";
import Image from "next/image";
import { OutlineButton, SecondaryButton } from "../ui/Button";
import { LazyMotion, domAnimation, m } from "motion/react";

/* ───────────────────────── animation presets ───────────────────────── */

const fadeIn = {
  initial: { opacity: 0 },
  whileInView: {
    opacity: 1,
    transition: { duration: 0.6, delay: 0.2 },
  },
  viewport: { once: true },
};

const slideUp = {
  initial: { opacity: 0, y: "4rem" },
  whileInView: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: 1 },
  },
  viewport: { once: true },
};

/* ───────────────────────── component ───────────────────────── */

export default function FooterCTA() {
  return (
    <LazyMotion features={domAnimation}>
      <section
        id="contact"
        className="pt-20 bg-white mt-2 max-lg:pb-[200px] max-w-[1440px] mx-auto lg:pb-16 px-4 lg:px-16 space-y-12 rounded-2xl relative overflow-hidden"
      >
        {/* Text + CTA */}
        <m.div {...fadeIn} className="space-y-8 relative z-10 max-w-[590px]">
          <div className="space-y-3">
            <h1 className="text-3xl lg:text-[32px] text-primary-landing lg:text-center font-openSans-semibold">
              Ready to launch your storefront?
            </h1>
            <p className="lg:text-2xl lg:text-center text-xl text-[#1e1e1e]">
              Capture buyers. Digitize ownership. Expand liquidity.
            </p>
          </div>

          <div className="flex items-center justify-center gap-6">
            <SecondaryButton
              onClick={() => window.open(LINK_BUILD_WITH_PROPEX, "_blank")}
            >
              Book Demo
            </SecondaryButton>

            <OutlineButton
              onClick={() =>
                window.open(
                  "https://the-property-developers--2yf93zc.gamma.site/",
                  "_blank"
                )
              }
              className="border-0 font-openSans-bold hover:bg-transparent text-primary-landing hover:text-primary-landing/50"
            >
              Learn More
            </OutlineButton>
          </div>

          <div className="pt-8 space-y-4 border-t border-primary-landing">
            <p className="lg:text-center text-primary-landing/70">
              Trusted by leading developers worldwide
            </p>
            <div className="flex max-lg:flex-col lg:items-center justify-center gap-4 lg:gap-8 text-sm text-primary-landing/60">
              <p>✓ Enterprise Security</p>
              <p>✓ 24/7 Support</p>
              <p>✓ Global Compliance</p>
            </div>
          </div>
        </m.div>

        {/* Image + glow */}
        <m.div {...slideUp} className="absolute bottom-0 lg:right-7.5">
          <div
            className="absolute inset-0 rounded-full size-[887px] h-[505px]"
            style={{
              background: "#00272C",
              opacity: "0.1",
              filter: "blur(100px)",
            }}
          />

          <Image
            src="/images/img-footer-cta.png"
            alt="footer-cta"
            width={700}
            height={700}
            className="w-full lg:w-[600px] h-auto object-contain"
          />
        </m.div>
      </section>
    </LazyMotion>
  );
}
