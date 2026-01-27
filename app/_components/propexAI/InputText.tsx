// app/home/search-section.tsx
"use client";

import { useChat } from "@/app/_hooks/useChat";
import { cn } from "@/app/_libs/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SendIcon } from "../Icons";

export default function InputTextNoAnimation() {
  const placeholders = ["“Find me 3-bed homes in Canggu under $500K near the beach”"];

  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [value, setValue] = useState("");
  const [animating, setAnimating] = useState(false);
  const inputRef = useRef(null);
  const intervalRef = useRef<any>(null);

  // Animasi hanya untuk placeholder
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [placeholders.length]);

  const { isConnected, threadId, sendMessage, initializeSocket } = useChat();

  useEffect(() => {
    if (threadId && !isConnected) {
      initializeSocket();
    }
  }, [threadId]);

  // Handle submit
  const handleSubmit = async () => {
    if (!value) return;
    if (!threadId) {
      return;
    }

    if (!isConnected) {
      await initializeSocket();
      if (!isConnected) {
        return;
      }
    }

    sendMessage(value);
    setAnimating(true);
    setValue("");

    setTimeout(() => {
      setAnimating(false);
    }, 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="w-full">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            "w-full rounded-xl p-4 text-white/70",
            "focus:ring-2 focus:ring-emerald-400/50 focus:outline-none",
            "border border-border-100 text-black",
            animating && "text-transparent"
          )}
          onKeyDown={handleKeyDown}
        />

        {/* Placeholder Animation */}
        <AnimatePresence mode="wait">
          {!value && (
            <motion.p
              key={currentPlaceholder} // Penting untuk AnimatePresence
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#999999] max-md:top-1/2 max-md:-translate-y-[35%] max-md:text-xs"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <motion.button
          disabled={!threadId || !isConnected}
          transition={{ duration: 0.2 }}
          className={cn(
            "absolute top-1/2 right-2 -translate-y-1/2",
            "h-10 w-10 rounded-lg bg-primary",
            "flex items-center justify-center",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "cursor-pointer transition-all duration-300 ease-out"
          )}
          onClick={() => handleSubmit()}
        >
          <SendIcon className="text-white" />
        </motion.button>
      </div>
    </div>
  );
}