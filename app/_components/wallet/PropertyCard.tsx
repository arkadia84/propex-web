"use client";

import Image from 'next/image';
import { motion } from 'framer-motion';
import { formatNumber } from '@/app/_helpers';

interface PropertyCardProps {
    property: {
        id: number;
        name: string;
        image: string;
        code: string;
        leasehold: string;
        location: string;
        value: number;
        tokensOwned: number;
    };
    index: number;
}

export default function PropertyCard({ property, index }: PropertyCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
        >
            <div className="p-2 flex flex-col md:flex-row md:gap-3">
                <div className="relative w-full max-w-36 max-md:max-w-full h-26 max-md:h-32">
                    <Image
                        src={property.image}
                        alt={property.name}
                        fill
                        className="object-cover rounded-xl"
                    />
                </div>
                <div className="flex-1 max-md:mt-2">
                    <div className="flex items-center">
                        <Image src="/images/logo-base.png" alt="overlay-token-logo" className="h-4 w-4 mr-2" width={100} height={100}/>
                        <h3 className="text-sm font-bold">{property.name}</h3>
                    </div>

                    <div className="flex flex-wrap text-[10px] text-secondary mt-1 gap-x-1">
                        <span>{property.code}</span>
                        <span>|</span>
                        <span>{property.leasehold}</span>
                        <span>|</span>
                        <span>{property.location}</span>
                    </div>

                    <div className="flex flex-row mt-3 gap-4 bg-background-200 py-2 px-3 rounded-lg w-fit">
                        <div className="pr-3 border-r border-r-border">
                            <p className="text-xs text-secondary">Value</p>
                            <p className="text-sm font-semibold">${formatNumber(property?.value)}</p>
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-secondary">You Own</p>
                            <p className="text-xs font-semibold">{formatNumber(property.tokensOwned)} Token</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
