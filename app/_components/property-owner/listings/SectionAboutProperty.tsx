"use client"
import React, { useEffect, useState } from 'react';
import { Input } from '@/app/_components/Input';
import { InputNumber } from '@/app/_components/InputNumber';
import { TextArea } from '@/app/_components/TextArea';
import { Label } from '@/app/_components/Label';
import IconHouse from '@/app/_assets/svg/IconHouse';
import { IoIosArrowUp, IoIosArrowDown } from 'react-icons/io';
import IconLink from '@/app/_assets/svg/IconLink';
import { IoBedOutline } from 'react-icons/io5';
import { LuBath, LuImagePlus } from 'react-icons/lu';
import IconArea from '@/app/_assets/svg/IconArea';
import { useDropzone } from 'react-dropzone';
import { SectionAboutPropertyProps } from '@/app/_types/property-owner-listing';
import dynamic from 'next/dynamic';

const Select = dynamic(() => import('@/app/_components/Select'), { ssr: false });

const PhotoDropzone = ({
  idx,
  photo,
  draggedPhotoIdx,
  handleDropPhoto,
  handleDragStart,
  handleDropSlot,
  showError,
}: {
  idx: number;
  photo: File | string | null;
  draggedPhotoIdx: number | null;
  handleDropPhoto: (idx: number, files: File[]) => void;
  handleDragStart: (idx: number) => void;
  handleDropSlot: (idx: number) => void;
  showError: boolean;
}) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[]) => handleDropPhoto(idx, acceptedFiles),
    accept: { 'image/jpeg': [], 'image/png': [], 'image/jpg': [] },
    maxFiles: 1,
    noClick: false,
    noKeyboard: true,
  });

  const getPhotoUrl = (photo: File | string | null): string | null => {
    if (!photo) return null;
    if (typeof photo === 'string') return photo;
    if (photo instanceof File) {
      try {
        return URL.createObjectURL(photo);
      } catch (error) {
        console.error('Error creating object URL:', error);
        return null;
      }
    }
    return null;
  };

  const photoUrl = getPhotoUrl(photo);

  return (
    <div
      {...getRootProps()}
      draggable={!!photo}
      onDragStart={() => handleDragStart(idx)}
      onDrop={() => handleDropSlot(idx)}
      onDragOver={(e) => e.preventDefault()}
      className={`border border-dashed rounded-lg flex flex-col items-center justify-center h-[196px] cursor-pointer bg-white relative ${isDragActive ? 'bg-gray-100' : ''} ${showError && idx < 3 ? 'border-red-500' : 'border-[#CFD3D4]'}`}
      style={{ opacity: draggedPhotoIdx === idx ? 0.5 : 1 }}
    >
      <input {...getInputProps()} />
      <label htmlFor={`photo-${idx}`} className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
        {photoUrl ? (
          <img src={photoUrl} alt={`Photo ${idx + 1}`} className="object-cover w-full h-full rounded-lg" />
        ) : (
          <>
            <LuImagePlus className="text-[#6D6D6D]" size={24} />
            <span className="text-xs text-gray-400">{idx === 0 ? 'Main Photo' : idx < 3 ? `Photo ${idx + 1}` : `Photo ${idx + 1}`}</span>
            <span className="text-xs text-gray-400">{idx === 0 ? '(Required)' : idx < 3 ? `(Required)` : ""}</span>
          </>
        )}
      </label>
    </div>
  );
};

