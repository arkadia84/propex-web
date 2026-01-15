"use client";
import { FC } from "react";
import IconFilters from "@/app/_assets/svg/IconFilters";

interface IFilterTabsProps {
  isMinimized: boolean;
  setIsModalOpen: (visible: boolean) => void;
}

const FilterTabs: FC<IFilterTabsProps> = ({ isMinimized, setIsModalOpen }) => {
  const locations = [
    { key: "all", value: "All" },
    { key: "indonesia", value: "Indonesia" },
    { key: "singapore", value: "Singapore" },
    { key: "thailand", value: "Thailand" }
  ];

  return (
    <div className="flex justify-between items-center w-full">
      <div className="flex gap-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-[10px] border border-[#D9DFDF] rounded-xl text-sm py-3 px-[15px] cursor-pointer text-black font-openSans-semibold bg-white"
        >
          <IconFilters />
          <span className="max-md:hidden">Filters</span>
        </button>
        <div className={`border border-[#D9DFDF] bg-[#F8F8F7] flex gap-3 p-1 rounded-full font-openSans-semibold ${isMinimized ? 'hidden' : ''} w-fit overflow-x-auto`}>
          {locations.map((location) => (
            <button
              key={location.key} 
              className={`px-4 py-2 ${location.key === 'all' ? 'border border-[#D9DFDF] bg-white text-[#00272C]' : 'border border-transparent text-[#6D6D6D] !px-2'} rounded-full hover:text-[#00272C] text-xs cursor-pointer max-w-[250px]`}
            >
              <p className={`line-clamp-1 ${location.value.length >= 10 ? "w-[80px]" : ""}`}>
                {location.value}
              </p>
            </button>
          ))}
        </div>
      </div>
      <p className={`text-[#222222] text-xs font-openSans-semibold ${isMinimized ? "mr-8" : "mr-4 max-sm:mr-0"} max-md:hidden`}>
        <span>{isMinimized ? "" : "Showing"}</span>{" "}
        130 Properties
      </p>
    </div>
  );
}

export default FilterTabs;
