"use client";

import { formatNumber } from "@/app/_helpers";
import { shortenAddress } from "@/app/_libs/utils";
import { DataUserInfo } from "@/app/_types/auth";
import { motion } from "framer-motion";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, CheckIcon, CopyIcon } from "../Icons";
import { Button } from "../ui/NewButton";

interface ProfileCardProps {
  user: DataUserInfo | { name: string; baseAddress: string };
  amount: number | undefined;
  onSendClick?: () => void;
  onReceiveClick?: () => void;
  isMultiSig?: boolean;
  image: string;
}

// Custom 3D Card Wrapper with smooth lerp animation
function ProfileCard3D({ children }: { children: React.ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number | null>(null);

  // Lerp function
  const lerp = (a: number, b: number, n: number) => a + (b - a) * n;

  const animate = () => {
    current.current.x = lerp(current.current.x, target.current.x, 0.15);
    current.current.y = lerp(current.current.y, target.current.y, 0.15);
    const card = cardRef.current;
    if (card) {
      card.style.transform = `perspective(1000px) rotateX(${current.current.y}deg) rotateY(${current.current.x}deg) scale(1.03)`;
    }
    animationFrame.current = requestAnimationFrame(animate);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Target rotation
    target.current.x = ((x - centerX) / centerX) * -10;
    target.current.y = ((y - centerY) / centerY) * 10;
    if (!animationFrame.current) {
      animationFrame.current = requestAnimationFrame(animate);
    }
  };

  const handleMouseLeave = () => {
    target.current.x = 0;
    target.current.y = 0;
    if (!animationFrame.current) {
      animationFrame.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className=""
      style={{ willChange: "transform" }}
    >
      <div className="transition-transform duration-300">{children}</div>
    </div>
  );
}

export default function ProfileCard({
  user,
  amount,
  onSendClick,
  onReceiveClick,
  isMultiSig = false,
  image,
}: ProfileCardProps) {
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (!user.baseAddress) return;

    navigator.clipboard.writeText(user.baseAddress).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full overflow-hidden rounded-2xl shadow-lg"
    >
      <div
        className="rounded-2xl bg-emerald-800 p-8"
        style={{
          backgroundImage:
            image !== "/images/bg-profile-card.png"
              ? `linear-gradient(269.96deg, #00272CCC, #00272CCC), url(${image})`
              : `url(${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <ProfileCard3D>
          <div className="relative z-10 rounded-2xl border border-white/30 bg-gradient-to-r from-white/50 to-white/0 p-8 shadow-[8px_10px_18px_0px_rgba(0,0,0,0.05)] backdrop-blur-lg">
            <div className="flex items-center">
              <Image
                width={126}
                height={32}
                src="/images/balirealtx-logo-inverted.png"
                alt="Propex Logo"
                className="h-7 w-auto"
              />
            </div>

            <h2 className="mt-15 text-2xl font-semibold text-white max-md:mt-6">{user.name}</h2>

            <div className="mt-6 flex items-end justify-between max-md:flex-col max-md:items-start max-md:gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium text-white">
                  {isMultiSig ? "Available" : "Balance"}
                </p>
                <p className="text-base font-semibold text-white">
                  {formatNumber(amount || 0)} {isMultiSig ? "Ownership Token" : "USDC"}
                </p>
              </div>
              <div className="flex flex-col gap-1 text-right max-md:text-left">
                <p className="text-xs font-medium text-white">Address</p>
                <button
                  onClick={copyAddress}
                  className="relative flex cursor-pointer items-center text-base font-medium text-white"
                >
                  {shortenAddress(user.baseAddress || "")}
                  {copied ? (
                    <CheckIcon className="ml-2 h-4 w-4 text-green-300 transition-opacity" />
                  ) : (
                    <CopyIcon className="ml-2 h-4 w-4 opacity-70" />
                  )}
                  {copied && (
                    <span className="absolute -top-6 right-0 rounded bg-emerald-900 px-2 py-0.5 text-xs text-white shadow-md">
                      Copied!
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </ProfileCard3D>
      </div>

      <div className="flex rounded-b-xl bg-white py-2">
        <Button
          variant="ghost"
          className="border-border text-primary flex-1 cursor-pointer rounded-none border-r py-6 text-base"
          onClick={onReceiveClick}
        >
          <ArrowLeftIcon className="color-primary mr-2 h-5 w-5 -rotate-45" />
          Deposit
        </Button>
        <Button
          variant="ghost"
          className="text-primary flex-1 cursor-pointer rounded-none py-6 text-base"
          onClick={onSendClick}
        >
          <ArrowLeftIcon className="color-primary mr-2 h-5 w-5 rotate-135" />
          Withdraw
        </Button>
      </div>
    </motion.div>
  );
}
