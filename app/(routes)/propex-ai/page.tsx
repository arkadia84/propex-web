"use client";

import IconThreeStars from "@/app/_assets/svg/IconThreeStars";
import InputTextAnimation from "@/app/_components/propexAI/InputTextAnimation";
import { SparklesText } from "@/app/_components/ui/SparklesText";
import { useChat } from "@/app/_hooks/useChat";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

const features = [
  {
    title: "Clarity You Can Trust",
    desc: "No more endless scrolling — see only the properties that matter, presented with clear details and honest insights.",
    icon: (
      <svg width="24" height="24" fill="none" className="mx-auto mb-2" stroke="#00272C" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l2 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Tailored Just for You",
    desc: "Whether you're buying your first home or expanding your portfolio, our AI adapts to your goals, lifestyle, and evolving preferences.",
    icon: (
      <svg width="24" height="24" fill="none" className="mx-auto mb-2" stroke="#00272C" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Smarter, Less Hassle",
    desc: "Accelerate your property hunt with intelligent tools that simplify your journey — from discovery to decision, faster than ever.",
    icon: (
      <svg width="24" height="24" fill="none" className="mx-auto mb-2" stroke="#00272C" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12h8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function PropexAIPage() {
  const { state } = useGlobalContext();
  const router = useRouter();

  useEffect(() => {
    if (state?.token === null) {
      router.replace("/login");
    }
  }, [state?.token]);

  const {
    initializeSocket,
  } = useChat();

  useEffect(() => {
    if (state?.token) initializeSocket();
  }, [state?.token]);

  return (
    <div style={{ height: `calc(100vh - 72px)` }} className="bg-white flex flex-col items-center justify-start py-16 px-4">
      {/* Logo & Title */}
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2 mb-2">
          {/* Ganti dengan logo SVG Anda jika ada */}
          <h1 className="flex text-4xl items-center gap-2 md:text-5xl font-bold font-openSans text-[#222] max-md:flex-col">
            Welcome to <div className="w-[54px] h-[54px] max-md:hidden"><IconThreeStars /></div><SparklesText className="inline-block align-middle">Propex AI</SparklesText>
          </h1>
        </div>
        <p className="text-lg text-[#222] mt-2 mb-8 text-center">
          Empowering You to Make Confident Property Decisions
        </p>
      </div>

      {/* Search Bar */}
      <form className="w-full max-w-xl mx-auto mb-12">
        <InputTextAnimation />
      </form>

      {/* Features */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <div
            key={i}
            className="bg-[#F7F9FB] rounded-xl p-6 text-center shadow-sm border border-[#E7E7E7]"
          >
            {f.icon}
            <h3 className="font-semibold text-lg mb-2 text-[#222]">{f.title}</h3>
            <p className="text-[#6D6D6D] text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
