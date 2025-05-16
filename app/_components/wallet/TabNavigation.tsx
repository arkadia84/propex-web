"use client";

import { cn } from "@/app/_libs/utils";


interface TabNavigationProps {
    activeTab: 'token' | 'nft' | 'transactions';
    setActiveTab: (tab: 'token' | 'nft' | 'transactions') => void;
}

export default function TabNavigation({ activeTab, setActiveTab }: TabNavigationProps) {
    return (
        <div className="border-b border-gray-200">
            <nav className="flex -mb-px space-x-8">
                <TabItem
                    label="Token"
                    isActive={activeTab === 'token'}
                    onClick={() => setActiveTab('token')}
                />
                <TabItem
                    label="NFT"
                    isActive={activeTab === 'nft'}
                    onClick={() => setActiveTab('nft')}
                />
                <TabItem
                    label="Transactions"
                    isActive={activeTab === 'transactions'}
                    onClick={() => setActiveTab('transactions')}
                />
            </nav>
        </div>
    );
}

interface TabItemProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

function TabItem({ label, isActive, onClick }: TabItemProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "py-3 px-1 border-b-2 text-sm transition-colors duration-200 cursor-pointer",
                isActive
                    ? "border-[#00272C] text-[#00272C] font-semibold"
                    : "border-transparent font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300"
            )}
        >
            {label}
        </button>
    );
}