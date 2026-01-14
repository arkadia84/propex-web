"use client";
import { FC, useEffect, useState } from "react";
import IconFilters from "../../_assets/svg/IconFilters";
import { PropertyParams } from "../../_types/property";
import { motion, AnimatePresence } from "framer-motion";
import { THAILAND_CITIES_MAP } from "../../_constants/countries";

interface IFilterTabsProps {
  isMinimized: boolean;
  setIsModalOpen: (visible: boolean) => void;
  onFilterChange: (params: PropertyParams) => void;
  currentParams: PropertyParams;
  countProperties?: number;
}

const FilterTabs: FC<IFilterTabsProps> = ({
  isMinimized,
  setIsModalOpen,
  onFilterChange,
  currentParams,
  countProperties,
}) => {
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [isLoading] = useState(false);

  // Get cities from THAILAND_CITIES_MAP
  const cities = Object.values(THAILAND_CITIES_MAP);

  useEffect(() => {
    const currentFilterKeys = currentParams.filterKeys.split(",");
    const currentFilterValues = currentParams.filterValues.split(",");
    const cityIndex = currentFilterKeys.indexOf("cityId");

    if (cityIndex !== -1) {
      const cityId = parseInt(currentFilterValues[cityIndex]);
      const city = cities.find((c) => c.cityId === cityId);
      setSelectedLocation(city?.label ?? "All");
    } else {
      setSelectedLocation("All");
    }
  }, [currentParams, cities]);

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    // Update filter params based on location
    const newParams = { ...currentParams };

    if (location === "All") {
      // Reset city filter
      const filterKeysArray = newParams.filterKeys.split(",");
      const filterValuesArray = newParams.filterValues.split(",");
      const filterOperatorsArray = newParams.filterOperators.split(",");

      const newFilterKeys: string[] = [];
      const newFilterValues: string[] = [];
      const newFilterOperators: string[] = [];

      for (let i = 0; i < filterKeysArray.length; i++) {
        if (filterKeysArray[i] !== "cityId") {
          newFilterKeys.push(filterKeysArray[i]);
          newFilterValues.push(filterValuesArray[i]);
          newFilterOperators.push(filterOperatorsArray[i]);
        }
      }

      newParams.filterKeys = newFilterKeys.join(",");
      newParams.filterValues = newFilterValues.join(",");
      newParams.filterOperators = newFilterOperators.join(",");
    } else {
      // Find city by label
      const city = cities.find((c) => c.label === location);
      if (city) {
        const cityId = city.cityId.toString();
        const existingFilterKeys = newParams.filterKeys.split(",");
        const cityIndex = existingFilterKeys.indexOf("cityId");

        if (cityIndex !== -1) {
          // Update existing city filter
          const filterValues = newParams.filterValues.split(",");
          filterValues[cityIndex] = cityId;
          newParams.filterValues = filterValues.join(",");
        } else {
          // Add new city filter
          newParams.filterValues = newParams.filterValues
            ? `${newParams.filterValues},${cityId}`
            : cityId;
          newParams.filterOperators = newParams.filterOperators
            ? `${newParams.filterOperators},=`
            : "=";
          newParams.filterKeys = newParams.filterKeys
            ? `${newParams.filterKeys},cityId`
            : "cityId";
        }
      }
    }

    onFilterChange(newParams);
  };

  // Get available locations from cities data
  const locations = ["All", ...cities.map((city) => city.label)];

  const containerVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 24,
      },
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <div className="flex w-full items-center justify-between">
      <div className="flex gap-4">
        <motion.button
          whileHover={{
            scale: 1.02,
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
            backgroundColor: "#f8f8f8",
          }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          onClick={() => setIsModalOpen(true)}
          className="font-openSans flex cursor-pointer items-center gap-[10px] rounded-xl border border-border bg-white px-[15px] py-3 text-sm font-semibold text-black hover:bg-background-200"
        >
          <motion.div
            whileHover={{ rotate: 15 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <IconFilters />
          </motion.div>
          <span className="max-md:hidden">Filters</span>
        </motion.button>
        <motion.div
          className={`font-openSans flex gap-3 rounded-full border border-accent bg-background-200 p-1 font-semibold ${isMinimized ? "hidden" : ""} scrollbar-hide max-w-[306px] overflow-x-auto max-md:max-w-[280px]`}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{
            msOverflowStyle: "none",
            scrollbarWidth: "none",
          }}
        >
          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 py-2">
              Loading...
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {locations.map((location) => (
                <motion.button
                  key={location}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleLocationChange(location)}
                  className={`px-4 py-2 ${location === selectedLocation ? "border border-border bg-white text-foreground" : "border border-transparent !px-2 text-secondary"} max-w-[250px] cursor-pointer rounded-full text-xs`}
                >
                  <motion.p
                    className="whitespace-nowrap"
                    whileHover={{ scale: 1.02 }}
                  >
                    {location}
                  </motion.p>
                </motion.button>
              ))}
            </AnimatePresence>
          )}
        </motion.div>
      </div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        whileHover={{ scale: 1.02, color: "#00272C" }}
        className={`font-openSans text-xs font-semibold text-foreground ${isMinimized ? "mr-8" : "mr-4 max-sm:mr-0"} cursor-default max-md:hidden`}
      >
        <span>{isMinimized ? "" : "Showing"}</span> {countProperties || 0} Properties
      </motion.p>
    </div>
  );
};

export default FilterTabs;
