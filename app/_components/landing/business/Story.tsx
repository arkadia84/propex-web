"use client";
import Image from "next/image";
import { SecondaryButton } from "../ui/Button";
import { CalendarIcon, CheckCircleIcon } from "../Icons";
import { motion } from "motion/react";

export default function Story() {
  return (
    <section className="pt-[77px] bg-white pb-16 px-4 space-y-12 rounded-3xl relative overflow-hidden">
      <div className="space-y-4 relative z-10">
        <motion.h1
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.2 },
          }}
          viewport={{ once: true }}
          className="text-[28px] text-primary-landing lg:text-center font-openSans-semibold"
        >
          From project to online sales in 1 week
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.3 },
          }}
          viewport={{ once: true }}
          className="lg:text-center text-secondary-landing"
        >
          Partners like Clearview Real Estate show how tokenization brings speed and liquidity.
        </motion.p>
      </div>
      <div
        style={{
          background: "#F6FFDC",
        }}
        className="relative overflow-hidden rounded-2xl py-[72px] z-10 max-lg:px-4 flex items-center gap-4 justify-between lg:pl-16 px-4 lg:px-10.5 "
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{
            opacity: 1,
            scale: 1,
            transition: { duration: 0.4, delay: 0.6 },
          }}
          viewport={{ once: true }}
          style={{
            width: "1078px",
            height: "613px",
            background: "#1BE5FF",
            opacity: "0.5",
            filter: "blur(100px)",
          }}
          className="absolute top-full rounded-full -translate-y-[50%] -right-25"
        />
        <div className="lg:absolute max-lg:hidden bottom-0 right-0 lg:w-[500px] h-[500px] relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{
              opacity: 1,
              scale: 1,
              transition: { duration: 0.4, delay: 0.4 },
            }}
            viewport={{ once: true }}
            className="absolute bottom-0 right-0 w-full flex items-center justify-end"
          >
            <Image
              src={"/images/img-story-1.png"}
              alt="story"
              width={100}
              height={100}
              className={"h-[400px] lg:h-[556px] w-auto object-contain"}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{
              opacity: 1,
              scale: 1,
              transition: { duration: 0.4, delay: 0.2 },
            }}
            viewport={{ once: true }}
            className="absolute top-0 lg:top-[-25px] left-10 lg:-left-[180px]"
          >
            <Image
              src={"/images/img-story-3.png"}
              alt="story"
              width={100}
              height={100}
              className={"h-[190px] lg:h-[239px] w-auto object-contain"}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{
              opacity: 1,
              scale: 1,
              transition: { duration: 0.4, delay: 0.3 },
            }}
            viewport={{ once: true }}
            className="absolute bottom-10 left-4 lg:left-[-100px]"
          >
            <Image
              src={"/images/img-story-2.png"}
              alt="story"
              width={100}
              height={100}
              className={"h-[190px] lg:h-[239px] w-auto object-contain"}
            />
          </motion.div>
        </div>
        <div className="max-w-[500px] space-y-8 relative z-10">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.4 },
              }}
              viewport={{ once: true }}
              className="h-8 flex items-center justify-center px-4 rounded-full border border-border-300 text-xs font-openSans-semibold w-fit uppercase"
            >
              Success Story
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.5 },
              }}
              viewport={{ once: true }}
              className="text-2xl font-openSans-semibold"
            >
              &quot;Propex made presales effortless. We launched our premium development project with global buyers in just one week.&quot;
            </motion.h2>
            <motion.div
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.6 },
              }}
              viewport={{ once: true }}
              className="space-y-2"
            >
              <Image
                src={"/images/img-clearview-invert.png"}
                alt="story"
                width={100}
                height={100}
                className={"h-10 w-auto object-contain"}
              />
              <p className="text-sm text-muted-landing-300">Clearview Real Estate</p>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: "4rem" }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.7 },
            }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              <CalendarIcon />
              <p className="text-muted-landing-300">
                Launch time:{" "}
                <span className="font-openSans-bold text-black">7 days</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircleIcon />
              <p className="text-muted-landing-300">
                Global buyer reach:{" "}
                <span className="font-openSans-bold text-black">
                  15+ countries
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircleIcon />
              <p className="text-muted-landing-300">
                Liquidity improvement:{" "}
                <span className="font-openSans-bold text-black">300%</span>
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: "4rem" }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.6 },
            }}
            viewport={{ once: true }}
          >
            <SecondaryButton
              onClick={() =>
                window.open(
                  "https://the-property-developers--2yf93zc.gamma.site/",
                  "_blank"
                )
              }
            >
              Read Full Story
            </SecondaryButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
