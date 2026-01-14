"use client";
import Image from "next/image";
import { SecondaryButton } from "../ui/Button";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

export default function Problem() {
  const t = useTranslations("problem");

  const PROBLEMS = [
    {
      title: t("manual_contracts_notaries"),
      description: t("lack_transparency_no_trust"),
      image: "/images/img-problem-1.png",
    },
    {
      title: t("cash_only_buyers_block"),
      description: t("global_demand"),
      image: "/images/img-problem-2.png",
    },
    {
      title: t("developers_brokers_lose"),
      description: t("liquidity_and_speed"),
      image: "/images/img-problem-3.png",
    },
  ];

  return (
    <section
      id="background"
      className="px-4 lg:px-10.5 py-14 space-y-12 rounded-3xl bg-white relative overflow-hidden"
    >
      <div
        style={{
          width: "1288px",
          height: "1029px",
          background: "#F0FFF7",
        }}
        className="rounded-full absolute top-full right-full translate-x-[40%] -translate-y-[10%] lg:-translate-y-[20%]"
      />
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.2 },
          }}
          viewport={{ once: true }}
          className="h-8 flex items-center justify-center px-4 rounded-full border border-border-300 text-xs font-openSans-semibold w-fit uppercase"
        >
          {t("the_problem")}
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.3 },
          }}
          viewport={{ once: true }}
          className="font-openSans-semibold text-4xl lg:text-[40px] relative z-10"
        >
          {t("title")}
        </motion.h1>
      </div>
      <div className="grid lg:grid-cols-3 gap-6 relative z-10">
        <div className="space-y-6 lg:pr-10">
          <motion.p
            className="text-foreground-100"
            initial={{ opacity: 0, y: "4rem" }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.4 },
            }}
            viewport={{ once: true }}
          >
            {t("description")}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: "4rem" }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, delay: 0.5 },
            }}
            viewport={{ once: true }}
            className="text-foreground-100 text-lg font-openSans-semibold"
          >
            {t("get_to_know_how_we_solve_this_problem")}
          </motion.p>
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
              {t("learn_more")}
            </SecondaryButton>
          </motion.div>
        </div>
        <div className="grid lg:grid-cols-3 gap-6 col-span-2">
          {PROBLEMS.map((item, index) => (
            <motion.div
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.6 + index * 0.1 },
              }}
              viewport={{ once: true }}
              key={index}
            >
              <Card {...item} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({
  image,
  title,
  description,
}: {
  image: string;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-4.5">
      <div className="h-[333px] w-full rounded-xl overflow-hidden">
        <Image
          src={image}
          alt={title}
          width={500}
          height={500}
          className="size-full object-cover"
        />
      </div>
      <div>
        <h1 className="text-xl font-openSans-semibold">{title}</h1>
        <p className="text-primary-100 text-sm">{description}</p>
      </div>
    </div>
  );
}
