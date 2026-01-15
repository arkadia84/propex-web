"use client";

import { LazyMotion, domAnimation, m } from "framer-motion";
import Image from "next/image";

import IconFlexibleInvestmentOptions from "@/app/_assets/svg/IconFlexibleInvestmentOptions";
import IconFutureProof from "@/app/_assets/svg/IconFutureProof";
import IconOwnership from "@/app/_assets/svg/IconOwnership";
import IconSimplifiedProcess from "@/app/_assets/svg/IconSimplifiedProcess";
import { LINK_START_OWNING } from "@/app/_config/appConfig";

/* ---------------- VARIANTS ---------------- */

const fadeUp = {
  hidden: { opacity: 0, y: -20 },
  show: { opacity: 1, y: 0 },
};

const fadeUpSoft = {
  hidden: { opacity: 0, y: -30 },
  show: { opacity: 1, y: 0 },
};

const fadeRight = {
  hidden: { opacity: 0, x: 50 },
  show: { opacity: 1, x: 0 },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1 },
};

// const transitionBase = {
//   duration: 0.8,
//   ease: "easeOut",
// };

/* ---------------- COMPONENT ---------------- */

const SectionPropexInvestor = () => {
  return (
    <LazyMotion features={domAnimation}>
      <section
        id="investors"
        className="w-full bg-propex-for-investor py-16 px-4 sm:px-8 md:px-16 lg:px-20 overflow-hidden rounded-2xl"
      >
        <div className="max-w-[1440px] mx-auto">
          {/* -------- HEADER -------- */}
          <m.div
            className="text-center mb-16"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            layout={false}
          >
            <p className="text-base uppercase tracking-wide text-[#D9DFDF] mb-8">
              PROPEX FOR BUYERS
            </p>

            <h1 className="text-[28px] font-openSans-semibold text-white mb-2">
              Escape the Old System. Own Your Slice of the World.
            </h1>

            <p className="text-md md:text-base text-[#cccccc] max-w-[516px] mx-auto">
              Start owning real estate for the price of a dinner — without banks, bureaucracy, or a lifetime of debt.
            </p>

            <m.button
              className="mt-6 bg-white text-[#00272C] px-[35px] py-2 rounded-xl shadow-lg hover:bg-gray-100 transition-all font-openSans-semibold cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.open(LINK_START_OWNING, "_blank")}
            >
              Start Owning Real Estate in Under 5 Minutes
            </m.button>
          </m.div>

          {/* -------- IMAGE -------- */}
          <div className="relative mt-15 mb-16 flex items-center justify-center">
            <m.div
              className="relative z-10 overflow-hidden w-[656px] h-[425px] max-md:w-full max-md:h-full"
              variants={scaleIn}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              // transition={{ ...transitionBase, delay: 0.8 }}
              layout={false}
            >
              <Image
                src="/images/PropexInvestor.png"
                alt="Property Image"
                width={656}
                height={425}
                className="w-full h-auto object-cover rounded-2xl"
                priority={false}
              />
            </m.div>

            {/* -------- TOOLTIP LEFT TOP -------- */}
            <m.div
              className="absolute left-[2%] top-[18%] card-propex-for-investor rounded-xl p-4 w-[417px] z-10 backdrop-blur-sm max-md:hidden"
              variants={fadeUpSoft}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              // transition={{ ...transitionBase, delay: 1.2 }}
              layout={false}
            >
              <Tooltip
                icon={<IconOwnership />}
                title="Get Instant Ownership"
                text="Invest in high-valued properties through fractional tokens, each representing a slice of a property's lease, with low entry barriers."
              />
            </m.div>

            {/* -------- TOOLTIP LEFT BOTTOM -------- */}
            <m.div
              className="absolute left-[5%] bottom-0 card-propex-for-investor rounded-xl p-4 w-[478px] z-10 backdrop-blur-sm max-md:hidden"
              variants={fadeUpSoft}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              // transition={{ ...transitionBase, delay: 1.2 }}
              layout={false}
            >
              <Tooltip
                icon={<IconFutureProof />}
                title="Future-Proof Ownership"
                text="Anticipate your future exit: in near one-click easily hold, resell, rent, or collateralize your property through a legally compliant, onchain turnkey structure."
              />
            </m.div>

            {/* -------- TOOLTIP RIGHT TOP -------- */}
            <m.div
              className="absolute right-[10%] top-[2%] card-propex-for-investor rounded-xl p-4 w-[400px] z-10 backdrop-blur-sm max-md:hidden"
              variants={fadeRight}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              // transition={{ ...transitionBase, delay: 1.4 }}
              layout={false}
            >
              <Tooltip
                icon={<IconFlexibleInvestmentOptions />}
                title="Flexible Investment Options"
                text="Buyers can participate in property ownership without the need for large capital outlays or managing a full-fledged company."
                iconRight
              />
            </m.div>

            {/* -------- TOOLTIP RIGHT BOTTOM -------- */}
            <m.div
              className="absolute right-[5%] bottom-[12%] card-propex-for-investor rounded-xl p-4 w-[361px] z-10 backdrop-blur-sm max-md:hidden"
              variants={fadeRight}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              // transition={{ ...transitionBase, delay: 1.4 }}
              layout={false}
            >
              <Tooltip
                icon={<IconSimplifiedProcess />}
                title="Simplified Process"
                text="We provide a hassle-free investment experience by handling the complexities of company setup, legal, and compliance."
                iconRight
              />
            </m.div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};

export default SectionPropexInvestor;

/* ---------------- TOOLTIP ---------------- */

function Tooltip({
  icon,
  title,
  text,
  iconRight,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  iconRight?: boolean;
}) {
  return (
    <div className="flex items-center gap-4 relative">
      {!iconRight && <div className="w-16 h-16">{icon}</div>}
      <div>
        <h3 className="text-xl font-plusJakartaSans font-bold text-[#00272C] mb-1">
          {title}
        </h3>
        <p className="text-sm text-[#222222]">{text}</p>
      </div>
      {iconRight && (
        <div className="absolute right-0 -top-[50%] w-16 h-16">{icon}</div>
      )}
    </div>
  );
}
