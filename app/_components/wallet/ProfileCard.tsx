"use client";

import { Copy, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../Button';
import Image from 'next/image';
import { DataUserInfo } from '@/app/_types/auth';
import { shortenAddress } from '@/app/_libs/utils';

interface ProfileCardProps {
    user: DataUserInfo;
    amount: number | undefined;
}

export default function ProfileCard({ user, amount }: ProfileCardProps) {

    const copyAddress = () => {
        navigator.clipboard.writeText(user.baseAddress || "");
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
                    backgroundImage: "url('/images/bg-profile-card.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}>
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

                    <h2 className="text-white text-2xl font-semibold mt-15">{user.name}</h2>

                    <div className="flex justify-between items-end mt-6">
                        <div className="flex flex-col gap-1">
                            <p className="text-white text-xs font-medium">Balance</p>
                            <p className="text-white text-base font-semibold">{amount || 0} USDC</p>
                        </div>
                        <div className="flex flex-col text-right gap-1">
                            <p className="text-white text-xs font-medium">Address</p>
                            <button
                                onClick={copyAddress}
                                className="text-white text-base font-medium flex items-center cursor-pointer"
                            >
                                {shortenAddress(user.baseAddress || "")}
                                <Copy className="ml-2 h-4 w-4 opacity-70" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-b-xl flex py-2">
                <Button
                    variant="ghost"
                    className="flex-1 rounded-none py-6 border-r border-[#D9DFDF] text-[#00272C] text-base"
                >
                    <ArrowDownLeft className="mr-2 h-5 w-5 color-[#00272C]" />
                    Receive
                </Button>
                <Button
                    variant="ghost"
                    className="flex-1 rounded-none py-6 text-[#00272C] text-base"
                >
                    <ArrowUpRight className="mr-2 h-5 w-5" />
                    Send Token
                </Button>
            </div>
        </motion.div>
    );
}