"use client";

import Image from 'next/image';
import { Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface TransactionCardProps {
    transaction: {
        id: number;
        type: string;
        amount: number;
        currency: string;
        recipient?: string;
        sender?: string;
        timestamp: string;
    };
    index: number;
}

export default function TransactionCard({ transaction, index }: TransactionCardProps) {
    const isSend = transaction.type === 'send';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 p-4"
        >
            <div className="flex items-center justify-between">
                <div className="flex flex-row items-center">
                    <div className="relative w-8 h-8 rounded-full flex items-center justify-center">
                        <Image src="/images/logo-token-usdc.png" alt="token-logo" className="h-8 w-8" width={100} height={100} />
                        <Image src="/images/logo-base.png" alt="overlay-token-logo" className="absolute bottom-0 right-0 h-3 w-3" width={100} height={100} />
                    </div>
                    <div className="ml-3">
                        <h3 className="font-medium">{isSend ? 'Send' : 'Receive'}</h3>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-xl font-semibold text-[#222222]">
                        {transaction.amount} {transaction.currency}
                    </p>
                </div>
            </div>
            <div className="flex flex-row w-full justify-between bg-[#F7F9FB] py-2 px-3 rounded-lg mt-4">
                <p className="text-xs text-[#6D6D6D]">
                    {isSend
                        ? `Recipient: ${transaction.recipient}`
                        : `From: ${transaction.sender}`
                    }
                </p>
                <p className="text-xs flex items-center justify-end">
                    <Clock className="h-3 w-3 mr-1" />
                    {transaction.timestamp}
                </p>
            </div>
        </motion.div>
    );
}