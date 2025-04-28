import React from 'react'
import { Label } from '../../Label'
import { Input } from '../../Input'
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { FaRegFolder, FaRegTrashAlt } from 'react-icons/fa';
import IconLink from '@/app/_assets/svg/IconLink';
import { FiPlus } from 'react-icons/fi';

interface SectionDocumentsProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: () => void;
}
export default function SectionDocuments({ form, setForm, onPrev, onNext }: SectionDocumentsProps) {
  // Add new document
  const handleAddDocument = () => {
    setForm({ ...form, documents: [...form.documents, ""] });
  };

  // Remove document by index
  const handleRemoveDocument = (idx: number) => {
    const newDocs = form.documents.filter((_, i) => i !== idx);
    setForm({ ...form, documents: newDocs });
  };

  // Update document link
  const handleDocumentChange = (idx: number, value: string) => {
    const newDocs = [...form.documents];
    newDocs[idx] = value;
    setForm({ ...form, documents: newDocs });
  };

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Documents</h2>
      {form.documents.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {form.documents.map((doc, idx) => (
            <div key={idx} className="bg-[#F2F2F280] rounded-lg p-3">
              <div className="flex items-center justify-between">
                <Label className="text-[#222222] text-xs font-semibold mb-2">{`Document ${idx + 1}`}</Label>
                <button type="button" className="cursor-pointer" onClick={() => handleRemoveDocument(idx)}>
                  <FaRegTrashAlt className="text-[#FF4C0D] text-sm" size={14} />
                </button>
              </div>
              <div className="border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-2 mb-2">
                <div className="w-5 h-5">
                  <IconLink />
                </div>
                <div className="w-full flex-1">
                  <Label className="text-[#6D6D6D] text-xs" htmlFor={`document-link-${idx}`}>Input Document Link</Label>
                  <Input
                    id={`document-link-${idx}`}
                    name={`document-link-${idx}`}
                    placeholder="Input Document Link"
                    value={doc}
                    onChange={e => handleDocumentChange(idx, e.target.value)}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  />
                </div>
              </div>
              {form.documents[idx] && (
                <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-[12px] bg-white col-span-2`}>
                  <div className="bg-[#00272C] rounded-lg p-2 w-[30px] h-[30px]">
                    <FaRegFolder className='text-white' size={14} />
                  </div>
                  <div className="w-full flex-1">
                    <Label className="text-[#222222] text-xs font-semibold" htmlFor="propertyManager">Leasehold Contract</Label>
                    <Label className="text-[#6D6D6D] text-[10px]">JPG</Label>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <div className='flex'>
        <button
          type='button'
          className='flex items-center gap-2 text-[#00272C] text-sm font-semibold border border-[#00272C] rounded-lg px-4 py-2 w-auto cursor-pointer'
          onClick={handleAddDocument}
        >
          <FiPlus size={14} />Add Document
        </button>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold" onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold" onClick={onNext}>
          Next: Perks
        </button>
      </div>
    </form>
  )
}
