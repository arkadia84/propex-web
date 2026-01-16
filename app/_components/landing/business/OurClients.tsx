"use client";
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
    },
    {
      name: "CENTURY 21",
      description: "Century21 tailored marketplace for the Thai real estate market",
      buttonText: "View Platform",
      buttonType: "outline",
      textColor: "text-[#B8860B]", // light brown/gold color
      link: LINK_CENTURY21,
    },
    {
      name: "PROPEX",
      description: "End-to-end platform to build and operate your own on-chain property marketplace.",
      buttonText: "Build with Propex",
      buttonType: "primary",
      textColor: "text-[#0A5F65]", // dark green color
      link: LINK_BUILD_WITH_PROPEX,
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
    <section className="px-4 lg:px-10.5 py-14 space-y-12 rounded-3xl bg-white relative overflow-hidden border-b border-gray-200">
      <div className="space-y-8 max-w-7xl mx-auto">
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
          <div className="h-8 flex items-center justify-center px-6 rounded-full border border-black text-xs font-openSans-semibold w-fit uppercase bg-white">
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
          className="font-openSans-semibold text-3xl lg:text-4xl text-center text-black max-w-4xl mx-auto"
        >
          We partner with forward-thinking real estate brands ready to bring their businesses on-chain.
        </motion.h1>

        {/* Client Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 mt-16">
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
              className="flex flex-col items-center text-center space-y-4"
            >
              {/* Logo/Name */}
              <h2
                className={`text-2xl lg:text-3xl font-openSans-bold uppercase ${client.textColor}`}
              >
                {client.name}
              </h2>

              {/* Description */}
              <p className="text-sm lg:text-base text-black max-w-xs">
                {client.description}
              </p>

              {/* Button */}
              {client.buttonType === "outline" ? (
                <button
                  className="mt-4 bg-white border border-[#191A23] rounded-xl px-6 py-2.5 font-openSans-semibold text-black hover:bg-gray-50 transition-all duration-300 cursor-pointer leading-[28px]"
                  onClick={() => handleClick(client.link)}
                  disabled={!client.link}
                >
                  {client.buttonText}
                </button>
              ) : (
                <button
                  className="mt-4 bg-primary-landing border-none rounded-xl px-6 py-2.5 font-openSans-semibold text-white hover:bg-[#0A5F65]/90 transition-all duration-300 cursor-pointer leading-[28px] disabled:opacity-50 disabled:cursor-not-allowed"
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
