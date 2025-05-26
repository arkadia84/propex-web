import React, { useState } from 'react'
import { Label } from '../../Label'
import { InputNumber } from '../../InputNumber';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';

interface SectionListingInfoProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
}

export default function SectionListingInfo({ form, setForm, onPrev, onNext }: SectionListingInfoProps) {
  const [errors, setErrors] = useState({
    totalAmountNeeded: '',
    financingDuration: '',
    minPurchase: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Clear error when user types
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // const validateForm = () => {
  //   const newErrors = {
  //     totalAmountNeeded: !form.totalAmountNeeded || form.totalAmountNeeded <= 0 ? 'Total amount needed is required and must be greater than 0' : '',
  //     financingDuration: !form.financingDuration || form.financingDuration <= 0 ? 'Financing duration is required and must be greater than 0' : '',
  //     minPurchase: !form.minPurchase || form.minPurchase <= 0 ? 'Minimum purchase is required and must be greater than 0' : ''
  //   };

  //   setErrors(newErrors);
  //   return !Object.values(newErrors).some(error => error);
  // };

  const handleNext = () => {
    // if (validateForm()) {
      // Create a new form object with the current values
      const updatedForm = {
        ...form,
        totalAmountNeeded: form.totalAmountNeeded || 0,
        financingDuration: form.financingDuration || 0,
        minPurchase: form.minPurchase || 0
      };
      
      // Update the form state
      setForm(updatedForm);
      
      // Pass the updated form to onNext
      onNext(updatedForm);
    // }
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Listing Info</h2>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.totalAmountNeeded ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="totalAmountNeeded">Total Amount Needed (USD) <span className="text-red-500">*</span></Label>
              <InputNumber
                id="totalAmountNeeded"
                name="totalAmountNeeded"
                placeholder="0"
                value={form.totalAmountNeeded || 0}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, totalAmountNeeded: Number(form.totalAmountNeeded ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, totalAmountNeeded: Math.max(0, Number(form.totalAmountNeeded ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.totalAmountNeeded && <p className="text-sm text-red-500 mt-1">{errors.totalAmountNeeded}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.financingDuration ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="financingDuration">Financing Duration (Days) <span className="text-red-500">*</span></Label>
              <InputNumber
                id="financingDuration"
                name="financingDuration"
                placeholder="0"
                value={form.financingDuration || 0}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, financingDuration: Number(form.financingDuration ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, financingDuration: Math.max(0, Number(form.financingDuration ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.financingDuration && <p className="text-sm text-red-500 mt-1">{errors.financingDuration}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.minPurchase ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="minPurchase">Minimum Purchase <span className="text-red-500">*</span></Label>
              <InputNumber
                id="minPurchase"
                name="minPurchase"
                placeholder="0"
                value={form.minPurchase || 0}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, minPurchase: Number(form.minPurchase ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                onClick={() => setForm({ ...form, minPurchase: Math.max(0, Number(form.minPurchase ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.minPurchase && <p className="text-sm text-red-500 mt-1">{errors.minPurchase}</p>}
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={handleNext}>
          Next: Review & Submit
        </button>
      </div>
    </form>
  )
}
