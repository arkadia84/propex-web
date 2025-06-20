"use client";

import { cn } from "@/app/_libs/utils";

interface Tab {
    key: string;
    label: string;
}

interface TabNavigationProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    tabs: Tab[];
}

export default function TabNavigation({ activeTab, setActiveTab, tabs }: TabNavigationProps) {
    return (
        <div className="border-b border-gray-200">
            <nav className="flex -mb-px space-x-8">
                {tabs.map((tab) => (
                    <TabItem
                        key={tab.key}
                        label={tab.label}
                        isActive={activeTab === tab.key}
                        onClick={() => setActiveTab(tab.key)}
                    />
                ))}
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