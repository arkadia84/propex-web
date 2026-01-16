"use client";
import { cn } from "@/app/_libs/utils";
import { LINK_BUILD_WITH_PROPEX } from "@/app/_config/appConfig";
import { motion } from "motion/react";
import Image from "next/image";
import { ApartmentIcon, CoinBoxIcon, HomeCheckIcon } from "../Icons";
import { SecondaryButton } from "../ui/Button";

export default function Seamless() {
  const CARDS = [
    {
      title: "List your project",
      description: "Upload property details, tokenization parameters, and launch your branded storefront",
      icon: <HomeCheckIcon />,
      number: 1,
      className:
        "lg:translate-x-[30%] lg:max-w-[362px] lg:right-full top-8 max-lg:left-0",
    },
    {
      title: "Buyers purchase tokens in USDC or Fiat",
      description: "Global investors can buy property tokens using cryptocurrency with flexible payment options",
      icon: <ApartmentIcon />,
      number: 2,
      className:
        "lg:translate-x-[40%] lg:right-full -bottom-11.5 max-lg:left-0",
    },
    {
      title: "Installments & ownership tracked on-chain",
      description: "All payments, ownership records, and transfer history maintained transparently on blockchain",
      icon: <ApartmentIcon />,
      number: 3,
      className: "lg:-translate-x-[45%] lg:left-full -bottom-6 max-lg:right-0",
    },
    {
      title: "Ownership rights transfer instantly",
      description: "Smart contracts automatically execute ownership transfers to a LLC upon payment completion",
      icon: <CoinBoxIcon />,
      number: 4,
      className: "lg:-translate-x-[15%] lg:left-full top-4.5 max-lg:right-0",
    },
  ];

  return (
    <section
      id="our-process"
      className="px-4 lg:px-10.5 pt-12 pb-[125px] space-y-16 rounded-3xl bg-white relative overflow-hidden"
    >
      <div className="space-y-4">
        <motion.h1
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.2 },
          }}
          viewport={{ once: true }}
          className="text-3xl lg:text-[32px] text-center font-openSans-semibold"
        >
          Seamless process
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.3 },
          }}
          viewport={{ once: true }}
          className="text-center text-secondary-landing max-w-[516px] mx-auto"
        >
          Discover innovative solutions to reach global investors, and get financing in days not months.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.4 },
          }}
          viewport={{ once: true }}
          className="flex justify-center"
        >
          <SecondaryButton onClick={() => window.open(LINK_BUILD_WITH_PROPEX, "_blank")}>
            Build with Propex
          </SecondaryButton>
        </motion.div>
      </div>
      <div className="flex items-center w-full lg:w-[656px] max-lg:px-2 mx-auto justify-center gap-6 relative">
        <div className="relative space-y-6">
          {CARDS.map((card, index) => (
            <Card key={index} {...card} />
          ))}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{
              opacity: 1,
              transition: { duration: 0.4, delay: 0.9 },
            }}
            viewport={{ once: true }}
            className="relative z-0"
          >
            <Image
              style={{
                boxShadow: "0px 4.64568px 46.4568px rgba(0, 39, 44, 0.2)",
              }}
              src={"/images/img-seamless.png"}
              alt="Seamless"
              width={1200}
              height={1200}
              className="w-full h-auto object-contain rounded-2xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Card({
  title,
  description,
  icon,
  number,
  className,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  number: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{
        opacity: 1,
        scale: 1,
        transition: { duration: 0.4, delay: 0.4 + number * 0.1 },
      }}
      viewport={{ once: true }}
      style={{
        background: "rgba(255, 255, 255, 0.5)",
        border: "1.5px solid rgba(224, 222, 247, 0.4)",
        boxShadow: "0px 0px 50px rgba(112, 101, 240, 0.2)",
        backdropFilter: "blur(10px)",
      }}
      className={cn(
        "lg:absolute z-10 p-4 max-w-[389px] flex w-full gap-4 rounded-xl",
        className
      )}
    >
      <div
        style={{
          boxShadow:
            "0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)",
        }}
        className="absolute bottom-full right-full translate-x-1/2 translate-y-1/2 size-8 rounded-full bg-accent-landing flex items-center justify-center"
      >
        <p className="text-sm text-foreground-landing font-openSans-bold">{number}</p>
      </div>
      <div className="h-16 w-16 min-w-16 border border-primary-landing/10 bg-accent-landing rounded-full flex items-center justify-center">
        {icon}
      </div>
      <div className="space-y-0.5">
        <h2 className="font-openSans-semibold text-xl">{title}</h2>
        <p className="text-sm text-foreground-landing-100">{description}</p>
      </div>
    </motion.div>
  );
}
