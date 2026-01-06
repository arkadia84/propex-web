"use client";

import IconThreeStars from "@/app/_assets/svg/IconThreeStars";
import InputTextAnimation from "@/app/_components/propexAI/InputTextAnimation";
import { SparklesText } from "@/app/_components/ui/SparklesText";
import { useChat } from "@/app/_hooks/useChat";
import { useUser } from "@/app/_providers/UserProvider";
import { useSession } from "next-auth/react";
import React, { useEffect } from "react";

const features = [
  {
    title: "Clarity You Can Trust",
    desc: "No more endless scrolling — see only the properties that matter, presented with clear details and honest insights.",
    icon: (
      <svg
        width="24"
        height="24"
        fill="none"
        className="mx-auto mb-2"
        stroke="#00272C"
        strokeWidth={2}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l2 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Tailored Just for You",
    desc: "Whether you're buying your first home or expanding your portfolio, our AI adapts to your goals, lifestyle, and evolving preferences.",
    icon: (
      <svg
        width="24"
        height="24"
        fill="none"
        className="mx-auto mb-2"
        stroke="#00272C"
        strokeWidth={2}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Smarter, Less Hassle",
    desc: "Accelerate your property hunt with intelligent tools that simplify your journey — from discovery to decision, faster than ever.",
    icon: (
      <svg
        width="24"
        height="24"
        fill="none"
        className="mx-auto mb-2"
        stroke="#00272C"
        strokeWidth={2}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12h8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function PropexAIPage() {
  const { data: session } = useSession();
  const { setTmpPath } = useUser();
  const { initializeSocket } = useChat();

  useEffect(() => {
    if (session?.accessToken) initializeSocket();
  }, [session?.accessToken]);

  useEffect(() => {
    setTmpPath("/propex-ai");
  }, []);

  return (
    <div
      style={{ height: `calc(100vh - 72px)` }}
      className="flex flex-col items-center justify-start bg-white px-4 py-16"
    >
      {/* Logo & Title */}
      <div className="flex flex-col items-center">
        <div className="mb-2 flex items-center gap-2">
          {/* Ganti dengan logo SVG Anda jika ada */}
          <h1 className="font-openSans flex items-center gap-2 text-4xl font-bold text-foreground max-md:flex-col md:text-5xl">
            Welcome to{" "}
            <div className="h-[54px] w-[54px] max-md:hidden">
              <IconThreeStars />
            </div>
            <SparklesText className="inline-block align-middle">Propex AI</SparklesText>
          </h1>
        </div>
        <p className="mt-2 mb-8 text-center text-lg text-foreground">
          Empowering You to Make Confident Property Decisions
        </p>
      </div>

      {/* Search Bar */}
      <div className="mx-auto mb-12 w-full max-w-xl">
        <InputTextAnimation />
      </div>

      {/* Features */}
      <div className="grid w-full max-w-4xl grid-cols-1 gap-4 md:grid-cols-3">
        {features.map((f, i) => (
          <div
            key={i}
            className="rounded-xl border border-border-200 bg-background-200 p-6 text-center shadow-sm"
          >
            {f.icon}
            <h3 className="mb-2 text-lg font-semibold text-foreground">{f.title}</h3>
            <p className="text-sm text-secondary">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
