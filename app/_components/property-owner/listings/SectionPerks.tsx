import React, { useState } from 'react'
import { Label } from '../../Label'
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { FaRegTrashAlt } from 'react-icons/fa';
import { FiPlus } from 'react-icons/fi';
import { TextArea } from '../../TextArea';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { InputNumber } from '../../InputNumber';
import { validatePerks } from '@/app/_utils/validation';
import { formatNumber, parseFormattedNumber } from '@/app/_helpers';

interface SectionPerksProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: () => void;
  disabledProps?: boolean;
}

interface PerkErrors {
  minToken?: string;
  maxToken?: string;
  description?: string;
}

export default function SectionPerks({ form, setForm, onPrev, onNext, disabledProps }: SectionPerksProps) {
  const [errors, setErrors] = useState<PerkErrors[]>([]);

  // Add new perk
  const handleAddPerk = () => {
    if (disabledProps) return;
    setForm({ ...form, perks: [...form.perks, { minToken: 0, maxToken: 0, description: "", id: null }] });
    setErrors([...errors, {}]);
  };

  // Remove perk by index
  const handleRemovePerk = (idx: number) => {
    if (disabledProps) return;
    const newPerks = form.perks.filter((_, i) => i !== idx);
    const newErrors = errors.filter((_, i) => i !== idx);
    setForm({ ...form, perks: newPerks });
    setErrors(newErrors);
  };

  // Update perk field by index and field name
  const handlePerkChange = (idx: number, field: string, value: string | number) => {
    if (disabledProps) return;
    const newPerks = [...form.perks];
    newPerks[idx] = { ...newPerks[idx], [field]: value };
    setForm({ ...form, perks: newPerks });
    
    // Clear error when field is filled
    const newErrors = [...errors];
    newErrors[idx] = { ...newErrors[idx], [field]: undefined };
    setErrors(newErrors);
  };

  // Handle next with validation
  const handleNext = () => {
    if (disabledProps) {
      onNext();
      return;
    }
    // for now not mandatory
    const result = validatePerks();
    if (!result.success) {
      // Convert error object to PerkErrors[]
      const errorArr: PerkErrors[] = form.perks.map((_, idx) => result.errors[idx] || {});
      setErrors(errorArr);
      return;
    }
    setErrors([]);
    onNext();
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Perks</h2>
      {form.perks.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {form.perks.map((perk, idx) => (
            <div key={idx} className={`bg-[#F2F2F280] rounded-lg p-3 grid grid-cols-2 gap-4 ${disabledProps ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between col-span-2">
                <Label className="text-[#222222] text-xs font-semibold mb-2">{`Perks ${idx + 1}`}</Label>
                <button 
                  type="button" 
                  className={`cursor-pointer ${disabledProps ? 'opacity-60 cursor-not-allowed' : ''}`} 
                  onClick={disabledProps ? undefined : () => handleRemovePerk(idx)}
                  disabled={disabledProps}
                >
                  <FaRegTrashAlt className="text-[#FF4C0D] text-sm" size={14} />
                </button>
              </div>
              <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white ${errors[idx]?.minToken ? 'border-red-500' : ''} ${disabledProps ? 'opacity-60' : ''}`}>
                <div className="w-full flex-1">
                  <Label className="text-[#6D6D6D] text-xs" htmlFor={`minToken-${idx}`}>Minimum Token (%)</Label>
                  <InputNumber
                    id={`minToken-${idx}`}
                    name={`minToken-${idx}`}
                    placeholder="0"
                    value={formatNumber(parseFormattedNumber(String(perk.minToken || 0)))}
                    onChange={disabledProps ? () => {} : e => handlePerkChange(idx, 'minToken', e.target.value)}
                    min={0}
                    max={100}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.minToken && (
                    <span className="text-red-500 text-xs">{errors[idx].minToken}</span>
                  )}
                </div>
                <div className="flex flex-col justify-center gap-[3px]">
                  <button
                    type="button"
                    className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                    onClick={disabledProps ? undefined : () => handlePerkChange(idx, 'minToken', Number(perk.minToken) + 1)}
                    disabled={disabledProps}
                  >
                    <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
                  </button>
                  <button
                    type="button"
                    className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                    onClick={disabledProps ? undefined : () => handlePerkChange(idx, 'minToken', Math.max(0, Number(perk.minToken ?? 0) - 1))}
                    disabled={disabledProps}
                  >
                    <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
                  </button>
                </div>
              </div>
              <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white ${errors[idx]?.maxToken ? 'border-red-500' : ''} ${disabledProps ? 'opacity-60' : ''}`}>
                <div className="w-full flex-1">
                  <Label className="text-[#6D6D6D] text-xs" htmlFor={`maxToken-${idx}`}>Maximum Token (%)</Label>
                  <InputNumber
                    id={`maxToken-${idx}`}
                    name={`maxToken-${idx}`}
                    placeholder="0"
                    value={formatNumber(parseFormattedNumber(String(perk.maxToken || 0)))}
                    onChange={disabledProps ? () => {} : e => handlePerkChange(idx, 'maxToken', e.target.value)}
                    min={0}
                    max={100}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.maxToken && (
                    <span className="text-red-500 text-xs">{errors[idx].maxToken}</span>
                  )}
                </div>
                <div className="flex flex-col justify-center gap-[3px]">
                  <button
                    type="button"
                    className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                    onClick={disabledProps ? undefined : () => handlePerkChange(idx, 'maxToken', Number(perk.maxToken) + 1)}
                    disabled={disabledProps}
                  >
                    <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
                  </button>
                  <button
                    type="button"
                    className={`w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] disabled:opacity-60 disabled:cursor-not-allowed`}
                    onClick={disabledProps ? undefined : () => handlePerkChange(idx, 'maxToken', Math.max(0, Number(perk.maxToken ?? 0) - 1))}
                    disabled={disabledProps}
                  >
                    <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
                  </button>
                </div>
              </div>
              <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-2 ${errors[idx]?.description ? 'border-red-500' : ''} ${disabledProps ? 'opacity-60' : ''}`}>
                <div className="w-full flex-1">
                  <Label className="text-[#6D6D6D] text-xs" htmlFor={`perks-description-${idx}`}>Perks Description</Label>
                  <TextArea
                    id={`perks-description-${idx}`}
                    name={`perks-description-${idx}`}
                    placeholder='Input Perks Description'
                    value={perk.description}
                    onChange={disabledProps ? () => {} : e => handlePerkChange(idx, 'description', e.target.value)}
                    rows={3}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.description && (
                    <span className="text-red-500 text-xs">{errors[idx].description}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className='flex'>
        <button
          type='button'
          className={`flex items-center gap-2 text-[#00272C] text-sm font-semibold border border-[#00272C] rounded-lg px-4 py-2 w-auto cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
          onClick={disabledProps ? undefined : handleAddPerk}
          disabled={disabledProps}
        >
          <FiPlus size={14} />Add Perks
        </button>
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
          Next: Listing Info
        </button>
      </div>
    </form>
  )
}
