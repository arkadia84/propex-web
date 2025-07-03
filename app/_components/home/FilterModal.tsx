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
  const [landArea, setLandArea] = useState<{ min?: string; max?: string }>({ min: undefined, max: undefined });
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

  // Fetch provinces when modal opens or country changes
  useEffect(() => {
    const fetchProvinces = async () => {
      if (location.country) {
        setIsLoading(prev => ({ ...prev, provinces: true }));
        try {
          const response = await getListProvinces(location.country.id);
          const provinces = Array.isArray(response.data) ? response.data : [];
          setLocationOptions(prev => ({
            ...prev,
            provinces
          }));
          // Reset province if not in new options
          if (!provinces.find(p => p.id === location.province?.id)) {
            setLocation(prev => ({ ...prev, province: null, city: null, subDistrict: null }));
          }
        } catch (error) {
          console.error('Error fetching provinces:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, provinces: false }));
        }
      } else {
        setLocationOptions(prev => ({ ...prev, provinces: [] }));
        setLocation(prev => ({ ...prev, province: null, city: null, subDistrict: null }));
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
          const cities = Array.isArray(response.data) ? response.data : [];
          setLocationOptions(prev => ({
            ...prev,
            cities
          }));
          // Reset city if not in new options
          if (!cities.find(c => c.id === location.city?.id)) {
            setLocation(prev => ({ ...prev, city: null, subDistrict: null }));
          }
        } catch (error) {
          console.error('Error fetching cities:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, cities: false }));
        }
      } else {
        setLocationOptions(prev => ({ ...prev, cities: [] }));
        setLocation(prev => ({ ...prev, city: null, subDistrict: null }));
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
          const subDistricts = Array.isArray(response.data) ? response.data : [];
          setLocationOptions(prev => ({
            ...prev,
            subDistricts
          }));
          // Reset subDistrict if not in new options
          if (!subDistricts.find(sd => sd.id === location.subDistrict?.id)) {
            setLocation(prev => ({ ...prev, subDistrict: null }));
          }
        } catch (error) {
          console.error('Error fetching subdistricts:', error);
        } finally {
          setIsLoading(prev => ({ ...prev, subDistricts: false }));
        }
      } else {
        setLocationOptions(prev => ({ ...prev, subDistricts: [] }));
        setLocation(prev => ({ ...prev, subDistrict: null }));
      }
    };
    fetchSubDistricts();
  }, [location.city]);

  // Sync country from currentParams when countries options ready
  useEffect(() => {
    if (isOpen && locationOptions.countries.length > 0) {
      const filterKeys = currentParams.filterKeys.split(',');
      const filterValues = currentParams.filterValues.split(',');
      const countryIndex = filterKeys.indexOf('countryId');
      if (countryIndex !== -1) {
        const countryId = parseInt(filterValues[countryIndex]);
        const country = locationOptions.countries.find(c => c.id === countryId) ?? null;
        setLocation(prev => ({ ...prev, country }));
      }
    }
  }, [isOpen, locationOptions.countries]);

  // Sync province from currentParams when provinces options ready
  useEffect(() => {
    if (isOpen && locationOptions.provinces.length > 0) {
      const filterKeys = currentParams.filterKeys.split(',');
      const filterValues = currentParams.filterValues.split(',');
      const provinceIndex = filterKeys.indexOf('provinceId');
      if (provinceIndex !== -1) {
        const provinceId = parseInt(filterValues[provinceIndex]);
        const province = locationOptions.provinces.find(p => p.id === provinceId) ?? null;
        setLocation(prev => ({ ...prev, province }));
      }
    }
  }, [isOpen, locationOptions.provinces]);

  // Sync city from currentParams when cities options ready
  useEffect(() => {
    if (isOpen && locationOptions.cities.length > 0) {
      const filterKeys = currentParams.filterKeys.split(',');
      const filterValues = currentParams.filterValues.split(',');
      const cityIndex = filterKeys.indexOf('cityId');
      if (cityIndex !== -1) {
        const cityId = parseInt(filterValues[cityIndex]);
        const city = locationOptions.cities.find(c => c.id === cityId) ?? null;
        setLocation(prev => ({ ...prev, city }));
      }
    }
  }, [isOpen, locationOptions.cities]);

  // Sync subDistrict from currentParams when subDistricts options ready
  useEffect(() => {
    if (isOpen && locationOptions.subDistricts.length > 0) {
      const filterKeys = currentParams.filterKeys.split(',');
      const filterValues = currentParams.filterValues.split(',');
      const subDistrictIndex = filterKeys.indexOf('subDistrictId');
      if (subDistrictIndex !== -1) {
        const subDistrictId = parseInt(filterValues[subDistrictIndex]);
        const subDistrict = locationOptions.subDistricts.find(sd => sd.id === subDistrictId) ?? null;
        setLocation(prev => ({ ...prev, subDistrict }));
      }
    }
  }, [isOpen, locationOptions.subDistricts]);

  // Handle type selection
  const handleTypeSelection = (type: PropertyType) => {
    if (selectedTypes.includes(type)) {
      console.log(selectedTypes, "type 1");
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      console.log(selectedTypes, "type");
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleApplyFilters = () => {
    const newParams = { ...currentParams };
    console.log(newParams, "newParams");

    // Remove existing location filters (countryId, provinceId, cityId, subDistrictId)
    const locationKeysToRemove = ['countryId', 'provinceId', 'cityId', 'subDistrictId'];
    const filterValuesLoc = newParams.filterValues.split(',');
    const filterOperatorsLoc = newParams.filterOperators.split(',');
    const filterKeysLoc = newParams.filterKeys.split(',');

    const locationIndices = filterKeysLoc
      .map((key, index) => locationKeysToRemove.includes(key) ? index : -1)
      .filter(index => index !== -1);

    for (let i = locationIndices.length - 1; i >= 0; i--) {
      const index = locationIndices[i];
      filterValuesLoc.splice(index, 1);
      filterOperatorsLoc.splice(index, 1);
      filterKeysLoc.splice(index, 1);
    }

    newParams.filterValues = filterValuesLoc.join(',');
    newParams.filterOperators = filterOperatorsLoc.join(',');
    newParams.filterKeys = filterKeysLoc.join(',');

    // Add location filters
    const locationFilterValues: string[] = [];
    const locationFilterOperators: string[] = [];
    const locationFilterKeys: string[] = [];

    // Keep existing country filter
    const existingFilterKeys = currentParams.filterKeys.split(',');
    const countryIndex = existingFilterKeys.indexOf('countryId');

    if (location.country) {
      if (countryIndex !== -1) {
        // Update existing country filter in array hasil split
        const filterValues = newParams.filterValues.split(',');
        const filterKeys = newParams.filterKeys.split(',');
        const filterOperators = newParams.filterOperators.split(',');
        filterValues[countryIndex] = location.country?.id.toString();
        filterKeys[countryIndex] = 'countryId';
        filterOperators[countryIndex] = '=';
        newParams.filterValues = filterValues.join(',');
        newParams.filterKeys = filterKeys.join(',');
        newParams.filterOperators = filterOperators.join(',');
        // Jangan push ke array builder!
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
    // Remove existing land area filters from newParams
    const filterValuesLand = newParams.filterValues.split(',');
    const filterOperatorsLand = newParams.filterOperators.split(',');
    const filterKeysLand = newParams.filterKeys.split(',');

    const landAreaIndices = filterKeysLand
      .map((key, index) => key === 'landArea' ? index : -1)
      .filter(index => index !== -1);

    for (let i = landAreaIndices.length - 1; i >= 0; i--) {
      const index = landAreaIndices[i];
      filterValuesLand.splice(index, 1);
      filterOperatorsLand.splice(index, 1);
      filterKeysLand.splice(index, 1);
    }

    newParams.filterValues = filterValuesLand.join(',');
    newParams.filterOperators = filterOperatorsLand.join(',');
    newParams.filterKeys = filterKeysLand.join(',');

    // Add new land area filters to array builder
    const landAreaFilterValues: string[] = [];
    const landAreaFilterOperators: string[] = [];
    const landAreaFilterKeys: string[] = [];

    if (landArea.min && parseInt(landArea.min) >= 0) {
      landAreaFilterValues.push(landArea.min);
      landAreaFilterOperators.push('>=');
      landAreaFilterKeys.push('landArea');
    }
    if (landArea.max && parseInt(landArea.max) <= 99999) {
      landAreaFilterValues.push(landArea.max);
      landAreaFilterOperators.push('<=');
      landAreaFilterKeys.push('landArea');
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
      if (priceRange[1] <= 900000) {
        priceFilterValues.push(priceRange[1].toString());
        priceFilterOperators.push("<=");
        priceFilterKeys.push("propertyValue");
      }
    }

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
      if (investorRange[1] <= 1000) {
        investorFilterValues.push(investorRange[1].toString());
        investorFilterOperators.push("<=");
        investorFilterKeys.push("totalInvestors");
      }
    }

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
      ...landAreaFilterValues,
      ...priceFilterValues,
      ...investorFilterValues,
      ...typeFilterValues
    ].filter(Boolean);
    const allFilterOperators = [
      ...locationFilterOperators,
      ...landAreaFilterOperators,
      ...priceFilterOperators,
      ...investorFilterOperators,
      ...typeFilterOperators
    ].filter(Boolean);
    const allFilterKeys = [
      ...locationFilterKeys,
      ...landAreaFilterKeys,
      ...priceFilterKeys,
      ...investorFilterKeys,
      ...typeFilterKeys
    ].filter(Boolean);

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
    setLandArea({ min: undefined, max: undefined });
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
      filterValues: "",
      filterOperators: "",
      filterKeys: ""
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
              className={`flex-1 border rounded-lg py-2 px-4 flex items-center justify-center gap-2 cursor-pointer ${selectedTypes.includes('hotel')
                ? 'bg-[#00272C] text-white border-[#00272C]'
                : 'border-gray-300 hover:bg-gray-50'
                }`}
            >
              Hotel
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
                value={landArea.min ?? ""}
                onChange={(e) => setLandArea({ ...landArea, min: e.target.value })}
                className="w-full border border-gray-300 rounded-lg py-2 px-3 pr-10"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">Sq ft</span>
            </div>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Max"
                value={landArea.max ?? ""}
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
