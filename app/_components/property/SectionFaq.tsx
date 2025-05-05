"use client";
import React, { useState } from "react";
import { IoIosAdd, IoIosRemove } from "react-icons/io";

const faqs = [
  {
    question: "Venenatis sagittis ac pellentesque dui sapien eu elementum?",
    answer:
      "Vitae congue eu consequat eu ac felis placerat vestibulum lectus mauris ultrices. Cursus sit amet dictum sit amet justo donec enim diam porttitor lacus luctus accumsan tortor posuere.",
  },
  {
    question: "Venenatis sagittis ac pellentesque dui sapien eu elementum?",
    answer: "",
  },
  {
    question: "Venenatis sagittis ac pellentesque dui sapien eu elementum?",
    answer: "",
  },
  {
    question: "Venenatis sagittis ac pellentesque dui sapien eu elementum?",
    answer: "",
  },
];

export default function SectionFaq() {
  // Track open state using array instead of object
  const [openState, setOpenState] = useState([true, false, false, false]);

  // Toggle individual accordion item
  const toggleAccordion = (idx: number) => {
    setOpenState(prev => {
      const newState = [...prev];
      newState[idx] = !newState[idx];
      return newState;
    });
  };
  
  return (
    <section className="w-full flex flex-col">
      <h2 className="text-lg font-semibold mb-6">Frequently Asked Questions</h2>
      <div className="w-full bg-white rounded-2xl shadow-[0_4px_24px_0px_rgba(0,0,0,0.06)] p-0">
        {faqs.map((faq, idx) => (
          <div key={idx}>
            <button
              className={`w-full flex justify-between items-center text-left px-8 py-5 focus:outline-none font-openSans font-semibold text-[#222] text-sm cursor-pointer`}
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
                openState[idx] ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-8 pb-4">
                  {faq.answer && (
                    <p className="text-[#6D6D6D] text-xs font-openSans">
                      {faq.answer}
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            {idx !== faqs.length - 1 && (
              <div className="border-t border-[#E7E7E7] mx-8" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
