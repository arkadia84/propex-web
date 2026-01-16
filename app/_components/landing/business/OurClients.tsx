"use client";
import Image from "next/image";
import { motion } from "motion/react";
import { LINK_BALIREALTX, LINK_CENTURY21, LINK_BUILD_WITH_PROPEX } from "@/app/_config/appConfig";

export default function OurClients() {
  const CLIENTS = [
    {
      name: "BALIREALTX",
      description: "On-chain villa marketplace connecting global buyers with Bali properties",
      buttonText: "View Platform",
      buttonType: "outline",
      textColor: "text-black",
      link: LINK_BALIREALTX,
      image: "/images/balirealtx-logo.png",
    },
    {
      name: "CENTURY 21",
      description: "Century21 tailored marketplace for the Thai real estate market",
      buttonText: "View Platform",
      buttonType: "outline",
      textColor: "text-[#B8860B]", // light brown/gold color
      link: LINK_CENTURY21,
      image: "/images/LogoCentury21.png",
    },
    {
      name: "PROPEX",
      description:
        "End-to-end platform to build and operate your own on-chain property marketplace.",
      buttonText: "Build with Propex",
      buttonType: "primary",
      textColor: "text-[#0A5F65]", // dark green color
      link: LINK_BUILD_WITH_PROPEX,
      image: "/images/LogoPropex.png",
    },
  ];

  const handleClick = (link: string | undefined) => {
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
    } else {
      console.warn("Link is not defined in environment variables");
    }
  };

  return (
    <section className="relative space-y-12 overflow-hidden rounded-3xl border-b border-gray-200 bg-white px-4 py-14 lg:px-10.5">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.2 },
          }}
          viewport={{ once: true }}
          className="flex justify-center"
        >
          <div className="font-openSans-semibold flex h-8 w-fit items-center justify-center rounded-full border border-black bg-white px-6 text-xs uppercase">
            OUR CLIENTS
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: "4rem" }}
          whileInView={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.4, delay: 0.3 },
          }}
          viewport={{ once: true }}
          className="font-openSans-semibold mx-auto max-w-4xl text-center text-3xl text-black lg:text-4xl"
        >
          We partner with forward-thinking real estate brands ready to bring their businesses
          on-chain.
        </motion.h1>

        {/* Client Cards */}
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-12">
          {CLIENTS.map((client, index) => (
            <motion.div
              key={client.name}
              initial={{ opacity: 0, y: "4rem" }}
              whileInView={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, delay: 0.4 + index * 0.1 },
              }}
              viewport={{ once: true }}
              className="flex flex-col items-center space-y-4 text-center"
            >
              {/* Logo/Name */}
              <Image
                src={client.image}
                alt={client.name}
                width={300}
                height={40}
                className={`h-16 w-[300px] object-contain ${client.name !== "PROPEX" ? "lg:h-[70px]" : "lg:h-[42px] mt-4 mb-7"}`}
              />

              {/* Description */}
              <p className="max-w-xs text-sm text-black lg:text-base">{client.description}</p>

              {/* Button */}
              {client.buttonType === "outline" ? (
                <button
                  className="font-openSans-semibold mt-4 cursor-pointer rounded-xl border border-[#191A23] bg-white px-6 py-2.5 leading-[28px] text-black transition-all duration-300 hover:bg-gray-50"
                  onClick={() => handleClick(client.link)}
                  disabled={!client.link}
                >
                  {client.buttonText}
                </button>
              ) : (
                <button
                  className="bg-primary-landing font-openSans-semibold mt-4 cursor-pointer rounded-xl border-none px-6 py-2.5 leading-[28px] text-white transition-all duration-300 hover:bg-[#0A5F65]/90 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => handleClick(client.link)}
                  disabled={!client.link}
                >
                  {client.buttonText}
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
