"use client";
import { LINK_FAQ } from "@/app/_config/appConfig";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { IoIosAdd, IoIosRemove } from "react-icons/io";
import { HiOutlineExternalLink } from "react-icons/hi";

export default function SectionFaq() {
  // Track open state using array instead of object
  const [openState, setOpenState] = useState([true, false, false, false]);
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
      question: "What is Propex?",
      answer: "Propex is a real estate tokenization platform that allows property owners to digitize and fractionalize real estate assets using blockchain technology. Buyers can purchase property by acquiring full or partial ownership of a company (LLC), which owns property rights, this is making real estate ownership more accessible, liquid, and efficient.",
    },
    {
      question: "What is real estate tokenization?",
      answer: "Tokenization is the process of converting ownership rights of a real-world asset, such as real estate, into digital tokens on a blockchain. These tokens represent ownership in the asset, allowing for fractional ownership and seamless transfers.",
    },
    {
      question: "What is fractional ownership?",
      answer: "Fractional ownership allows multiple investors to collectively own a portion of a property. Instead of buying an entire property, investors can purchase digital tokens representing a share of the asset.",
    },
    {
      question: "What do I own when I invest in Propex?",
      answer: "When you invest through the Propex platform, you acquire digital tokens that represent ownership in a legal entity (such as an LLC) that holds the real estate asset. This structure ensures compliance and provides investors with rights to rental income and potential appreciation.",
    },
    {
      question: "Why does Propex use LLCs in Wyoming?",
      answer: "Wyoming LLCs offer strong legal protections, favorable business regulations, and clear blockchain-friendly laws. This structure ensures a secure and transparent framework for real estate tokenization and investor rights. More over, Wyoming has established a special regulatory framework allowing DAOs to register as LLCs. A DAO LLC can be member-managed (like a traditional LLC) or governed by smart contracts (like a classical DAO). This structure limits members' personal liability for the LLC's debts. For each tokenized real estate property:",
      isComplex: true,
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
          Frequently Asked Questions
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
                {faq.question}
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
                        {faq.answer}
                        <br />
                        <br />
                        <ul className="list-decimal pl-4">
                          <li>
                            <b>Formation</b> - A new LLC (or series LLC) is registered in Wyoming, benefiting from a streamlined process with minimal paperwork. Governance is defined by a smart contract, articles of organization, and an operating agreement. Ownership is represented by digital tokens.
                          </li>
                          <li>
                            <b>Capital Distribution</b> - The LLC is represented by a NFT (ERC721) that can be sold or fractionalized by its owner. Issued tokens, typically named after the property, can be purchased by the LLC members which grant them with voting rights and ownership representation. Once they acquired tokens, token holders must ensure active governance in the companies they invest and comply with the jurisdictional regulations.
                          </li>
                          <li>
                            <b>Property Acquisition</b> - The LLC purchases the property, making token holders fractional owners.
                          </li>
                          <li>
                            <b>Governance & Earnings</b> - If the LLC asset generate revenue, members must actively vote in order to receive pro-rata income and capital gains after deductions for operational costs.
                          </li>
                        </ul>
                        <br />
                        Token values fluctuate over time based on market dynamics and property performance.
                      </div>
                    ) : (
                      <div className="text-[#6D6D6D] text-xs font-openSans">
                        {faq.answer}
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
            Read More <HiOutlineExternalLink size={16} />
          </motion.button>
        </div>
      </section>
    </div>
  );
}
