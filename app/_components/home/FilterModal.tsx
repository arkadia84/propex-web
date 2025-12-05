"use client";
import React, { useState, FC, useEffect } from "react";
import Modal from "../Modal";
import { PropertyParams } from "../../_types/property";
import RangeSlider from "../RangeSlider";
import { getListCountries } from "../../_services/locations";
import SearchableSelect from "../SearchableSelect";
import { DataCountry } from "../../_types/locations";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterChange: (params: PropertyParams) => void;
  currentParams: PropertyParams;
}

type PropertyType = "villa" | "apartment" | "hotel" | "land";

interface LocationState {
  country: DataCountry | null;
}

const FilterModal: FC<FilterModalProps> = ({ isOpen, onClose, onFilterChange, currentParams }) => {
  const [priceOption, setPriceOption] = useState<string>("");
  const [investorOption, setInvestorOption] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([20000, 900000]);
  const [investorRange, setInvestorRange] = useState<[number, number]>([50, 500]);
  const [landArea, setLandArea] = useState<{ min?: string; max?: string }>({
    min: undefined,
    max: undefined,
  });
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [propertyStatusOption, setPropertyStatusOption] = useState<string>("all");

  // Location states
  const [location, setLocation] = useState<LocationState>({
    country: null,
  });
  const [locationOptions, setLocationOptions] = useState<{
    countries: DataCountry[];
  }>({
    countries: [],
  });
  const [isLoading, setIsLoading] = useState<{
    countries: boolean;
  }>({
    countries: false,
  });

  // Initialize selected types from current params when modal opens
  useEffect(() => {
    if (isOpen) {
      const filterKeys = currentParams.filterKeys.split(",");
      const filterValues = currentParams.filterValues.split(",");
      const filterOperators = currentParams.filterOperators.split(",");

      // Initialize property types
      const selectedTypeValues: PropertyType[] = [];
      filterKeys.forEach((key, index) => {
        if (key === "type") {
          const values = filterValues[index].split(";");
          values.forEach((value) => {
            const numValue = parseInt(value);
            if (numValue === 1) selectedTypeValues.push("villa");
            else if (numValue === 2) selectedTypeValues.push("apartment");
            else if (numValue === 3) selectedTypeValues.push("hotel");
            else if (numValue === 5) selectedTypeValues.push("land");
          });
        }
      });
      setSelectedTypes(selectedTypeValues);

      // Initialize price filters
      let priceMin = 0;
      let priceMax = 900000;
      let hasPriceFilter = false;

      filterKeys.forEach((key, index) => {
        if (key === "value") {
          hasPriceFilter = true;
          const operator = filterOperators[index];
          const value = parseInt(filterValues[index]);

          if (operator === ">=") {
            priceMin = value;
          } else if (operator === "<=") {
            priceMax = value;
          }
        }
      });

      if (hasPriceFilter) {
        if (priceMin === 0 && priceMax <= 100000) {
          setPriceOption("under100k");
        } else if (priceMin >= 100000 && priceMax <= 500000) {
          setPriceOption("100kTo500k");
        } else {
          setPriceOption("custom");
          setPriceRange([priceMin, priceMax]);
        }
      } else {
        setPriceOption("");
        setPriceRange([20000, 900000]);
      }

      // Initialize investor filters
      let investorMin = 0;
      let investorMax = 1000;
      let hasInvestorFilter = false;

      filterKeys.forEach((key, index) => {
        if (key === "totalInvestors") {
          hasInvestorFilter = true;
          const operator = filterOperators[index];
          const value = parseInt(filterValues[index]);

          if (operator === ">=") {
            investorMin = value;
          } else if (operator === "<=") {
            investorMax = value;
          }
        }
      });

      if (hasInvestorFilter) {
        if (investorMin === 0 && investorMax <= 50) {
          setInvestorOption("under50");
        } else if (investorMin >= 50 && investorMax <= 200) {
          setInvestorOption("50to200");
        } else {
          setInvestorOption("customInvestor");
          setInvestorRange([investorMin, investorMax]);
        }
      } else {
        setInvestorOption("");
        setInvestorRange([50, 500]);
      }

      // Initialize land area filters
      let landAreaMin: string | undefined;
      let landAreaMax: string | undefined;

      filterKeys.forEach((key, index) => {
        if (key === "landArea") {
          const operator = filterOperators[index];
          const value = filterValues[index];

          if (operator === ">=") {
            landAreaMin = value;
          } else if (operator === "<=") {
            landAreaMax = value;
          }
        }
      });

      setLandArea({ min: landAreaMin, max: landAreaMax });
    }
  }, [isOpen, currentParams]);

  useEffect(() => {
    const fetchCountries = async () => {
      if (isOpen) {
        setIsLoading((prev) => ({ ...prev, countries: true }));
        try {
          const response = await getListCountries();
          const filteredCountries = response?.data?.filter(
            (country) =>
              country.name.toLowerCase() === "indonesia" ||
              country.name.toLowerCase() === "malaysia" ||
              country.name.toLowerCase() === "thailand"
          );
          setLocationOptions((prev) => ({
            ...prev,
            countries: Array.isArray(filteredCountries) ? filteredCountries : [],
          }));
        } catch (error) {
          console.error("Error fetching countries:", error);
        } finally {
          setIsLoading((prev) => ({ ...prev, countries: false }));
        }
      }
    };

    fetchCountries();
  }, [isOpen]);

  // Sync country from currentParams when countries options are ready
  useEffect(() => {
    if (isOpen && locationOptions.countries.length > 0) {
      const filterKeys = currentParams.filterKeys.split(",");
      const filterValues = currentParams.filterValues.split(",");
      const countryIndex = filterKeys.indexOf("countryId");

      if (countryIndex !== -1) {
        const countryId = parseInt(filterValues[countryIndex]);
        const country = locationOptions.countries.find((c) => c.id === countryId) ?? null;
        setLocation((prev) => ({ ...prev, country }));
      } else {
        setLocation((prev) => ({ ...prev, country: null }));
      }
    }
  }, [isOpen, locationOptions.countries, currentParams]);

  // Handle type selection
  const handleTypeSelection = (type: PropertyType) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleApplyFilters = () => {
    // Start with base params
    const newParams = { ...currentParams };

    // Initialize filter arrays
    const filterValues: string[] = [];
    const filterOperators: string[] = [];
    const filterKeys: string[] = [];

    // Add country filter
    if (location.country) {
      filterValues.push(location.country.id.toString());
      filterOperators.push("=");
      filterKeys.push("countryId");
    }

    // Add land area filters
    if (landArea.min && parseInt(landArea.min) >= 0) {
      filterValues.push(landArea.min);
      filterOperators.push(">=");
      filterKeys.push("landArea");
    }
    if (landArea.max && parseInt(landArea.max) <= 99999) {
      filterValues.push(landArea.max);
      filterOperators.push("<=");
      filterKeys.push("landArea");
    }

    // Add price filters
    if (priceOption === "under100k") {
      filterValues.push("100000");
      filterOperators.push("<=");
      filterKeys.push("value");
    } else if (priceOption === "100kTo500k") {
      filterValues.push("100000", "500000");
      filterOperators.push(">=", "<=");
      filterKeys.push("value", "value");
    } else if (priceOption === "custom") {
      if (priceRange[0] > 0) {
        filterValues.push(priceRange[0].toString());
        filterOperators.push(">=");
        filterKeys.push("value");
      }
      if (priceRange[1] <= 900000) {
        filterValues.push(priceRange[1].toString());
        filterOperators.push("<=");
        filterKeys.push("value");
      }
    }

    // Add investor filters
    if (investorOption === "under50") {
      filterValues.push("50");
      filterOperators.push("<=");
      filterKeys.push("totalInvestors");
    } else if (investorOption === "50to200") {
      filterValues.push("50", "200");
      filterOperators.push(">=", "<=");
      filterKeys.push("totalInvestors", "totalInvestors");
    } else if (investorOption === "customInvestor") {
      filterValues.push(investorRange[0].toString());
      filterOperators.push(">=");
      filterKeys.push("totalInvestors");
      if (investorRange[1] <= 1000) {
        filterValues.push(investorRange[1].toString());
        filterOperators.push("<=");
        filterKeys.push("totalInvestors");
      }
    }

    // Add property type filters
    if (selectedTypes.length > 0) {
      const typeValues = selectedTypes.map((selectedType) => {
        if (selectedType === "villa") return "1";
        else if (selectedType === "apartment") return "2";
        else if (selectedType === "hotel") return "3";
        else if (selectedType === "land") return "5";
        return "0";
      });

      filterValues.push(typeValues.join(";"));
      filterOperators.push("=");
      filterKeys.push("type");
    }

    if (propertyStatusOption === "comingSoon") {
      filterValues.push(true.toString());
      filterOperators.push("=");
      filterKeys.push("isComingSoon");
    }
    else if (propertyStatusOption === "active") {
      filterValues.push(false.toString());
      filterOperators.push("=");
      filterKeys.push("isComingSoon");
    }
    else if (propertyStatusOption === "soldOut") {
      filterValues.push(true.toString());
      filterOperators.push("=");
      filterKeys.push("isSoldOut");
    }

    // Update params with new filter values
    newParams.filterValues = filterValues.join(",");
    newParams.filterOperators = filterOperators.join(",");
    newParams.filterKeys = filterKeys.join(",");

    onFilterChange(newParams);
    onClose();
  };

  const handleClearAll = () => {
    // Reset all filters to default values
    setPriceOption("");
    setInvestorOption("");
    setPriceRange([20000, 900000]);
    setInvestorRange([50, 500]);
    setLandArea({ min: undefined, max: undefined });
    setSelectedTypes([]);
    setLocation({
      country: null,
    });

    // Reset params to default
    const defaultParams: PropertyParams = {
      page: 1,
      limit: 25,
      orderBy: "id:desc,createdAt:desc",
      filterValues: "",
      filterOperators: "",
      filterKeys: "",
    };

    onFilterChange(defaultParams);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filter">
      {/* Content */}
      <div className="overflow-y-auto p-4 md:max-h-[440px]">
        {/* Type of Place */}
        <div className="mb-6">
          <div className="mb-3 rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
            <h3 className="font-openSans font-semibold">Type of Place</h3>
          </div>
          <div className="flex gap-2 max-md:flex-wrap">
            <button
              onClick={() => handleTypeSelection("villa")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 max-md:max-w-[92.5px] ${
                selectedTypes.includes("villa")
                  ? "border-[#00272C] bg-[#00272C] text-white"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              Villa
            </button>
            <button
              onClick={() => handleTypeSelection("apartment")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 max-md:max-w-[111px] ${
                selectedTypes.includes("apartment")
                  ? "border-[#00272C] bg-[#00272C] text-white"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              Apartment
            </button>
            <button
              onClick={() => handleTypeSelection("hotel")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 max-md:max-w-[92.5px] ${
                selectedTypes.includes("hotel")
                  ? "border-[#00272C] bg-[#00272C] text-white"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              Hotel
            </button>
            <button
              onClick={() => handleTypeSelection("land")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 max-md:max-w-[92.5px] ${
                selectedTypes.includes("land")
                  ? "border-[#00272C] bg-[#00272C] text-white"
                  : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              Land
            </button>
          </div>
        </div>

        {/* Price Range */}
        <div className="mb-6">
          <div className="mb-3 rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
            <h3 className="font-openSans font-semibold">Price Range</h3>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="h-4 w-4 cursor-pointer"
                checked={priceOption === "under100k"}
                onChange={() => setPriceOption("under100k")}
              />
              Under $100,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="h-4 w-4 cursor-pointer"
                checked={priceOption === "100kTo500k"}
                onChange={() => setPriceOption("100kTo500k")}
              />
              $100,000 - $500,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="h-4 w-4 cursor-pointer"
                checked={priceOption === "custom"}
                onChange={() => setPriceOption("custom")}
              />
              Custom
            </label>

            {priceOption === "custom" && (
              <div className="mx-7 mt-4">
                <RangeSlider
                  min={0}
                  max={900000}
                  step={10000}
                  value={priceRange}
                  onChange={setPriceRange}
                />
              </div>
            )}
          </div>
        </div>

        {/* Land Area */}
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="mb-3 w-full rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
              <h3 className="font-openSans font-semibold">Land Area</h3>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Min"
                value={landArea.min ?? ""}
                onChange={(e) => setLandArea({ ...landArea, min: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10"
              />
              <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-500">
                Sq ft
              </span>
            </div>
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Max"
                value={landArea.max ?? ""}
                onChange={(e) => setLandArea({ ...landArea, max: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10"
              />
              <span className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-500">
                Sq ft
              </span>
            </div>
          </div>
        </div>

        {/* Investors */}
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="mb-3 w-full rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
              <h3 className="font-openSans font-semibold">Investors</h3>
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="h-4 w-4 cursor-pointer"
                checked={investorOption === "under50"}
                onChange={() => setInvestorOption("under50")}
              />
              <span className="flex items-center gap-1">
                Under
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                50
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="h-4 w-4 cursor-pointer"
                checked={investorOption === "50to200"}
                onChange={() => setInvestorOption("50to200")}
              />
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                50 -
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                200
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="h-4 w-4 cursor-pointer"
                checked={investorOption === "customInvestor"}
                onChange={() => setInvestorOption("customInvestor")}
              />
              <span>Custom</span>
            </label>

            {investorOption === "customInvestor" && (
              <div className="mx-7 mt-4">
                <RangeSlider
                  min={0}
                  max={1000}
                  step={10}
                  value={investorRange}
                  onChange={setInvestorRange}
                />
              </div>
            )}
          </div>
        </div>

        {/* Location Selects */}
        <div className="mb-6">
          <div className="mb-3 rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
            <h3 className="font-openSans font-semibold">Location</h3>
          </div>
          <div className="space-y-3">
            <SearchableSelect
              options={locationOptions.countries.map((country) => ({
                value: country.id,
                label: country.name,
              }))}
              value={
                location.country
                  ? {
                      value: location.country.id,
                      label: location.country.name,
                    }
                  : null
              }
              onChange={(option) => {
                if (option) {
                  const selectedCountry = locationOptions.countries.find(
                    (p) => p.id === option.value
                  );
                  if (selectedCountry) {
                    setLocation((prev) => ({
                      ...prev,
                      country: selectedCountry,
                      province: null,
                      city: null,
                      subDistrict: null,
                    }));
                  }
                } else {
                  setLocation((prev) => ({
                    ...prev,
                    country: null,
                    province: null,
                    city: null,
                    subDistrict: null,
                  }));
                }
              }}
              placeholder="Select Country"
              isLoading={isLoading.countries}
            />
          </div>
        </div>

        {/* Property Status */}
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="mb-3 w-full rounded-xl bg-[#F8F8F7] py-3 pr-2 pl-4">
              <h3 className="font-openSans font-semibold">Property Status</h3>
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="propertyStatus"
                className="h-4 w-4 cursor-pointer"
                checked={propertyStatusOption === "all"}
                onChange={() => setPropertyStatusOption("all")}
              />
              <span className="flex items-center gap-1">
                All
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="propertyStatus"
                className="h-4 w-4 cursor-pointer"
                checked={propertyStatusOption === "comingSoon"}
                onChange={() => setPropertyStatusOption("comingSoon")}
              />
              <span className="flex items-center gap-1">
                Coming Soon
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="propertyStatus"
                className="h-4 w-4 cursor-pointer"
                checked={propertyStatusOption === "active"}
                onChange={() => setPropertyStatusOption("active")}
              />
              <span className="flex items-center gap-1">
                Active
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="propertyStatus"
                className="h-4 w-4 cursor-pointer"
                checked={propertyStatusOption === "soldOut"}
                onChange={() => setPropertyStatusOption("soldOut")}
              />
              <span className="flex items-center gap-1">
                Sold Out
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{ boxShadow: "0px 4px 16px 0px #00000026" }}
        className="flex items-center justify-between px-5 py-4 max-md:pb-12"
      >
        <button
          onClick={handleClearAll}
          className="font-openSans cursor-pointer font-semibold text-[#222222]"
        >
          Clear all
        </button>
        <button
          onClick={handleApplyFilters}
          className="font-openSans cursor-pointer rounded-lg bg-[#00272C] px-4 py-2 font-semibold text-white"
        >
          Show Properties
        </button>
      </div>
    </Modal>
  );
};

export default FilterModal;
