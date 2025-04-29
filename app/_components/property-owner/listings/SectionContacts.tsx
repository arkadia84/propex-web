import React from 'react'
import { Label } from '../../Label'
import { Input } from '../../Input'
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';

interface SectionContactsProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: () => void;
}
export default function SectionContacts({ form, setForm, onPrev, onNext }: SectionContactsProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Contacts</h2>
      <div className="grid grid-cols-1 gap-4">
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-2`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="propertyManager">Property Manager</Label>
            <Input
              id="propertyManager"
              name="propertyManager"
              placeholder="Input Property Manager"
              value={form.propertyManager}
              onChange={handleInputChange}
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            />
          </div>
        </div>
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-2`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="notary">Notary</Label>
            <Input
              id="notary"
              name="notary"
              placeholder="Input Notary"
              value={form.notary}
              onChange={handleInputChange}
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            />
          </div>
        </div>
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-2`}>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="realtor">Realtor</Label>
            <Input
              id="realtor"
              name="realtor"
              placeholder="Input Realtor"
              value={form.realtor}
              onChange={handleInputChange}
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            />
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer" onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer" onClick={onNext}>
          Next: Documents
        </button>
      </div>
    </form>
  )
}
