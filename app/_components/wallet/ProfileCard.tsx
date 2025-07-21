"use client";

import { Copy, ArrowDownLeft, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../Button';
import Image from 'next/image';
import { DataUserInfo } from '@/app/_types/auth';
import { shortenAddress } from '@/app/_libs/utils';
import React, { useRef, useEffect, useState } from 'react';
import { formatNumber } from '@/app/_helpers';

interface ProfileCardProps {
    user: DataUserInfo | { name: string, baseAddress: string };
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
            style={{ willChange: 'transform' }}
        >
            <div className="transition-transform duration-300">
                {children}
            </div>
        </div>
    );
}

export default function ProfileCard({ user, amount, onSendClick, onReceiveClick, isMultiSig = false, image }: ProfileCardProps) {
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
            <div className="bg-emerald-800 p-8 rounded-2xl"
                style={{
                    backgroundImage: image !== "/images/bg-profile-card.png" ? `linear-gradient(269.96deg, #00272CCC, #00272CCC), url(${image})` : `url(${image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}>
                <ProfileCard3D>
                    <div className="relative z-10 p-8 rounded-2xl bg-gradient-to-r from-white/50 to-white/0 backdrop-blur-lg border border-white/30 shadow-[8px_10px_18px_0px_rgba(0,0,0,0.05)]">
                        <div className="flex items-center">
                            <Image
                                width={126}
                                height={32}
                                src="/images/LogoPropexInverted.png"
                                alt="Propex Logo"
                                className="h-7 w-auto"
                            />
                        </div>

                        <h2 className="text-white text-2xl font-semibold mt-15 max-md:mt-6">{user.name}</h2>

                        <div className="flex justify-between items-end mt-6 max-md:flex-col max-md:items-start max-md:gap-3">
                            <div className="flex flex-col gap-1">
                                <p className="text-white text-xs font-medium">{isMultiSig ? "Available" : "Balance"}</p>
                                <p className="text-white text-base font-semibold">{formatNumber(amount || 0)} {isMultiSig ? "Ownership Token" : "Mock USDC"}</p>
                            </div>
                            <div className="flex flex-col text-right gap-1 max-md:text-left">
                                <p className="text-white text-xs font-medium">Address</p>
                                <button
                                    onClick={copyAddress}
                                    className="text-white text-base font-medium flex items-center cursor-pointer relative"
                                >
                                    {shortenAddress(user.baseAddress || "")}
                                    {copied ? (
                                        <Check className="ml-2 h-4 w-4 text-green-300 transition-opacity" />
                                    ) : (
                                        <Copy className="ml-2 h-4 w-4 opacity-70" />
                                    )}
                                    {copied && (
                                        <span className="absolute -top-6 right-0 text-xs bg-emerald-900 text-white px-2 py-0.5 rounded shadow-md">
                                            Copied!
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </ProfileCard3D>
            </div>

            <div className="bg-white rounded-b-xl flex py-2">
                <Button
                    variant="ghost"
                    className="flex-1 rounded-none py-6 border-r border-[#D9DFDF] text-[#00272C] text-base cursor-pointer"
                    onClick={onReceiveClick}
                >
                    <ArrowDownLeft className="mr-2 h-5 w-5 color-[#00272C]" />
                    Receive
                </Button>
                <Button
                    variant="ghost"
                    className="flex-1 rounded-none py-6 text-[#00272C] text-base cursor-pointer"
                    onClick={onSendClick}
                >
                    <ArrowUpRight className="mr-2 h-5 w-5" />
                    Send Token
                </Button>
            </div>
        </motion.div>
    );
}