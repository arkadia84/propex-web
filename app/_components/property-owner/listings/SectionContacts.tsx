import React, { useState } from 'react'
import { Label } from '../../Label'
import { Input } from '../../Input'
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { validateContacts } from '@/app/_utils/validation';

interface SectionContactsProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
}

export default function SectionContacts({ form, setForm, onPrev, onNext, disabledProps }: SectionContactsProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (disabledProps) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleNext = () => {
    if (!disabledProps) {
      const result = validateContacts(form);
      if (!result.success) {
        setErrors(result.errors);
        return;
      }
    }
    onNext(form);
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Contacts</h2>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.propertyManager ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white col-span-2 ${disabledProps ? 'opacity-60' : ''}`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="propertyManager">Property Manager <span className="text-red-500">*</span></Label>
              <Input
                id="propertyManager"
                name="propertyManager"
                placeholder="Input Property Manager"
                value={form.propertyManager || ''}
                onChange={handleInputChange}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.propertyManager && <p className="text-sm text-red-500 mt-1">{errors.propertyManager}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.notary ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white col-span-2 ${disabledProps ? 'opacity-60' : ''}`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="notary">Notary <span className="text-red-500">*</span></Label>
              <Input
                id="notary"
                name="notary"
                placeholder="Input Notary"
                value={form.notary || ''}
                onChange={handleInputChange}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.notary && <p className="text-sm text-red-500 mt-1">{errors.notary}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.realtor ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white col-span-2 ${disabledProps ? 'opacity-60' : ''}`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="realtor">Property Owner <span className="text-red-500">*</span></Label>
              <Input
                id="realtor"
                name="realtor"
                placeholder="Input Property Owner"
                value={form.realtor || ''}
                onChange={handleInputChange}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.realtor && <p className="text-sm text-red-500 mt-1">{errors.realtor}</p>}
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
          Next: Documents
        </button>
      </div>
    </form>
  )
}
