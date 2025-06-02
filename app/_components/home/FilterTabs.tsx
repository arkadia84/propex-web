"use client";
import { FC, useEffect, useState } from "react";
import IconFilters from "../../_assets/svg/IconFilters";
import { PropertyParams } from "../../_types/property";
import { getListCountries } from "../../_services/locations";
import { DataCountry } from "../../_types/locations";

interface IFilterTabsProps {
  isMinimized: boolean;
  setIsModalOpen: (visible: boolean) => void;
  onFilterChange: (params: PropertyParams) => void;
  currentParams: PropertyParams;
  countProperties?: number;
}

const FilterTabs: FC<IFilterTabsProps> = ({ isMinimized, setIsModalOpen, onFilterChange, currentParams, countProperties }) => {
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [countries, setCountries] = useState<DataCountry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCountries = async () => {
      setIsLoading(true);
      try {
        const response = await getListCountries();
        const filteredCountries = response?.data?.filter(country => country.name.toLocaleLowerCase() === "indonesia" || country.name.toLocaleLowerCase() === "malaysia" || country.name.toLocaleLowerCase() === "thailand")
        setCountries(Array.isArray(filteredCountries) ? filteredCountries : []);
      } catch (error) {
        console.error('Error fetching countries:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCountries();
  }, []);

  useEffect(() => {
    const currentFilterKeys = currentParams.filterKeys.split(',');
    const currentFilterValues = currentParams.filterValues.split(',');
    const countryIndex = currentFilterKeys.indexOf('countryId');

    if (countryIndex !== -1) {
      const countryId = parseInt(currentFilterValues[countryIndex]);
      setSelectedLocation(countries.find(p => p.id === countryId)?.name ?? "All")
    } else {
      setSelectedLocation("All")
    }

  }, [currentParams])

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    // Update filter params based on location
    const newParams = { ...currentParams };

    if (location === 'All') {
      // Reset country filter
      const filterKeysArray = newParams.filterKeys.split(',');
      const filterValuesArray = newParams.filterValues.split(',');
      const filterOperatorsArray = newParams.filterOperators.split(',');

      const newFilterKeys: string[] = [];
      const newFilterValues: string[] = [];
      const newFilterOperators: string[] = [];

      for (let i = 0; i < filterKeysArray.length; i++) {
        if (filterKeysArray[i] !== 'countryId') {
          newFilterKeys.push(filterKeysArray[i]);
          newFilterValues.push(filterValuesArray[i]);
          newFilterOperators.push(filterOperatorsArray[i]);
        }
      }

      newParams.filterKeys = newFilterKeys.join(',');
      newParams.filterValues = newFilterValues.join(',');
      newParams.filterOperators = newFilterOperators.join(',');
    } else {
      // Find country by name
      const country = countries.find(c => c.name === location);
      if (country) {
        const countryId = country.id.toString();
        const existingFilterKeys = newParams.filterKeys.split(',');
        const countryIndex = existingFilterKeys.indexOf('countryId');

        if (countryIndex !== -1) {
          // Update existing country filter
          const filterValues = newParams.filterValues.split(',');
          filterValues[countryIndex] = countryId;
          newParams.filterValues = filterValues.join(',');
        } else {
          // Add new country filter
          newParams.filterValues = newParams.filterValues ? `${newParams.filterValues},${countryId}` : countryId;
          newParams.filterOperators = newParams.filterOperators ? `${newParams.filterOperators},=` : '=';
          newParams.filterKeys = newParams.filterKeys ? `${newParams.filterKeys},countryId` : 'countryId';
        }
      }
    }

    onFilterChange(newParams);
  };

  // Get available locations from countries data
  const locations = ['All', ...countries.map(country => country.name)];

  return (
    <div className="flex justify-between items-center w-full">
      <div className="flex gap-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-[10px] border border-[#D9DFDF] rounded-xl text-sm py-3 px-[15px] cursor-pointer text-black font-openSans font-semibold bg-white hover:bg-[#F7F9FB]"
        >
          <IconFilters />
          <span className="max-md:hidden">Filters</span>
        </button>
        <div className={`border border-[#D9DFDF] bg-[#F8F8F7] flex gap-3 p-1 rounded-full font-openSans font-semibold ${isMinimized ? 'hidden' : ''} max-w-[306px] max-md:max-w-[280px] overflow-x-auto`}>
          {isLoading ? (
            <div className="px-4 py-2">Loading...</div>
          ) : (
            locations.map((location) => (
              <button
                onClick={() => handleLocationChange(location)}
                key={location}
                className={`px-4 py-2 ${location === selectedLocation ? 'border border-[#D9DFDF] bg-white text-[#00272C]' : 'border border-transparent text-[#6D6D6D] !px-2'} rounded-full hover:text-[#00272C] text-xs cursor-pointer max-w-[250px]`}
              >
                <p className={`line-clamp-1 ${location.length >= 10 ? "w-[80px]" : ""}`}>
                  {location}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
      <p className={`text-[#222222] text-xs font-openSans font-semibold ${isMinimized ? "mr-8" : "mr-4 max-sm:mr-0"} max-md:hidden`}>
        <span>{isMinimized ? "" : "Showing"}</span>{" "}
        {countProperties || 0} Properties
      </p>
    </div>
  );
}

export default FilterTabs
