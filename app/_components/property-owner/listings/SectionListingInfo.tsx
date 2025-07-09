import React, { useState } from 'react'
import { Label } from '../../Label'
import { InputNumber } from '../../InputNumber';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { validateListingInfo } from '@/app/_utils/validation';
import { formatNumber, parseFormattedNumber } from '@/app/_helpers';

interface SectionListingInfoProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
}

export default function SectionListingInfo({ form, setForm, onPrev, onNext, disabledProps }: SectionListingInfoProps) {
  const [errors, setErrors] = useState({
    totalAmountNeeded: '',
    financingDuration: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (disabledProps) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: parseFormattedNumber(value) });
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }
    const result = validateListingInfo(form);
    if (!result.success) {
      setErrors({
        totalAmountNeeded: result.errors.totalAmountNeeded || '',
        financingDuration: result.errors.financingDuration || '',
      });
      return;
    }
    setErrors({
      totalAmountNeeded: '',
      financingDuration: '',
    });
    onNext(form);
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Listing Info</h2>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.totalAmountNeeded ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white ${disabledProps ? 'opacity-60' : ''}`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="totalAmountNeeded">Total Amount Needed (USD) <span className="text-red-500">*</span></Label>
              <InputNumber
                id="totalAmountNeeded"
                name="totalAmountNeeded"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.totalAmountNeeded))) || 0}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                disabled={disabledProps}
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                onClick={disabledProps ? undefined : () => setForm({ ...form, totalAmountNeeded: Number(form.totalAmountNeeded ?? 0) + 1 })}
                disabled={disabledProps}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                onClick={disabledProps ? undefined : () => setForm({ ...form, totalAmountNeeded: Math.max(0, Number(form.totalAmountNeeded ?? 0) - 1) })}
                disabled={disabledProps}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.totalAmountNeeded && <p className="text-sm text-red-500 mt-1">{errors.totalAmountNeeded}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.financingDuration ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white ${disabledProps ? 'opacity-60' : ''}`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="financingDuration">Financing Duration (Days) <span className="text-red-500">*</span></Label>
              <InputNumber
                id="financingDuration"
                name="financingDuration"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.financingDuration || 0)))}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                disabled={disabledProps}
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                onClick={disabledProps ? undefined : () => setForm({ ...form, financingDuration: Number(form.financingDuration ?? 0) + 1 })}
                disabled={disabledProps}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                onClick={disabledProps ? undefined : () => setForm({ ...form, financingDuration: Math.max(0, Number(form.financingDuration ?? 0) - 1) })}
                disabled={disabledProps}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.financingDuration && <p className="text-sm text-red-500 mt-1">{errors.financingDuration}</p>}
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button 
          type="button" 
          className={`border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs disabled:opacity-60 disabled:cursor-not-allowed`} 
          onClick={onPrev}
        >
          Previous
        </button>
        <button 
          type="button" 
          className={`bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs disabled:opacity-60 disabled:cursor-not-allowed`} 
          onClick={handleNext}
        >
          Next: Review & Submit
        </button>
      </div>
    </form>
  )
}
