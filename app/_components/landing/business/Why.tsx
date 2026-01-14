"use client";
import Image from "next/image";
import {
  CoinBoxIcon,
  EyeIcon,
  GlobeIcon,
  GuardIcon,
  PercentageIcon,
  RocketIcon,
  WalletIcon,
} from "../Icons";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

export default function Why() {
  const t = useTranslations("why");
  return (
    <section
      id="why-us"
      style={{
        background:
          "radial-gradient(99.32% 99.32% at 50% 50%, #FAFBFC 0%, #DCFFF6 100%), #FFFFFF",
      }}
      className="px-4 lg:px-10.5 pt-[77px] pb-25 space-y-21 rounded-3xl relative overflow-hidden"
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
          className="text-[28px] text-primary text-center font-openSans-semibold"
        >
          {t("title")}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.3 },
          }}
          viewport={{ once: true }}
          className="text-center text-secondary"
        >
          {t("description")}
        </motion.p>
      </div>
      <div className="relative max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.4 },
          }}
          viewport={{ once: true }}
          className="relative max-lg:hidden"
        >
          <Image
            src={"/images/img-why.png"}
            alt="Seamless"
            width={1200}
            height={1200}
            className="w-full h-auto object-contain rounded-3xl border-7 border-[#A7D7DA]/7"
          />
          <div
            style={{
              background:
                "linear-gradient(360deg, #E5FEF8 63.95%, rgba(229, 254, 248, 0) 100%)",
            }}
            className="h-[75%] absolute bottom-0 left-0 w-full z-10"
          />
        </motion.div>
        <div className="lg:absolute bottom-0 left-0 z-20 w-full grid lg:grid-cols-2 items-center justify-center gap-12 lg:gap-8 px-0 lg:px-14">
          <DeveloperCard />
          <BuyerCard />
        </div>
      </div>
    </section>
  );
}

function DeveloperCard() {
  const t = useTranslations("why");
  const DEVELOPER_CARDS = [
    {
      title: t("card_1_title_1"),
      description: t("card_1_description_1"),
      icon: <RocketIcon />,
    },
    {
      title: t("card_1_title_2"),
      description: t("card_1_description_2"),
      icon: <PercentageIcon />,
    },
    {
      title: t("card_1_title_3"),
      description: t("card_1_description_3"),
      icon: <GlobeIcon />,
    },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: "4rem" }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, delay: 0.4 },
      }}
      viewport={{ once: true }}
      style={{
        background: "linear-gradient(180deg, #11434A 0%, #001215 100%)",
      }}
      className={
        "px-4 lg:px-12 pt-12 pb-[75px] space-y-12 rounded-2xl relative h-full"
      }
    >
      <div className="h-16 w-16 min-w-16 border absolute left-1/2 -translate-x-1/2 -top-8 border-primary/10 bg-accent rounded-full flex items-center justify-center">
        <CoinBoxIcon />
      </div>
      <div className="space-y-1">
        <h2 className="font-openSans-semibold text-xl text-white text-center">
          {t("card_1_title")}
        </h2>
        <p className="text-sm text-muted-100 text-center">
          {t("card_1_description")}
        </p>
      </div>
      <div className="space-y-6">
        {DEVELOPER_CARDS.map((item, index) => (
          <div key={index} className="flex gap-4">
            <div
              style={{
                background:
                  "linear-gradient(135deg, rgba(8, 231, 186, 0.2) 0%, rgba(8, 231, 153, 0.1) 100%)",
              }}
              className="h-8 w-8 min-w-8 rounded-lg flex items-center justify-center"
            >
              {item.icon}
            </div>
            <div className="space-y-1 leading-[28px]">
              <h2 className="text-white">{item.title}</h2>
              <p className="text-xs text-muted-100">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function BuyerCard() {
  const t = useTranslations("why");

  const BUYER_CARDS = [
    {
      title: t("card_2_title_1"),
      description: t("card_2_description_1"),
      icon: <GuardIcon />,
    },
    {
      title: t("card_2_title_2"),
      description: t("card_2_description_2"),
      icon: <WalletIcon />,
    },
    {
      title: t("card_2_title_3"),
      description: t("card_2_description_3"),
      icon: <EyeIcon />,
    },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: "4rem" }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, delay: 0.6 },
      }}
      viewport={{ once: true }}
      style={{
        background: "rgba(255, 255, 255)",
        boxShadow: "0px 0px 50px rgba(112, 101, 240, 0.2)",
        backdropFilter: "blur(25px)",
      }}
      className={
        "px-4 lg:px-12 pt-12 pb-[75px] space-y-12  rounded-2xl relative h-full"
      }
    >
      <div className="h-16 w-16 min-w-16 border absolute left-1/2 -translate-x-1/2 -top-8 border-primary/10 bg-accent rounded-full flex items-center justify-center">
        <CoinBoxIcon />
      </div>
      <div className="space-y-1">
        <h2 className="font-openSans-semibold text-xl text-primary text-center">
          {t("card_2_title")}
        </h2>
        <p className="text-sm text-muted-200 text-center">
          {t("card_2_description")}
        </p>
      </div>
      <div className="space-y-6">
        {BUYER_CARDS.map((item, index) => (
          <div key={index} className="flex gap-4">
            <div className="h-8 w-8 min-w-8 bg-[#DAFDF4] rounded-lg flex items-center justify-center">
              {item.icon}
            </div>
            <div className="space-y-1 leading-[28px]">
              <h2 className="text-primary">{item.title}</h2>
              <p className="text-xs text-muted-200">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
