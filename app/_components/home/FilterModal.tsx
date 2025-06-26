"use client";
import React, { useState, FC, useEffect } from 'react';
import Modal from '../Modal';
import { PropertyParams } from '../../_types/property';
import RangeSlider from '../RangeSlider';
import { getListProvinces, getListCities, getListSubDistrict, getListCountries } from '../../_services/locations';
import SearchableSelect from '../SearchableSelect';
import { DataProvice, DataCity, DataSubDistrict, DataCountry } from '../../_types/locations';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterChange: (params: PropertyParams) => void;
  currentParams: PropertyParams;
}

type PropertyType = "villa" | "apartment" | "hotel" | "yacht" | "land";

interface LocationState {
  country: DataCountry | null;
  province: DataProvice | null;
  city: DataCity | null;
  subDistrict: DataSubDistrict | null;
}

const FilterModal: FC<FilterModalProps> = ({ isOpen, onClose, onFilterChange, currentParams }) => {
  const [priceOption, setPriceOption] = useState<string>("");
  const [investorOption, setInvestorOption] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([20000, 900000]);
  const [investorRange, setInvestorRange] = useState<[number, number]>([50, 500]);
  const [landArea, setLandArea] = useState<{ min: string; max: string }>({ min: "", max: "320" });
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);

  // Location states
  const [location, setLocation] = useState<LocationState>({
    country: null,
    province: null,
    city: null,
    subDistrict: null,
  });
  const [locationOptions, setLocationOptions] = useState<{
    countries: DataCountry[];
    provinces: DataProvice[];
    cities: DataCity[];
    subDistricts: DataSubDistrict[];
  }>({
    countries: [],
    provinces: [],
    cities: [],
    subDistricts: [],
  });
  const [isLoading, setIsLoading] = useState<{
    countries: boolean;
    provinces: boolean;
    cities: boolean;
    subDistricts: boolean;
  }>({
    countries: false,
    provinces: false,
    cities: false,
    subDistricts: false,
  });

  // Initialize selected types from current params when modal opens
  useEffect(() => {
    if (isOpen) {
      const filterKeys = currentParams.filterKeys.split(',');
      const filterValues = currentParams.filterValues.split(',');

      const types: PropertyType[] = [];

      filterKeys.forEach((key, index) => {
        if (key === 'type') {
          const typeValue = parseInt(filterValues[index]);
          if (typeValue === 1) types.push('villa');
          else if (typeValue === 2) types.push('apartment');
          else if (typeValue === 3) types.push('hotel');
          else if (typeValue === 4) types.push('yacht');
          else if (typeValue === 5) types.push('land');
        }
      });

      setSelectedTypes(types);
    }
  }, [isOpen, currentParams]);

  useEffect(() => {
    const fetchCountries = async () => {
      if (isOpen) {
        const currentFilterKeys = currentParams.filterKeys.split(',');
        const currentFilterValues = currentParams.filterValues.split(',');
        const countryIndex = currentFilterKeys.indexOf('countryId');

        setIsLoading(prev => ({ ...prev, countries: true }));
        try {
          const response = await getListCountries();
          const filteredCountries = response?.data?.filter(country => country.name.toLocaleLowerCase() === "indonesia" || country.name.toLocaleLowerCase() === "malaysia" || country.name.toLocaleLowerCase() === "thailand")
          setLocationOptions(prev => ({
            ...prev,
            countries: Array.isArray(filteredCountries) ? filteredCountries : []
          }));
        } catch (error) {
          console.error('Error fetching countries:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, countries: false }));
          if (countryIndex !== -1) {
            const countryId = parseInt(currentFilterValues[countryIndex]);
            if (countryId) {
              setLocation(prev => ({
                ...prev,
                country: locationOptions.countries.find(p => p.id === countryId) ?? null,
                province: null,
                city: null,
                subDistrict: null
              }));
            } else {
              setLocation(prev => ({
                ...prev,
                country: null,
                province: null,
                city: null,
                subDistrict: null
              }));
            }
          } else {
            setLocation(prev => ({
              ...prev,
              country: null,
              province: null,
              city: null,
              subDistrict: null
            }))
          }
        }
      }
    };

    fetchCountries();
  }, [isOpen, currentParams]);

  // Fetch provinces when modal opens
  useEffect(() => {
    const fetchProvinces = async () => {
      if (location.country) {
        setIsLoading(prev => ({ ...prev, provinces: true }));
        try {
          const response = await getListProvinces(location.country.id);
          setLocationOptions(prev => ({
            ...prev,
            provinces: Array.isArray(response.data) ? response.data : []
          }));
        } catch (error) {
          console.error('Error fetching provinces:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, provinces: false }));
        }
      }
    };

    fetchProvinces();
  }, [location.country]);

  // Fetch cities when province is selected
  useEffect(() => {
    const fetchCities = async () => {
      if (location.province) {
        setIsLoading(prev => ({ ...prev, cities: true }));
        try {
          const response = await getListCities(location.province.id);
          setLocationOptions(prev => ({
            ...prev,
            cities: Array.isArray(response.data) ? response.data : []
          }));
        } catch (error) {
          console.error('Error fetching cities:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, cities: false }));
        }
      }
    };

    fetchCities();
  }, [location.province]);

  // Fetch subdistricts when city is selected
  useEffect(() => {
    const fetchSubDistricts = async () => {
      if (location.city) {
        setIsLoading(prev => ({ ...prev, subDistricts: true }));
        try {
          const response = await getListSubDistrict(location.city.id);
          setLocationOptions(prev => ({
            ...prev,
            subDistricts: Array.isArray(response.data) ? response.data : []
          }));
        } catch (error) {
          console.error('Error fetching subdistricts:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, subDistricts: false }));
        }
      }
    };

    fetchSubDistricts();
  }, [location.city]);

  // Handle type selection
  const handleTypeSelection = (type: PropertyType) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleApplyFilters = () => {
    const newParams = { ...currentParams };

    // Add location filters
    const locationFilterValues: string[] = [];
    const locationFilterOperators: string[] = [];
    const locationFilterKeys: string[] = [];

    // Keep existing country filter
    const existingFilterKeys = currentParams.filterKeys.split(',');
    const countryIndex = existingFilterKeys.indexOf('countryId');

    if (location.country) {
      if (countryIndex !== -1) {
        // Update existing country filter
        const filterValues = currentParams.filterValues.split(',');
        filterValues[countryIndex] = location.country?.id.toString();
        newParams.filterValues = filterValues.join(',');
      } else {
        // Add new country filter
        locationFilterValues.push(location.country.id.toString());
        locationFilterOperators.push('=');
        locationFilterKeys.push('countryId');
      }
    }

    if (location.province) {
      locationFilterValues.push(location.province.id.toString());
      locationFilterOperators.push('=');
      locationFilterKeys.push('provinceId');
    }
    if (location.city) {
      locationFilterValues.push(location.city.id.toString());
      locationFilterOperators.push('=');
      locationFilterKeys.push('cityId');
    }
    if (location.subDistrict) {
      locationFilterValues.push(location.subDistrict.id.toString());
      locationFilterOperators.push('=');
      locationFilterKeys.push('subDistrictId');
    }

    // Update land area filter
    if (landArea.min || landArea.max) {
      const minArea = landArea.min ? parseInt(landArea.min) : 0;
      const maxArea = landArea.max ? parseInt(landArea.max) : 1000;

      // Remove existing land area filters
      const filterValues = newParams.filterValues.split(',');
      const filterOperators = newParams.filterOperators.split(',');
      const filterKeys = newParams.filterKeys.split(',');

      const landAreaIndices = filterKeys
        .map((key, index) => key === 'landArea' ? index : -1)
        .filter(index => index !== -1);

      // Remove from end to start to avoid index shifting
      for (let i = landAreaIndices.length - 1; i >= 0; i--) {
        const index = landAreaIndices[i];
        filterValues.splice(index, 1);
        filterOperators.splice(index, 1);
        filterKeys.splice(index, 1);
      }

      // Add new land area filters
      if (minArea > 0) {
        filterValues.push(minArea.toString());
        filterOperators.push('>=');
        filterKeys.push('landArea');
      }

      if (maxArea < 1000) {
        filterValues.push(maxArea.toString());
        filterOperators.push('<=');
        filterKeys.push('landArea');
      }

      newParams.filterValues = filterValues.join(',');
      newParams.filterOperators = filterOperators.join(',');
      newParams.filterKeys = filterKeys.join(',');
    }

    // Update price range filter
    const priceFilterValues: string[] = [];
    const priceFilterOperators: string[] = [];
    const priceFilterKeys: string[] = [];

    if (priceOption === "under100k") {
      priceFilterValues.push("100000");
      priceFilterOperators.push("<=");
      priceFilterKeys.push("propertyValue");
    } else if (priceOption === "100kTo500k") {
      priceFilterValues.push("100000", "500000");
      priceFilterOperators.push(">=", "<=");
      priceFilterKeys.push("propertyValue", "propertyValue");
    } else if (priceOption === "custom") {
      if (priceRange[0] > 0) {
        priceFilterValues.push(priceRange[0].toString());
        priceFilterOperators.push(">=");
        priceFilterKeys.push("propertyValue");
      }
      if (priceRange[1] < 900000) {
        priceFilterValues.push(priceRange[1].toString());
        priceFilterOperators.push("<=");
        priceFilterKeys.push("propertyValue");
      }
    }

    // Remove existing price filters
    const filterValues = newParams.filterValues.split(',');
    const filterOperators = newParams.filterOperators.split(',');
    const filterKeys = newParams.filterKeys.split(',');

    const priceIndices = filterKeys
      .map((key, index) => key === 'propertyValue' ? index : -1)
      .filter(index => index !== -1);

    // Remove from end to start to avoid index shifting
    for (let i = priceIndices.length - 1; i >= 0; i--) {
      const index = priceIndices[i];
      filterValues.splice(index, 1);
      filterOperators.splice(index, 1);
      filterKeys.splice(index, 1);
    }

    // Add new price filters
    filterValues.push(...priceFilterValues);
    filterOperators.push(...priceFilterOperators);
    filterKeys.push(...priceFilterKeys);

    newParams.filterValues = filterValues.join(',');
    newParams.filterOperators = filterOperators.join(',');
    newParams.filterKeys = filterKeys.join(',');

    // Update investor range filter
    const investorFilterValues: string[] = [];
    const investorFilterOperators: string[] = [];
    const investorFilterKeys: string[] = [];

    if (investorOption === "under50") {
      investorFilterValues.push("50");
      investorFilterOperators.push("<=");
      investorFilterKeys.push("totalInvestors");
    } else if (investorOption === "50to200") {
      investorFilterValues.push("50", "200");
      investorFilterOperators.push(">=", "<=");
      investorFilterKeys.push("totalInvestors", "totalInvestors");
    } else if (investorOption === "customInvestor") {
      if (investorRange[0] > 0) {
        investorFilterValues.push(investorRange[0].toString());
        investorFilterOperators.push(">=");
        investorFilterKeys.push("totalInvestors");
      }
      if (investorRange[1] < 500) {
        investorFilterValues.push(investorRange[1].toString());
        investorFilterOperators.push("<=");
        investorFilterKeys.push("totalInvestors");
      }
    }

    // Remove existing investor filters
    const investorFilterValuesArray = newParams.filterValues.split(',');
    const investorFilterOperatorsArray = newParams.filterOperators.split(',');
    const investorFilterKeysArray = newParams.filterKeys.split(',');

    const investorIndices = investorFilterKeysArray
      .map((key, index) => key === 'totalInvestors' ? index : -1)
      .filter(index => index !== -1);

    // Remove from end to start to avoid index shifting
    for (let i = investorIndices.length - 1; i >= 0; i--) {
      const index = investorIndices[i];
      investorFilterValuesArray.splice(index, 1);
      investorFilterOperatorsArray.splice(index, 1);
      investorFilterKeysArray.splice(index, 1);
    }

    // Add new investor filters
    investorFilterValuesArray.push(...investorFilterValues);
    investorFilterOperatorsArray.push(...investorFilterOperators);
    investorFilterKeysArray.push(...investorFilterKeys);

    newParams.filterValues = investorFilterValuesArray.join(',');
    newParams.filterOperators = investorFilterOperatorsArray.join(',');
    newParams.filterKeys = investorFilterKeysArray.join(',');

    // Update property type filters
    // Remove existing type filters
    const typeFilterValues = newParams.filterValues.split(',');
    const typeFilterOperators = newParams.filterOperators.split(',');
    const typeFilterKeys = newParams.filterKeys.split(',');

    const typeIndices = typeFilterKeys
      .map((key, index) => key === 'type' ? index : -1)
      .filter(index => index !== -1);

    // Remove from end to start to avoid index shifting
    for (let i = typeIndices.length - 1; i >= 0; i--) {
      const index = typeIndices[i];
      typeFilterValues.splice(index, 1);
      typeFilterOperators.splice(index, 1);
      typeFilterKeys.splice(index, 1);
    }

    // Add new type filters
    selectedTypes.forEach(type => {
      let typeValue = 0;
      if (type === 'villa') typeValue = 1;
      else if (type === 'apartment') typeValue = 2;
      else if (type === 'hotel') typeValue = 3;
      else if (type === 'yacht') typeValue = 4;
      else if (type === 'land') typeValue = 5;

      typeFilterValues.push(typeValue.toString());
      typeFilterOperators.push('=');
      typeFilterKeys.push('type');
    });

    newParams.filterValues = typeFilterValues.join(',');
    newParams.filterOperators = typeFilterOperators.join(',');
    newParams.filterKeys = typeFilterKeys.join(',');

    // Combine all filters
    const allFilterValues = [
      ...locationFilterValues,
      ...priceFilterValues,
      ...investorFilterValues,
      ...typeFilterValues
    ];
    const allFilterOperators = [
      ...locationFilterOperators,
      ...priceFilterOperators,
      ...investorFilterOperators,
      ...typeFilterOperators
    ];
    const allFilterKeys = [
      ...locationFilterKeys,
      ...priceFilterKeys,
      ...investorFilterKeys,
      ...typeFilterKeys
    ];

    newParams.filterValues = allFilterValues.join(',');
    newParams.filterOperators = allFilterOperators.join(',');
    newParams.filterKeys = allFilterKeys.join(',');

    onFilterChange(newParams);
    onClose();
  };

  const handleClearAll = () => {
    // Reset all filters to default values
    setPriceOption("");
    setInvestorOption("");
    setPriceRange([20000, 900000]);
    setInvestorRange([50, 500]);
    setLandArea({ min: "0", max: "1250" });
    setSelectedTypes([]);
    setLocation({
      country: null,
      province: null,
      city: null,
      subDistrict: null
    })

    // Reset params to default
    const defaultParams: PropertyParams = {
      page: 1,
      limit: 25,
      orderBy: "id:desc,createdAt:desc",
      filterValues: "true",
      filterOperators: "=",
      filterKeys: "isHotDeal"
    };

    onFilterChange(defaultParams);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Filter"
    >
      {/* Content */}
      <div className="p-4 md:max-h-[440px] overflow-y-auto">
        {/* Type of Place */}
        <div className="mb-6">
          <div className='bg-[#F8F8F7] py-3 pl-4 pr-2 rounded-xl mb-3'>
            <h3 className="font-openSans font-semibold">Type of Place</h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleTypeSelection('villa')}
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('villa')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Villa
            </button>
            <button
              onClick={() => handleTypeSelection('apartment')}
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('apartment')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Apartment
            </button>
            <button
              onClick={() => handleTypeSelection('hotel')}
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('apartment')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Hotel
            </button>
            <button
              onClick={() => handleTypeSelection('yacht')}
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('yacht')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Yacht
            </button>
            <button
              onClick={() => handleTypeSelection('land')}
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('land')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Land
            </button>
          </div>
        </div>

        {/* Price Range */}
        <div className="mb-6">
          <div className='bg-[#F8F8F7] py-3 pl-4 pr-2 rounded-xl mb-3'>
            <h3 className="font-openSans font-semibold">Price Range</h3>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="w-4 h-4 cursor-pointer"
                checked={priceOption === "under100k"}
                onChange={() => setPriceOption("under100k")}
              />
              Under $100,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="w-4 h-4 cursor-pointer"
                checked={priceOption === "100kTo500k"}
                onChange={() => setPriceOption("100kTo500k")}
              />
              $100,000 - $500,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="w-4 h-4 cursor-pointer"
                checked={priceOption === "custom"}
                onChange={() => setPriceOption("custom")}
              />
              Custom
            </label>

            {priceOption === "custom" && (
              <div className="mt-4 mx-7">
                <RangeSlider
                  min={20000}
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
          <div className="flex justify-between items-center mb-3">
            <div className='bg-[#F8F8F7] py-3 pl-4 pr-2 rounded-xl mb-3 w-full'>
              <h3 className="font-openSans font-semibold">Land Area</h3>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Min"
                value={landArea.min}
                onChange={(e) => setLandArea({ ...landArea, min: e.target.value })}
                className="w-full border border-gray-300 rounded-lg py-2 px-3 pr-10"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">Sq ft</span>
            </div>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Max"
                value={landArea.max}
                onChange={(e) => setLandArea({ ...landArea, max: e.target.value })}
                className="w-full border border-gray-300 rounded-lg py-2 px-3 pr-10"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">Sq ft</span>
            </div>
          </div>
        </div>

        {/* Investors */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <div className='bg-[#F8F8F7] py-3 pl-4 pr-2 rounded-xl mb-3 w-full'>
              <h3 className="font-openSans font-semibold">Investors</h3>
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="w-4 h-4 cursor-pointer"
                checked={investorOption === "under50"}
                onChange={() => setInvestorOption("under50")}
              />
              <span className="flex items-center gap-1">
                Under
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                50
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="w-4 h-4 cursor-pointer"
                checked={investorOption === "50to200"}
                onChange={() => setInvestorOption("50to200")}
              />
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                50 -
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                200
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="investorRange"
                className="w-4 h-4 cursor-pointer"
                checked={investorOption === "customInvestor"}
                onChange={() => setInvestorOption("customInvestor")}
              />
              <span>Custom</span>
            </label>

            {investorOption === "customInvestor" && (
              <div className="mt-4 mx-7">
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
          <div className='bg-[#F8F8F7] py-3 pl-4 pr-2 rounded-xl mb-3'>
            <h3 className="font-openSans font-semibold">Location</h3>
          </div>
          <div className="space-y-3">
            <SearchableSelect
              options={locationOptions.countries.map(country => ({
                value: country.id,
                label: country.name
              }))}
              value={location.country ? {
                value: location.country.id,
                label: location.country.name
              } : null}
              onChange={(option) => {
                if (option) {
                  const selectedCountry = locationOptions.countries.find(p => p.id === option.value);
                  if (selectedCountry) {
                    setLocation(prev => ({
                      ...prev,
                      country: selectedCountry,
                      province: null,
                      city: null,
                      subDistrict: null
                    }));
                  }
                } else {
                  setLocation(prev => ({
                    ...prev,
                    country: null,
                    province: null,
                    city: null,
                    subDistrict: null
                  }));
                }
              }}
              placeholder="Select Country"
              isLoading={isLoading.countries}
            />
            <SearchableSelect
              options={locationOptions.provinces.map(province => ({
                value: province.id,
                label: province.name
              }))}
              value={location.province ? {
                value: location.province.id,
                label: location.province.name
              } : null}
              onChange={(option) => {
                if (option) {
                  const selectedProvince = locationOptions.provinces.find(p => p.id === option.value);
                  if (selectedProvince) {
                    setLocation(prev => ({
                      ...prev,
                      province: selectedProvince,
                      city: null,
                      subDistrict: null
                    }));
                  }
                } else {
                  setLocation(prev => ({
                    ...prev,
                    province: null,
                    city: null,
                    subDistrict: null
                  }));
                }
              }}
              placeholder="Select Province"
              isLoading={isLoading.provinces}
              className={location.country?.name.toLowerCase() !== "indonesia" ? 'opacity-50 pointer-events-none' : ''}
            />

            <SearchableSelect
              options={locationOptions.cities.map(city => ({
                value: city.id,
                label: city.name
              }))}
              value={location.city ? {
                value: location.city.id,
                label: location.city.name
              } : null}
              onChange={(option) => {
                if (option) {
                  const selectedCity = locationOptions.cities.find(c => c.id === option.value);
                  if (selectedCity) {
                    setLocation(prev => ({
                      ...prev,
                      city: selectedCity,
                      subDistrict: null
                    }));
                  }
                } else {
                  setLocation(prev => ({
                    ...prev,
                    city: null,
                    subDistrict: null
                  }));
                }
              }}
              placeholder="Select City"
              isLoading={isLoading.cities}
              className={!location.province ? 'opacity-50 pointer-events-none' : ''}
            />

            <SearchableSelect
              options={locationOptions.subDistricts.map(subDistrict => ({
                value: subDistrict.id,
                label: subDistrict.name
              }))}
              value={location.subDistrict ? {
                value: location.subDistrict.id,
                label: location.subDistrict.name
              } : null}
              onChange={(option) => {
                if (option) {
                  const selectedSubDistrict = locationOptions.subDistricts.find(sd => sd.id === option.value);
                  if (selectedSubDistrict) {
                    setLocation(prev => ({
                      ...prev,
                      subDistrict: selectedSubDistrict
                    }));
                  }
                } else {
                  setLocation(prev => ({
                    ...prev,
                    subDistrict: null
                  }));
                }
              }}
              placeholder="Select Sub-district"
              isLoading={isLoading.subDistricts}
              className={!location.city ? 'opacity-50 pointer-events-none' : ''}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{ boxShadow: "0px 4px 16px 0px #00000026" }}
        className="flex items-center justify-between py-4 px-5"
      >
        <button
          onClick={handleClearAll}
          className="text-[#222222] font-openSans font-semibold cursor-pointer"
        >
          Clear all
        </button>
        <button
          onClick={handleApplyFilters}
          className="bg-[#00272C] text-white font-openSans font-semibold py-2 px-4 rounded-lg cursor-pointer"
        >
          Show Properties
        </button>
      </div>
    </Modal>
  );
};

export default FilterModal
