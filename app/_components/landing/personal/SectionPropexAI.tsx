"use client";
import IconThreeStars from "@/app/_assets/svg/IconThreeStars";
import IconUser from "@/app/_assets/svg/IconUser";
import { LINK_PROPEX_AI } from "@/app/_config/appConfig";
import Image from "next/image";
import React, { useState } from "react";
import { AnimatedGradientText } from "../ui/AnimateGradient";
import { useTranslations } from "next-intl";
// import InputTextNoAnimation from '@/app/_components/propexAI/InputText';

interface MessageType {
  id: number;
  type: "user" | "ai";
  content: React.ReactNode;
}

const PropexAIChatDetail = () => {
  const t = useTranslations("propex_ai");
  const [messages] = useState<MessageType[]>([
    {
      id: 1,
      type: "user",
      content: <>{t("average_price_prompt")}</>,
    },
    {
      id: 2,
      type: "ai",
      content: (
        <p className="flex flex-col">
          <span className="font-bold">
            🏡 {t("average_price_of_a_3_bedroom_villa_in_canggu")}
          </span>
          <span className="flex gap-1">
            <span className="font-openSans-semibold">{t("average_price_title")}</span> {t("around_445000")}
          </span>
          {t("average_price_description")}
        </p>
      ),
    },
    {
      id: 3,
      type: "user",
      content: <>{t("recommendations_prompt")}</>,
    },
    {
      id: 4,
      type: "ai",
      content: (
        <div className="flex flex-col">
          <span>
            🏠 {t("recommendations_title")}
          </span>
          <ul className="list-disc pl-5">
            <li>{t("recommendations_1")}</li>
            <li>{t("recommendations_2")}</li>
            <li>{t("recommendations_3")}</li>
          </ul>
        </div>
      ),
    },
  ]);

  return (
    <div
      className="pt-16 rounded-lg overflow-hidden relative w-full bg-gradient-to-b from-white via-[#DCFFF6] to-[#DCFFF6]"
      id="propex-ai"
    >
      <div className="max-w-[1088px] mx-auto min-h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-center p-4">
          <div className="flex flex-col justify-center items-center gap-4">
            <h1 className="flex text-xl items-center gap-2 md:text-3xl font-openSans-semibold text-[#222] max-md:flex-col">
              {t("title")} {" "}
              <div className="flex gap-2 items-center max-md:text-4xl">
                <div className="w-[36px] h-[36px]">
                  <IconThreeStars />
                </div>
                Propex AI
              </div>
            </h1>
            <h2 className="flex text-base max-md:text-center items-center gap-2 md:text-xl font-openSans-semibold text-[#222]">
              {t("description")}
            </h2>
            <h2 className="flex text-sm items-center gap-2 md:text-lg text-[#6D6D6D] text-center max-w-[720px]">
              {t("is_your_smart_property_advisor")}
            </h2>

            <button
              onClick={() => {
                window.open(LINK_PROPEX_AI, "_blank");
              }}
              className="group relative mx-auto flex items-center justify-center rounded-xl overflow-hidden mt-2 animate-gradient cursor-pointer gap-2.25 bg-gradient-to-r from-[#0A5F65] via-[#FEA832] to-[#0A5F65] bg-[length:200%_100%] p-[1px]"
            >
              <div className="flex items-center gap-2.25 bg-gradient-to-b from-[#FEFFFF] to-[#EDEDED] px-4 py-2.25 rounded-[11px]">
                <Image
                  src="/images/try_propex.png"
                  width={18}
                  height={18}
                  alt="try propex"
                />
                <AnimatedGradientText className="text-sm font-openSans-semibold flex gap-2">
                  <div className="flex gap-2 items-center">
                    {t("ask_our_ai")}
                    <span className="max-md:hidden">{t("try_it_now")}</span>
                  </div>
                </AnimatedGradientText>
              </div>
            </button>
          </div>
        </div>

        {/* Chat Container */}
        <div className="flex-1 overflow-auto p-4 space-y-6 pb-12 max-md:max-h-screen">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex max-md:gap-2 gap-5 ${message.type === "user" ? "items-center ml-[60px] max-md:ml-[40px]" : "items-start mr-[60px] max-md:mr-[40px]"}`}
            >
              {message.type === "ai" && (
                <Image
                  src="/images/IconAvatarAI.png"
                  alt="Avatar AI"
                  width={40}
                  height={40}
                  className="pointer-events-none"
                />
              )}
              <div
                className={`${message.type === "user" ? "border border-[#E2E8F0] relative group" : ""} w-full bg-white rounded-[14px]`}
              >
                <div className="relative">
                  <div
                    className={`whitespace-pre-line rounded-[14px] max-md:!py-3 max-md:!px-4 px-5 ${message.type === "ai" ? "text-sm leading-6 box-shadow-detail-propex-ai py-6" : "py-4"}`}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
              {message.type === "user" && (
                <div className="p-3 rounded-full flex items-center justify-center text-white border border-[#E2E8F0] bg-white">
                  <div className="w-4 h-4">
                    <IconUser />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PropexAIChatDetail;
