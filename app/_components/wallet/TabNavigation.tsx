"use client";

import { cn } from "@/app/_libs/utils";

interface Tab {
  key: string;
  label: string;
}

interface TabNavigationProps<T extends string> {
  activeTab: T;
  setActiveTab: (tab: T) => void;
  tabs: Tab[];
}

export default function TabNavigation<T extends string>({
  activeTab,
  setActiveTab,
  tabs,
}: TabNavigationProps<T>) {
  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8">
        {tabs.map((tab) => (
          <TabItem
            key={tab.key}
            label={tab.label}
            isActive={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key as T)}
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
        "cursor-pointer border-b-2 px-1 py-3 text-sm transition-colors duration-200",
        isActive
          ? "border-foreground text-foreground font-semibold"
          : "border-transparent font-medium text-secondary hover:border-gray-300 hover:text-gray-700"
      )}
    >
      {label}
    </button>
  );
}
