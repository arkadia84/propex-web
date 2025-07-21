"use client";

import Image from 'next/image';
import { motion } from 'motion/react';
import { IWallet } from '@/app/_types/wallet';
import { useMemo } from 'react';
import { IMultiSigWallet } from '@/app/_types/property';
import { formatNumber } from '@/app/_helpers';
import { usePathname } from 'next/navigation';

interface TokenCardProps {
    token: IWallet | IMultiSigWallet;
    index: number;
}

export default function TokenCard({ token, index }: TokenCardProps) {

    const pathname = usePathname();

    const tokenImage = useMemo(() => {
        if (token.symbol === "USDC") {
            return "/images/logo-token-usdc.png";
        }
        if (token.symbol === "USDT") {
            return "https://assets.coingecko.com/coins/images/325/standard/Tether.png?1696501661";
        }
        return "/images/logo-token-eth.png";
    }, [token.symbol]);
    
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
        >
            <div className="py-4 px-3 flex items-center justify-between">
                <div className="flex items-center">
                    <div className="relative w-10 h-10 rounded-full flex items-center justify-center">
                        <Image src={tokenImage} alt="token-logo" className="h-10 w-10" width={100} height={100} />
                        {token.network === "base" && (
                            <Image src="/images/logo-base.png" alt="overlay-token-logo" className="absolute bottom-0 right-0 h-3 w-3" width={100} height={100} />
                        )}
                    </div>
                    <div className="ml-4">
                        <h3 className="font-semibold text-[#222222]">{token.symbol === "USDT" && pathname === "/wallet" ? "Mock USDT" : token.symbol}</h3>
                        <p className="text-xs text-[#6D6D6D]">{formatNumber(Number(token.balance))} {token.symbol}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xl font-semibold text-[#222222]">${formatNumber(Number(token.balance))}</p>
                </div>
            </div>
        </motion.div>
    );
}