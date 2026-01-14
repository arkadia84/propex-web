"use client";
import { LINK_FAQ } from "@/app/_config/appConfig";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { IoIosAdd, IoIosRemove } from "react-icons/io";
import { HiOutlineExternalLink } from "react-icons/hi";

export default function SectionFaq() {
  // Track open state using array instead of object
  const [openState, setOpenState] = useState([true, false, false, false]);
  const t = useTranslations("faq");
  // Toggle individual accordion item
  const toggleAccordion = (idx: number) => {
    setOpenState((prev) => {
      const newState = [...prev];
      newState[idx] = !newState[idx];
      return newState;
    });
  };

  const faqs = [
    {
      questionKey: "question_1",
      answerKey: "answer_1",
    },
    {
      questionKey: "question_2",
      answerKey: "answer_2",
    },
    {
      questionKey: "question_3",
      answerKey: "answer_3",
    },
    {
      questionKey: "question_4",
      answerKey: "answer_4",
    },
    {
      questionKey: "question_5",
      answerKey: "answer_5",
      isComplex: true, // Flag to indicate this needs special rendering
    },
  ];

  return (
    <div className="relative pt-12 pb-20 bg-white rounded-2xl">
      <Image
        src="/images/Ellipse.png"
        alt="Faq"
        width={544}
        height={1}
        className="absolute bottom-0 left-0 w-full object-cover -z-0 pointer-events-none"
      />
      <section className="max-w-[1088px] mx-auto flex flex-col z-10 relative">
        <h2 className="text-3xl text-center font-openSans-bold mb-12">
          {t("title")}
        </h2>
        <div className="w-full bg-white rounded-2xl shadow-[0_4px_24px_0px_rgba(0,0,0,0.06)] p-0">
          {faqs.map((faq, idx) => (
            <div key={idx}>
              <button
                className={`w-full flex justify-between items-center text-left px-8 py-5 focus:outline-none font-openSans-semibold text-[#222] text-sm cursor-pointer`}
                onClick={() => toggleAccordion(idx)}
                aria-expanded={!!openState[idx]}
                aria-controls={`faq-panel-${idx}`}
              >
                {t(faq.questionKey)}
                <span className="ml-4 flex-shrink-0 transition-transform duration-300">
                  {openState[idx] ? (
                    <IoIosRemove size={28} className="text-[#222]" />
                  ) : (
                    <IoIosAdd size={28} className="text-[#222]" />
                  )}
                </span>
              </button>

              {/* Using grid-based animation for smoother transitions */}
              <div
                id={`faq-panel-${idx}`}
                className={`grid transition-all duration-300 ease-in-out overflow-hidden ${
                  openState[idx] ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-8 pb-4">
                    {faq.isComplex ? (
                      <div className="text-[#6D6D6D] text-xs font-openSans">
                        {t(faq.answerKey)}
                        <br />
                        <br />
                        <ul className="list-decimal pl-4">
                          <li>
                            <b>{t("answer_5_1_title")}</b> - {t("answer_5_1")}
                          </li>
                          <li>
                            <b>{t("answer_5_2_title")}</b> - {t("answer_5_2")}
                          </li>
                          <li>
                            <b>{t("answer_5_3_title")}</b> - {t("answer_5_3")}
                          </li>
                          <li>
                            <b>{t("answer_5_4_title")}</b> - {t("answer_5_4")}
                          </li>
                        </ul>
                        <br />
                        {t("token_values_fluctuate")}
                      </div>
                    ) : (
                      <div className="text-[#6D6D6D] text-xs font-openSans">
                        {t(faq.answerKey)}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {idx !== faqs.length - 1 && (
                <div className="border-t border-[#E7E7E7] mx-8" />
              )}
            </div>
          ))}
          <motion.button
            className="mx-8 mb-8 mt-4 bg-[#00272C] text-white px-[35px] py-[10.5px] rounded-xl shadow-lg hover:bg-[#003740] transition-all font-openSans-semibold flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.open(LINK_FAQ, "_blank")}
          >
            {t("read_more")} <HiOutlineExternalLink size={16} />
          </motion.button>
        </div>
      </section>
    </div>
  );
}
