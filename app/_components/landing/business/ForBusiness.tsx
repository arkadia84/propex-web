"use client";

import Image from "next/image";
import { TertiaryButton } from "../ui/Button";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { useTranslations } from "next-intl";

export default function ForBusiness() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("for_business");
  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start end", "start start"],
  });

  const rotateX = useSpring(useTransform(scrollYProgress, [0, 1], [20, 0]), {
    stiffness: 120,
    damping: 20,
  });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], ["4rem", "0rem"]), {
    stiffness: 120,
    damping: 20,
  });

  return (
    <section
      id="business"
      style={{
        background:
          "radial-gradient(50% 50% at 50% 50%, #5F8489 0%, #00272C 100%), #FFFFFF",
      }}
      className="px-4 lg:px-10.5 py-16 rounded-3xl text-white relative overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto space-y-12">
        <div className="space-y-6">
          <motion.p
            initial={{ opacity: 0, y: "4rem" }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.2 },
            }}
            viewport={{ once: true }}
            className="text-center text-border"
          >
            {t("title")}
          </motion.p>
          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.3 },
              }}
              viewport={{ once: true }}
              className="text-3xl lg:text-[32px] text-center font-openSans-semibold"
            >
              {t("description")}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.4 },
              }}
              viewport={{ once: true }}
              className="text-center text-border"
            >
              {t("custom_branded_experience")}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.5 },
              }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <TertiaryButton
                onClick={() =>
                  window.open(
                    "https://the-property-developers--2yf93zc.gamma.site/",
                    "_blank"
                  )
                }
                className="mx-auto"
              >
                {t("see_how_it_works")}
              </TertiaryButton>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.6 },
          }}
          viewport={{ once: true }}
          className="flex items-center justify-center gap-8 flex-row"
        >
          {/* LEFT: Clearview Logo */}
          <Image
            src={"/images/img-clearview.png"}
            alt="image"
            width={300}
            height={300}
            className="w-auto h-16 lg:h-[70px] object-contain"
          />

          {/* MIDDLE: divider */}
          <div className="w-0.5 h-[52px] bg-tertiary rounded-full" />

          {/* RIGHT: TEXT — FIXED WIDTH TO BALANCE VISUALLY */}
          <div className=" flex justify-center">
            <p className="text-center">{t("clearview_storefront")}</p>
          </div>
        </motion.div>
        <div
          ref={scrollRef}
          style={{ perspective: "1000px" }}
          className="relative h-full w-full"
        >
          <motion.div
            style={{ rotateX, y, transformStyle: "preserve-3d" }}
            className="h-full w-full"
          >
            <Image
              src={"/images/img-hero-business.png"}
              alt="image"
              width={3200}
              height={3200}
              className="w-full h-full object-cover object-top"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
