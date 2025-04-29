import React from 'react'
import { Label } from '../../Label'
import { InputNumber } from '../../InputNumber';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';

interface SectionListingInfoProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: () => void;
}
export default function SectionListingInfo({ form, setForm, onPrev, onNext }: SectionListingInfoProps) {
  // Update document link
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Documents</h2>
      <div className="grid grid-cols-1 gap-4">
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="totalAmountNeeded">Total Amount Needed (USD)</Label>
            <InputNumber
              id="totalAmountNeeded"
              name="totalAmountNeeded"
              placeholder="0"
              value={form.totalAmountNeeded}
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
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="financingDuration">Financing Duration (Days)</Label>
            <InputNumber
              id="financingDuration"
              name="financingDuration"
              placeholder="0"
              value={form.financingDuration}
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
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="minPurchase">Minimum Purchase</Label>
            <InputNumber
              id="minPurchase"
              name="minPurchase"
              placeholder="0"
              value={form.minPurchase}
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
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer" onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer" onClick={onNext}>
          Next: Review & Submit
        </button>
      </div>
    </form>
  )
}