const SectionAboutProperty: React.FC<SectionAboutPropertyProps> = ({ form, setForm, draggedPhotoIdx, setDraggedPhotoIdx, onNext }) => {
  const [errors, setErrors] = useState({
    propertyType: '',
    leaseType: '',
    leaseDuration: '',
    propertyName: '',
    description: '',
    bedroom: '',
    bathroom: '',
    area: '',
    photos: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Clear error when user types
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePhotoChange = (idx: number, file: File | null) => {
    const newPhotos = [...form.photos];
    
    if (file) {
      // Convert file to base64 for localStorage
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64String = e.target?.result as string;
        // Store in localStorage with unique key
        localStorage.setItem(`property_photo_${idx}`, base64String);
        // Update form state with file object
        newPhotos[idx] = file;
        setForm({ ...form, photos: newPhotos });
      };
      reader.readAsDataURL(file);
    } else {
      // Remove from localStorage if file is null
      localStorage.removeItem(`property_photo_${idx}`);
      newPhotos[idx] = null;
      setForm({ ...form, photos: newPhotos });
    }
  };

  const handleDropPhoto = (idx: number, files: File[]) => {
    if (files && files[0]) {
      handlePhotoChange(idx, files[0]);
    }
  };

  const handleDragStart = (idx: number) => setDraggedPhotoIdx(idx);

  const handleDropSlot = (idx: number) => {
    if (draggedPhotoIdx !== null && draggedPhotoIdx !== idx) {
      const newPhotos = [...form.photos];
      const temp = newPhotos[idx];
      newPhotos[idx] = newPhotos[draggedPhotoIdx];
      newPhotos[draggedPhotoIdx] = temp;
      setForm({ ...form, photos: newPhotos });
    }
    setDraggedPhotoIdx(null);
  };

  // const validateForm = () => {
  //   const newErrors = {
  //     propertyType: !form.propertyType ? 'Property type is required' : '',
  //     leaseType: !form.leaseType ? 'Lease type is required' : '',
  //     leaseDuration: form.leaseType === 'leasehold' && !form.leaseDuration ? 'Lease duration is required for leasehold properties' : '',
  //     propertyName: !form.propertyName ? 'Property name is required' : '',
  //     description: !form.description ? 'Description is required' : '',
  //     bedroom: !form.bedroom ? 'Number of bedrooms is required' : '',
  //     bathroom: !form.bathroom ? 'Number of bathrooms is required' : '',
  //     area: !form.area ? 'Property area is required' : '',
  //     photos: !form.photos.slice(0, 3).every(photo => photo !== null) ? 'Main Photo, Photo 2 and Photo 3 are required' : ''
  //   };

  //   setErrors(newErrors);
  //   return !Object.values(newErrors).some(error => error);
  // };

  const handleNext = () => {
    // if (validateForm()) {
      onNext();
    // }
  };
  
  const [ismounted, setIsmounted] = useState(false);

  useEffect(() => {
    setIsmounted(true);
  }, []);

  // Add function to load photos from localStorage
  const loadPhotosFromStorage = () => {
    const loadedPhotos = [...form.photos];
    for (let i = 0; i < 7; i++) {
      const storedPhoto = localStorage.getItem(`property_photo_${i}`);
      if (storedPhoto) {
        // Convert base64 to File object
        fetch(storedPhoto)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], `photo_${i}.jpg`, { type: 'image/jpeg' });
            loadedPhotos[i] = file;
            setForm({ ...form, photos: loadedPhotos });
          });
      }
    }
  };

  // Add useEffect to load photos when component mounts
  useEffect(() => {
    loadPhotosFromStorage();
  }, []);

  if (!ismounted) return <>Loading...</>;

  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">About the property</h2>
      <div className={`border rounded-lg px-4 py-2 ${errors.propertyType ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white relative w-full`}>
        <div className="w-5 h-5">
          <IconHouse color="#6D6D6D" />
        </div>
        <div className="w-full flex-1">
          <Label className="text-[#6D6D6D] text-xs" htmlFor="propertyType">Property Type <span className="text-red-500">*</span></Label>
          <Select
            value={form.propertyType}
            onChange={(value: string | number) => {
              setForm({ ...form, propertyType: value as string });
              setErrors(prev => ({ ...prev, propertyType: '' }));
            }}
            options={[
              { value: 'hotel', label: 'Hotel' },
              { value: 'apartment', label: 'Apartment' },
              { value: 'villa', label: 'Villa' },
              { value: 'yacht', label: 'Yacht (Coming soon)', disabled: true },
              { value: 'island', label: 'Island (Coming soon)', disabled: true },
            ]}
            placeholder="Select Property Type"
            classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            className="w-full"
          />
        </div>
      </div>
      {errors.propertyType && <p className="text-sm text-red-500 mt-1">{errors.propertyType}</p>}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.leaseType ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white relative w-full`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="leaseType">Lease Type <span className="text-red-500">*</span></Label>
              <Select
                value={form.leaseType}
                onChange={(value: string | number) => {
                  setForm({ ...form, leaseType: value as string });
                  setErrors(prev => ({ ...prev, leaseType: '' }));
                }}
                options={[
                  { value: 'freehold', label: 'Freehold' },
                  { value: 'leasehold', label: 'Leasehold' },
                ]}
                placeholder="Select Lease Type"
                classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                className="w-full"
              />
            </div>
          </div>
          {errors.leaseType && <p className="text-sm text-red-500 mt-1">{errors.leaseType}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.leaseDuration ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs whitespace-nowrap" htmlFor="leaseDuration">Lease Duration (Years)</Label>
              <InputNumber
                id="leaseDuration"
                name="leaseDuration"
                placeholder="0"
                value={form.leaseDuration}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px] max-md:hidden">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, leaseDuration: String(Number(form.leaseDuration ?? 0) + 1) })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, leaseDuration: String(Math.max(0, Number(form.leaseDuration ?? 0) - 1)) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.leaseDuration && <p className="text-sm text-red-500 mt-1">{errors.leaseDuration}</p>}
        </div>
        <div className="col-span-2">
          <div className={`border rounded-lg px-4 py-2 ${errors.propertyName ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="propertyName">Property Name <span className="text-red-500">*</span></Label>
              <Input
                id="propertyName"
                name="propertyName"
                placeholder="Input Property Name"
                value={form.propertyName}
                onChange={handleInputChange}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
          </div>
          {errors.propertyName && <p className="text-sm text-red-500 mt-1">{errors.propertyName}</p>}
        </div>
        <div className="col-span-2">
          <div className={`border rounded-lg px-4 py-2 ${errors.description ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="description">Description <span className="text-red-500">*</span></Label>
              <TextArea
                id="description"
                name="description"
                placeholder='Input Property Description'
                value={form.description}
                onChange={handleInputChange}
                rows={3}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
          </div>
          {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.bedroom ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 max-md:gap-2 bg-white`}>
            <div className="w-5 h-5">
              <IoBedOutline color="#6D6D6D" size={18} />
            </div>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="bedroom">Bedroom <span className="text-red-500">*</span></Label>
              <InputNumber
                id="bedroom"
                name="bedroom"
                placeholder='0'
                value={form.bedroom}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, bedroom: Number(form.bedroom ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, bedroom: Math.max(0, Number(form.bedroom ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.bedroom && <p className="text-sm text-red-500 mt-1">{errors.bedroom}</p>}
        </div>
        <div>
          <div className={`border rounded-lg px-4 py-2 ${errors.bathroom ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 max-md:gap-2 bg-white`}>
            <div className="w-5 h-5">
              <LuBath color="#6D6D6D" size={18} />
            </div>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="bathroom">Bathroom <span className="text-red-500">*</span></Label>
              <InputNumber
                id="bathroom"
                name="bathroom"
                placeholder='0'
                value={form.bathroom}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, bathroom: Number(form.bathroom ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, bathroom: Math.max(0, Number(form.bathroom ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.bathroom && <p className="text-sm text-red-500 mt-1">{errors.bathroom}</p>}
        </div>
        <div className="col-span-2 md:col-span-1">
          <div className={`border rounded-lg px-4 py-2 ${errors.area ? 'border-red-500' : 'border-[#D9DFDF]'} flex items-center gap-4 bg-white`}>
            <div className="w-5 h-5">
              <IconArea />
            </div>
            <div className="w-full flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="area">Area (m²) <span className="text-red-500">*</span></Label>
              <InputNumber
                id="area"
                name="area"
                placeholder='0'
                value={form.area}
                onChange={handleInputChange}
                min={0}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, area: Number(form.area ?? 0) + 1 })}
              >
                <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px] max-md:px-0 max-md:bg-transparent max-md:py-0"
                onClick={() => setForm({ ...form, area: Math.max(0, Number(form.area ?? 0) - 1) })}
              >
                <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.area && <p className="text-sm text-red-500 mt-1">{errors.area}</p>}
        </div>
        <div className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white col-span-3`}>
          <div className="w-5 h-5">
            <IconLink />
          </div>
          <div className="w-full flex-1">
            <Label className="text-[#6D6D6D] text-xs" htmlFor="airbnbLink">Airbnb Listing Link</Label>
            <Input
              id="airbnbLink"
              name="airbnbLink"
              placeholder='Input Airbnb Link'
              value={form.airbnbLink}
              onChange={handleInputChange}
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            />
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div>
        <label className="block text-sm font-medium mb-2">Photo</label>
        {errors.photos && <p className="text-sm text-red-500 mb-4">{errors.photos}</p>}
        <div className="space-y-4">
          {/* First row: Main Photo, Photo 2, Photo 3 (required) */}
          <div className="grid grid-cols-3 gap-[10px]">
            {[0, 1, 2].map((idx) => (
              <PhotoDropzone
                key={idx}
                idx={idx}
                photo={form.photos[idx]}
                draggedPhotoIdx={draggedPhotoIdx}
                handleDropPhoto={handleDropPhoto}
                handleDragStart={handleDragStart}
                handleDropSlot={handleDropSlot}
                showError={!!errors.photos}
              />
            ))}
          </div>
          {/* Second row: Photo 4-7 */}
          <div className="grid grid-cols-4 gap-[10px]">
            {[3, 4, 5, 6].map((idx) => (
              <PhotoDropzone
                key={idx}
                idx={idx}
                photo={form.photos[idx]}
                draggedPhotoIdx={draggedPhotoIdx}
                handleDropPhoto={handleDropPhoto}
                handleDragStart={handleDragStart}
                handleDropSlot={handleDropSlot}
                showError={false}
              />
            ))}
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button
          type="button"
          className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs"
          disabled
        >
          Previous
        </button>
        <button
          type="button"
          className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs"
          onClick={handleNext}
        >
          Next: Location
        </button>
      </div>
    </form>
  );
};

export default SectionAboutProperty; 