"use client";
import { FC, useState } from "react";
import IconFilters from "../../_assets/svg/IconFilters";
import { PropertyParams } from "../../_types/property";

interface IFilterTabsProps {
  isMinimized: boolean;
  setIsModalOpen: (visible: boolean) => void;
  onFilterChange: (params: PropertyParams) => void;
  currentParams: PropertyParams;
}

const FilterTabs: FC<IFilterTabsProps> = ({ isMinimized, setIsModalOpen, onFilterChange, currentParams }) => {
  const [selectedLocation, setSelectedLocation] = useState('All');
  const locations = ['All', 'Indonesia', 'Singapore', 'Thailand'];

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    // Update filter params based on location
    const newParams = { ...currentParams };
    
    if (location === 'All') {
      // Reset country filter
      newParams.filterValues = newParams.filterValues.split(',')?.filter(v => !v?.startsWith('102'))?.join(',');
      newParams.filterOperators = newParams.filterOperators.split(',')?.filter((_, i) => !newParams.filterValues?.split(',')[i]?.startsWith('102'))?.join(',');
      newParams.filterKeys = newParams.filterKeys.split(',')?.filter((_, i) => !newParams.filterValues?.split(',')[i]?.startsWith('102'))?.join(',');
    } else {
      // Add country filter (assuming 102 is Indonesia's ID)
      const countryId = location === 'Indonesia' ? '102' : '';
      if (countryId) {
        newParams.filterValues = newParams.filterValues ? `${newParams.filterValues},${countryId}` : countryId;
        newParams.filterOperators = newParams.filterOperators ? `${newParams.filterOperators},=` : '=';
        newParams.filterKeys = newParams.filterKeys ? `${newParams.filterKeys},countryId` : 'countryId';
      }
    }
    
    onFilterChange(newParams);
  };

  return (
    <div className="flex justify-between items-center w-full">
      <div className="flex gap-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-[10px] border border-[#D9DFDF] rounded-xl text-sm py-3 px-[15px] cursor-pointer text-black font-openSans font-semibold bg-white"
        >
          <IconFilters />
          Filters
        </button>
        <div className={`border border-[#D9DFDF] bg-[#F8F8F7] flex gap-3 p-1 rounded-full max-lg:hidden font-openSans font-semibold ${isMinimized ? 'hidden' : ''}`}>
          {locations.map((location) => (
            <button
              onClick={() => handleLocationChange(location)}
              key={location} 
              className={`px-4 py-2 ${location === selectedLocation ? 'border border-[#D9DFDF] bg-white text-[#00272C]' : 'border border-transparent text-[#6D6D6D] !px-2'} rounded-full hover:text-[#00272C] text-xs cursor-pointer`}
            >
              {location}
            </button>
          ))}
        </div>
      </div>
      <p className={`text-[#222222] text-xs font-openSans font-semibold ${isMinimized ? "mr-8" : "mr-4 max-sm:mr-0"}`}>
        <span>{isMinimized ? "" : "Showing"}</span>{" "}
        130 Properties
      </p>
    </div>
  );
}

export default FilterTabs
