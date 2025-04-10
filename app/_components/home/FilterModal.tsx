"use client";
import React, { useState, FC } from 'react';
import Modal from '../Modal';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FilterModal:FC<FilterModalProps> = ({ isOpen, onClose }) => {
  const [priceOption, setPriceOption] = useState<string>("");
  const [investorOption, setInvestorOption] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([20000, 900000]);
  const [investorRange, setInvestorRange] = useState<[number, number]>([50, 500]);
  const [landArea, setLandArea] = useState<{ min: string; max: string }>({ min: "", max: "320" });

  // Handle price range change
  const handlePriceRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.dataset.index || "0", 10);
    const newRange = [...priceRange];
    newRange[index] = Number(e.target.value);
    setPriceRange(newRange as [number, number]);
  };

  // Handle investor range change
  const handleInvestorRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.dataset.index || "0", 10);
    const newRange = [...investorRange];
    newRange[index] = Number(e.target.value);
    setInvestorRange(newRange as [number, number]);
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
            <button className="flex-1 border border-gray-300 rounded-lg py-2 px-4 flex items-center justify-center gap-2 hover:bg-gray-50">
              Resort
            </button>
            <button className="flex-1 border border-gray-300 rounded-lg py-2 px-4 flex items-center justify-center gap-2 hover:bg-gray-50">
              House
            </button>
            <button className="flex-1 border border-gray-300 rounded-lg py-2 px-4 flex items-center justify-center gap-2 hover:bg-gray-50">
              Hotel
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
                className="w-4 h-4"
                checked={priceOption === "under100k"}
                onChange={() => setPriceOption("under100k")}
              />
              Under $100,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="w-4 h-4"
                checked={priceOption === "100kTo500k"}
                onChange={() => setPriceOption("100kTo500k")}
              />
              $100,000 - $500,000
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="priceRange"
                className="w-4 h-4"
                checked={priceOption === "custom"}
                onChange={() => setPriceOption("custom")}
              />
              Custom
            </label>

            {priceOption === "custom" && (
              <div className="mt-4">
                <div className="flex justify-between mb-2">
                  <div className="bg-gray-100 rounded-full px-3 py-1">
                    ${priceRange[0] / 1000}K
                  </div>
                  <div className="bg-gray-100 rounded-full px-3 py-1">
                    ${priceRange[1] / 1000}K
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000000"
                  step="10000"
                  value={priceRange[0]}
                  data-index="0"
                  onChange={handlePriceRangeChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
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
            {/* <button className="text-gray-500">
              <FiX size={18} />
            </button> */}
          </div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Min"
                value={landArea.min}
                onChange={(e) => setLandArea({...landArea, min: e.target.value})}
                className="w-full border border-gray-300 rounded-lg py-2 px-3 pr-10"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">Sq ft</span>
            </div>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Max"
                value={landArea.max}
                onChange={(e) => setLandArea({...landArea, max: e.target.value})}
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
            {/* <button className="text-gray-500">
              <FiX size={18} />
            </button> */}
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input 
                type="radio" 
                name="investorRange" 
                className="w-4 h-4"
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
                className="w-4 h-4"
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
                className="w-4 h-4"
                checked={investorOption === "customInvestor"}
                onChange={() => setInvestorOption("customInvestor")} 
              />
              <span>Custom</span>
            </label>

            {investorOption === "customInvestor" && (
              <div className="mt-4">
                <div className="flex justify-between mb-2">
                  <div className="bg-gray-100 rounded-full px-3 py-1 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {investorRange[0]}
                  </div>
                  <div className="bg-gray-100 rounded-full px-3 py-1 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {investorRange[1]}
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="10"
                  value={investorRange[0]}
                  data-index="0"
                  onChange={handleInvestorRangeChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{ boxShadow: "0px 4px 16px 0px #00000026"}}
        className="flex items-center justify-between py-4 px-5"
      >
        <button className="text-[#222222] font-openSans font-semibold cursor-pointer">Clear all</button>
        <button className="bg-[#00272C] text-white font-openSans font-semibold py-2 px-4 rounded-lg cursor-pointer">
          Show 100+ Properties
        </button>
      </div>
    </Modal>
  );
};

export default FilterModal
