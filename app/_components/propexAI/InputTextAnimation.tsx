"use client";

import { useChat } from "@/app/_hooks/useChat";
import { cn } from "@/app/_libs/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SendIcon } from "../Icons";

export default function InputTextAnimation() {
  const placeholders = [
    "“Find me 3-bed homes in Canggu under $500K near the beach”",
    "“Find me the best deal for villa in Canggu”",
  ];

  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [value, setValue] = useState("");
  const [animating, setAnimating] = useState(false);
  const inputRef = useRef(null);
  const intervalRef = useRef<any>(null);
  const router = useRouter();

  const { isConnected, threadId, socket, sendMessage, initializeSocket } = useChat();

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

  // Handle submit
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!value || animating) return;
    if (!isConnected || !threadId) return;

    // Send message first
    sendMessage(value);
    setAnimating(true);

    // Clear input and set animation
    setValue("");

    // Navigate to thread page (ensure it's a client component!)
    router.push(`/propex-ai/${threadId}`);

    // Reset animating after timeout
    setTimeout(() => {
      setAnimating(false);
    }, 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  useEffect(() => {
    if (!isConnected && socket) {
      initializeSocket();
    }
  }, [socket]);

  return (
    <div className="mx-auto mb-16 w-full max-w-xl">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            "w-full rounded-xl p-4 text-white/70",
            "focus:ring-2 focus:ring-emerald-400/50 focus:outline-none",
            "border border-border-100 text-black transition-all duration-300 ease-out",
            animating && "text-transparent"
          )}
          onKeyDown={handleKeyDown}
        />

        {/* Placeholder Animation */}
        <AnimatePresence mode="wait">
          {!value && (
            <motion.p
              key={currentPlaceholder} // Penting untuk AnimatePresence
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: 0.5,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#999999] max-md:top-1/2 max-md:-translate-y-[35%] max-md:text-xs"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <button
          disabled={!value || animating}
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
        </button>
      </div>
    </div>
  );
}