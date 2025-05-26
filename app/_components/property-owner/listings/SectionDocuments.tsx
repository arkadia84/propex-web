"use client"
import React, { useEffect, useState } from 'react'
import { Label } from '../../Label'
import { Input } from '../../Input'
import { DocumentType, PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import { FaRegFolder, FaRegTrashAlt } from 'react-icons/fa';
import IconLink from '@/app/_assets/svg/IconLink';
import { FiPlus } from 'react-icons/fi';

interface DocumentInfo {
  url: string;
  name: string;
  type: string;
}

interface SectionDocumentsProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  onRemoveDocumentWithId?: (id: number | string) => void;
}

export default function SectionDocuments({ form, setForm, onPrev, onNext, onRemoveDocumentWithId }: SectionDocumentsProps) {
  const [docInfos, setDocInfos] = useState<DocumentInfo[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  // Parse Google Drive link to get file info
  const parseGoogleDriveLink = async (url: string): Promise<DocumentInfo | null> => {
    try {
      // Check if it's a Google Drive link
      if (!url.includes('drive.google.com')) {
        return null;
      }

      // Extract file ID from various Google Drive URL formats
      let fileId = '';
      if (url.includes('/file/d/')) {
        fileId = url.split('/file/d/')[1].split('/')[0];
      } else if (url.includes('id=')) {
        fileId = url.split('id=')[1].split('&')[0];
      }

      if (!fileId) return null;

      // Get file metadata from Google Drive API
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType&key=${process.env.NEXT_PUBLIC_GOOGLE_API_KEY}`);
      const data = await response.json();

      if (!data.name) return null;

      // Get file extension from MIME type
      const mimeToExt: { [key: string]: string } = {
        'application/pdf': 'PDF',
        'image/jpeg': 'JPG',
        'image/png': 'PNG',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
        'application/msword': 'DOC'
      };
      const fileType = mimeToExt[data.mimeType] || 'FILE';

      return {
        url,
        name: data.name,
        type: fileType
      };
    } catch (error) {
      console.error('Error parsing Google Drive link:', error);
      return null;
    }
  };

  // Add new document
  const handleAddDocument = () => {
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[]), { url: '' }];
    setForm({ ...form, documents: newDocs });
    setDocInfos([...docInfos, { url: '', name: '', type: '' }]);
  };

  // Remove document by index
  const handleRemoveDocument = (idx: number) => {
    const doc = form.documents[idx] as { id?: number|string, url?: string };
    if (doc && typeof doc === 'object' && 'id' in doc && doc.id && onRemoveDocumentWithId) {
      onRemoveDocumentWithId(doc.id);
    }
    const newDocs = form.documents.filter((_, i) => i !== idx);
    const newDocInfos = docInfos.filter((_, i) => i !== idx);
    setForm({ ...form, documents: newDocs });
    setDocInfos(newDocInfos);
    // Clear error for removed document
    setErrors(errors.filter((_, i) => i !== idx));
  };

  // Update document link
  const handleDocumentChange = async (idx: number, value: string) => {
    const newDocs: DocumentType[] = [...(form.documents as DocumentType[])];
    const prevDoc = newDocs[idx] as { id?: number|string, url?: string };
    if (prevDoc && typeof prevDoc === 'object' && 'id' in prevDoc && prevDoc.id) {
      newDocs[idx] = { id: prevDoc.id, url: value };
    } else {
      newDocs[idx] = { url: value };
    }
    setForm({ ...form, documents: newDocs });

    // Clear error when user types
    const newErrors = [...errors];
    newErrors[idx] = '';
    setErrors(newErrors);

    // Try to parse Google Drive link
    const docInfo = await parseGoogleDriveLink(value);
    if (docInfo) {
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = docInfo;
      setDocInfos(newDocInfos);
    } else {
      const newDocInfos = [...docInfos];
      newDocInfos[idx] = { url: '', name: '', type: '' };
      setDocInfos(newDocInfos);
    }
  };

  // const validateForm = () => {
  //   const newErrors = form.documents.map(doc => 
  //     !doc || !doc.trim() ? 'Document link is required' : ''
  //   );
  //   setErrors(newErrors);
  //   return !newErrors.some(error => error);
  // };

  const handleNext = () => {
    // if (validateForm()) {
      // Create a new form object with the current values
      const updatedForm = {
        ...form,
        documents: form.documents.map(doc => doc || '')
      };
      
      // Update the form state
      setForm(updatedForm);
      
      // Pass the updated form to onNext
      onNext(updatedForm);
    // }
  };

  useEffect(() => {
    if (form.documents.length > 0 && docInfos.length === 0) {
      const tempParsedDocInfos = (form.documents as DocumentType[]).map(async (doc) => {
        const url = typeof doc === 'string' ? doc : doc?.url || '';
        return parseGoogleDriveLink(url);
      })
      Promise.all(tempParsedDocInfos).then((parsedDocInfos) => {
        const newDocInfos = parsedDocInfos.map((docInfo) => {
          if (docInfo) {
            return docInfo;
          }
          return { url: '', name: '', type: '' };
        });
        setDocInfos(newDocInfos);
      })
    }
  }, [form.documents])

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Documents</h2>
      {form.documents.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {(form.documents as DocumentType[]).map((doc, idx) => {
            const url = typeof doc === 'string' ? doc : doc?.url || '';
            return (
            <div key={idx} className="bg-[#F2F2F280] rounded-lg p-3">
              <div className="flex items-center justify-between">
                <Label className="text-[#222222] text-xs font-semibold mb-2">{`Document ${idx + 1}`} <span className="text-red-500">*</span></Label>
                <button type="button" className="cursor-pointer" onClick={() => handleRemoveDocument(idx)}>
                  <FaRegTrashAlt className="text-[#FF4C0D] text-sm" size={14} />
                </button>
              </div>
              <div className={`border rounded-lg px-4 py-2 ${errors[idx] ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white col-span-2 mb-2`}>
                <div className="w-5 h-5">
                  <IconLink />
                </div>
                <div className="w-full flex-1">
                  <Label className="text-[#6D6D6D] text-xs" htmlFor={`document-link-${idx}`}>Input Google Drive Link</Label>
                  <Input
                    id={`document-link-${idx}`}
                    name={`document-link-${idx}`}
                    placeholder="Input Google Drive Link"
                    value={url}
                    onChange={e => handleDocumentChange(idx, e.target.value)}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  />
                </div>
              </div>
              {errors[idx] && <p className="text-sm text-red-500 mt-1">{errors[idx]}</p>}
              {url && docInfos[idx] && (
                <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-[12px] bg-white col-span-2`}>
                  <div className="bg-[#00272C] rounded-lg p-2 w-[30px] h-[30px]">
                    <FaRegFolder className='text-white' size={14} />
                  </div>
                  <div className="w-full flex-1">
                    <Label className="text-[#222222] text-xs font-semibold" htmlFor="propertyManager">{docInfos[idx].name}</Label>
                    <Label className="text-[#6D6D6D] text-[10px]">{docInfos[idx].type}</Label>
                  </div>
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}
      <div className='flex'>
        <button
          type='button'
          className='flex items-center gap-2 text-[#00272C] text-sm font-semibold border border-[#00272C] rounded-lg px-4 py-2 w-auto cursor-pointer max-md:text-xs'
          onClick={handleAddDocument}
        >
          <FiPlus size={14} />Add Document
        </button>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={onPrev}>
          Previous
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={handleNext}>
          Next: Perks
        </button>
      </div>
    </form>
  )
}
