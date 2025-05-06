"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/app/_libs/utils";
import { FiSend } from "react-icons/fi";
import { usePathname, useRouter } from "next/navigation";
import { useChat } from "@/app/_hooks/useChat";

export default function InputTextAnimation() {
  const placeholders = [
    "“Find me 3-bed homes in Canggu under $500K near the beach”",
    "“Find me the best deal for villa in Canggu”",
  ];

  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [value, setValue] = useState("");
  const [animating, setAnimating] = useState(false);
  const inputRef = useRef(null);
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  const intervalRef = useRef<any>(null);
  const router = useRouter();

  const pathname = usePathname();

  const {
    initializeSocket,
    disconnectSocket,
    isConnected,
    threadId,
    sendMessage,
  } = useChat();

  useEffect(() => {
    if (pathname !== "/propex-ai") return;

    initializeSocket();

    return () => {
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
  const handleSubmit = () => {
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
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-16">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            "w-full text-white/70 p-4 rounded-xl",
            "focus:outline-none focus:ring-2 focus:ring-emerald-400/50",
            "transition-all duration-300 ease-out border border-[#D9E1EC] text-black",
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
                ease: [0.4, 0, 0.2, 1]
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999999] max-md:text-xs max-md:top-1/2 max-md:-translate-y-[35%] pointer-events-none"
            >
              {placeholders[currentPlaceholder]}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <button
          disabled={!value || animating}
          className={cn(
            "absolute right-2 top-1/2 -translate-y-1/2",
            "h-10 w-10 rounded-lg bg-[#00272C]",
            "flex items-center justify-center",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "transition-all duration-300 ease-out cursor-pointer"
          )}
          onClick={() => handleSubmit()}
        >
          <FiSend color="white" />
        </button>
      </div>
    </div>
  );
}
