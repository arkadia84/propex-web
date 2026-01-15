"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { cn } from "../../_libs/utils";

export default function WhatsappWidget() {
  const [isHover, setIsHover] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "62881037958692";

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: 1,
        scale: 1,
        transition: { duration: 0.4, delay: 0.2 },
      }}
      whileHover={{ scale: 1.1 }}
      drag
      dragConstraints={{
        top: -80,
        left: -80,
        right: 0,
        bottom: 0,
      }}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={() => setIsDragging(false)}
      onClick={() => {
        if (!isDragging) {
          window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank");
        }
      }}
      className="pointer-events-auto fixed right-8 bottom-8 z-50 flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-gray-200 to-gray-100 p-px shadow-lg 2xl:right-16 2xl:bottom-16"
    >
      <div className="group relative z-10 flex h-full w-full items-center justify-center rounded-full bg-gradient-to-t from-white to-gray-50">
        <div
          className={cn(
            "absolute top-[-20px] left-0 z-10 h-[86px] w-[48px] translate-x-[-100%] rotate-12 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-100 transition-all duration-800",
            isHover && "translate-x-[200%]"
          )}
        />
        <Image
          src="/images/img-whatsapp.png"
          alt="Whatsapp"
          width={100}
          height={100}
          className="pointer-events-none size-9"
        />
      </div>
    </motion.button>
  );
}
