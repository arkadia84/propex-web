"use client";
import IconArea from "@/app/_assets/svg/IconArea";
import IconHouse from "@/app/_assets/svg/IconHouse";
import IconLink from "@/app/_assets/svg/IconLink";
import { Input } from "@/app/_components/Input";
import { InputNumber } from "@/app/_components/InputNumber";
import { Label } from "@/app/_components/Label";
import { SubmitButton } from "@/app/_components/property-owner/listings/SubmitButton";
import { QuillTextEditor } from "@/app/_components/quill/QuillTextEditor";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { SectionAboutPropertyProps } from "@/app/_types/property-owner-listing";
import { photoStorage } from "@/app/_utils/photoStorage";
import { hasQuillContent } from "@/app/_utils/quillUtils";
import { validateAboutProperty } from "@/app/_utils/validation";
import dynamic from "next/dynamic";
import React, { useEffect, useImperativeHandle, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FaRegTrashAlt } from "react-icons/fa";
import { IoBedOutline } from "react-icons/io5";
import { LuBath, LuImagePlus } from "react-icons/lu";

const Select = dynamic(() => import("@/app/_components/Select"), { ssr: false });

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const COUNTRIES_MAP: Record<
  string,
  {
    id: number;
    name: string;
  }
> = {
  "1": { id: 102, name: "Indonesia" },
  "2": { id: 215, name: "Thailand" },
};

export const INDONESIA_CITIES_MAP: Record<
  string,
  {
    countryId: number;
    provinceId: number;
    cityId: number;
    subdistrictId: number;
    lat: number;
    lng: number;
    label: string;
  }
> = {
  "5171": {
    countryId: 102,
    provinceId: 51,
    cityId: 5171,
    subdistrictId: 517101,
    lat: -8.7333,
    lng: 115.1667,
    label: "Bali, Indonesia",
  },
};

export const THAILAND_CITIES_MAP: Record<
  string,
  {
    countryId: number;
    provinceId: number;
    cityId: number;
    subdistrictId: number;
    lat: number;
    lng: number;
    label: string;
  }
> = {
  "9701": {
    countryId: 215,
    provinceId: 97,
    cityId: 9701,
    subdistrictId: 970101,
    lat: 13.7563,
    lng: 100.5018,
    label: "Bangkok, Thailand",
  },
  "9801": {
    countryId: 215,
    provinceId: 98,
    cityId: 9801,
    subdistrictId: 980101,
    lat: 12.9236,
    lng: 100.8825,
    label: "Pattaya, Thailand",
  },
  "9901": {
    countryId: 215,
    provinceId: 99,
    cityId: 9901,
    subdistrictId: 990101,
    lat: 7.8804,
    lng: 98.3923,
    label: "Phuket, Thailand",
  },
  "10001": {
    countryId: 215,
    provinceId: 100,
    cityId: 10001,
    subdistrictId: 1000101,
    lat: 12.6814,
    lng: 101.2816,
    label: "Rayong, Thailand",
  },
  "10101": {
    countryId: 215,
    provinceId: 101,
    cityId: 10101,
    subdistrictId: 1010101,
    lat: 12.5684,
    lng: 99.9577,
    label: "Hua Hin, Thailand",
  },
  "10201": {
    countryId: 215,
    provinceId: 102,
    cityId: 10201,
    subdistrictId: 1020101,
    lat: 18.7944,
    lng: 98.9687,
    label: "Chiang Mai, Thailand",
  },
};

const PhotoDropzone = ({
  idx,
  photo,
  draggedPhotoIdx,
  handleDropPhoto,
  handleDragStart,
  handleDropSlot,
  showError,
  disabled,
}: {
  idx: number;
  photo: File | { id: string | number; url: string } | null;
  draggedPhotoIdx: number | null;
  handleDropPhoto: (idx: number, files: File[]) => void;
  handleDragStart: (idx: number) => void;
  handleDropSlot: (idx: number) => void;
  showError: boolean;
  disabled?: boolean;
  handleDeletePhoto?: (idx: number) => void;
}) => {
  const [fileSizeError, setFileSizeError] = React.useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[], fileRejections) => {
      if (disabled) return;
      if (acceptedFiles && acceptedFiles[0]) {
        if (acceptedFiles[0].size > MAX_FILE_SIZE) {
          setFileSizeError("File size must be less than 10MB");
          return;
        }
        setFileSizeError(null);
        handleDropPhoto(idx, acceptedFiles);
      } else if (fileRejections && fileRejections.length > 0) {
        setFileSizeError("File size must be less than 10MB");
      }
    },
    accept: { "image/jpeg": [], "image/png": [], "image/jpg": [] },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
    noClick: disabled,
    noKeyboard: true,
    disabled: !!disabled,
  });

  const getPhotoUrl = (
    photo: File | { id: string | number; url: string } | string | null
  ): string | null => {
    if (!photo) return null;
    if (typeof photo === "string") {
      // Handle both URL and base64 strings
      if (photo.startsWith("data:image")) {
        return photo;
      }
      return photo;
    }

    if (photo instanceof File) {
      try {
        return URL.createObjectURL(photo);
      } catch (error) {
        console.error("Error creating object URL:", error);
        return null;
      }
    }

    if (typeof photo === "object" && photo !== null && "url" in photo) {
      return (photo as { id: string | number; url: string }).url;
    }
    return null;
  };

  const photoUrl = getPhotoUrl(photo);

  return (
    <div className="flex flex-col gap-2">
      <div
        {...getRootProps()}
        draggable={!!photo && !disabled}
        onDragStart={disabled ? undefined : () => handleDragStart(idx)}
        onDrop={disabled ? undefined : () => handleDropSlot(idx)}
        onDragOver={disabled ? undefined : (e) => e.preventDefault()}
        className={`relative flex h-[196px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-white ${isDragActive ? "bg-gray-100" : ""} ${showError && idx < 3 ? "border-red-500" : "border-[#CFD3D4]"} ${disabled ? "pointer-events-none opacity-60" : ""}`}
        style={{ opacity: draggedPhotoIdx === idx ? 0.5 : 1 }}
      >
        <input {...getInputProps()} disabled={disabled} />
        <label
          htmlFor={`photo-${idx}`}
          className={`flex h-full w-full cursor-pointer flex-col items-center justify-center ${disabled ? "cursor-not-allowed" : ""}`}
        >
          {photoUrl ? (
            <img
              src={photoUrl ?? photo}
              alt={`Photo ${idx + 1}`}
              className="h-full w-full rounded-lg object-cover"
            />
          ) : (
            <>
              <LuImagePlus className="text-[#6D6D6D]" size={24} />
              <span className="text-xs text-gray-400">
                {idx === 0 ? "Main Photo" : `Photo ${idx + 1}`}
              </span>
              <span className="text-xs text-gray-400">{idx < 3 ? "(Required)" : ""}</span>
              <span className="mt-1 text-[8px] text-gray-400 max-md:text-center">
                Max file size: 10MB
              </span>
            </>
          )}
        </label>
      </div>
      {fileSizeError && <span className="mt-1 text-xs text-red-500">{fileSizeError}</span>}
      {showError && idx < 3 && (
        <span className="mt-1 text-xs text-red-500">
          <span>{idx === 0 ? "Main Photo" : `Photo ${idx + 1}`}</span> is required
        </span>
      )}
    </div>
  );
};

const SectionAboutProperty: React.FC<SectionAboutPropertyProps> = ({
  form,
  setForm,
  draggedPhotoIdx,
  setDraggedPhotoIdx,
  onRemovePhotoWithId,
  onNext,
  errorLeaseDuration,
  setErrorLeaseDuration,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  ref,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const numberFields = ["bedroom", "bathroom", "area"];
    if (name === "leaseDuration" && typeof value === "string" && value.length > 0) {
      setErrorLeaseDuration("");
    }
    if (numberFields.includes(name)) {
      setForm({ ...form, [name]: Number(value) });
    } else {
      setForm({ ...form, [name]: value });
    }
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Handle Quill description change
  const handleDescriptionChange = (value: string) => {
    setForm({ ...form, description: value });
    setErrors((prev) => ({ ...prev, description: "" }));
  };

  const handlePhotoChange = async (idx: number, file: File | null) => {
    const newPhotos = [...form.photos];

    if (file) {
      try {
        // Store photo using the new utility
        await photoStorage.savePhotoWithFallback(`property_photo_${idx}`, file);
        // Update form state with file object
        newPhotos[idx] = file;
        setForm({ ...form, photos: newPhotos });
      } catch (error) {
        console.error("Error saving photo:", error);
        // Optionally show error toast
      }
    } else {
      // Remove photo
      try {
        await photoStorage.deletePhotoWithFallback(`property_photo_${idx}`);
        newPhotos[idx] = null;
        setForm({ ...form, photos: newPhotos });
      } catch (error) {
        console.error("Error deleting photo:", error);
      }
    }
  };

  const handleDropPhoto = (idx: number, files: File[]) => {
    if (files && files[0]) {
      handlePhotoChange(idx, files[0]);
    }
  };

  const handleRemovePhoto = (idx: number) => {
    if (disabledProps) return;
    const photoToRemove = form.photos[idx];
    console.log(photoToRemove, "photoToRemove");
    const newPhotos = [...form.photos];
    newPhotos[idx] = null;
    setForm({ ...form, photos: newPhotos });
    if (
      onRemovePhotoWithId &&
      photoToRemove &&
      typeof (photoToRemove as { id: string | number; url: string }).id !== "undefined"
    ) {
      const id = (photoToRemove as { id: string | number; url: string }).id;
      console.log(id, "id");
      onRemovePhotoWithId(id);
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

  const validateForm = () => {
    // Custom validation for Quill content
    const formToValidate = {
      ...form,
      description: hasQuillContent(form.description) ? form.description : "",
    };

    const result = validateAboutProperty(formToValidate);
    if (!result.success) {
      setErrors(result.errors);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateForm()) {
      onNext();
    }
  };

  const [ismounted, setIsmounted] = useState(false);

  useEffect(() => {
    setIsmounted(true);
  }, []);

  // Add function to load photos from storage
  const loadPhotosFromStorage = async () => {
    const loadedPhotos = [...form.photos];
    for (let i = 0; i < 7; i++) {
      try {
        const hasStoredPhoto = await photoStorage.hasPhoto(`property_photo_${i}`);
        if (hasStoredPhoto) {
          const storedPhoto = await photoStorage.getPhotoWithFallback(`property_photo_${i}`);
          if (storedPhoto) {
            loadedPhotos[i] = storedPhoto;
          }
        } else if (form.photos[i] && typeof form.photos[i] === "string") {
          // JANGAN fetch dan konversi ke File, cukup simpan string URL
          loadedPhotos[i] = form.photos[i];
        }
      } catch (error) {
        console.error(`Error loading photo ${i}:`, error);
      }
    }
    setForm({ ...form, photos: loadedPhotos });
  };

  // Add useEffect to load photos when component mounts
  useEffect(() => {
    loadPhotosFromStorage();
  }, []);

  useImperativeHandle(ref, () => {
    return {
      validateForm: validateForm,
    };
  });

  if (!ismounted) return <>Loading...</>;

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">About the property</h2>
      <div>
        <div
          className={`rounded-lg border px-4 py-2 ${errors.propertyType ? "border-red-500" : "border-[#D9DFDF]"} relative flex w-full items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
        >
          <div className="h-5 w-5">
            <IconHouse color="#6D6D6D" />
          </div>
          <div className="w-full flex-1">
            <Label className="text-xs text-[#6D6D6D]" htmlFor="propertyType">
              Property Type <span className="text-red-500">*</span>
            </Label>
            <Select
              value={
                form.propertyType !== undefined && form.propertyType !== null
                  ? String(form.propertyType)
                  : undefined
              }
              onChange={
                disabledProps
                  ? () => {}
                  : (value: string | number) => {
                      setForm({ ...form, propertyType: Number(value) });
                      setErrors((prev) => ({ ...prev, propertyType: "" }));
                    }
              }
              options={[
                { value: "1", label: "Villa" },
                { value: "2", label: "Apartment" },
                { value: "3", label: "Hotel" },
                { value: "5", label: "Land" },
                { value: "4", label: "Yacht (Coming soon)", disabled: true },
              ]}
              placeholder="Select Property Type"
              classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              className="w-full"
              disabled={disabledProps}
            />
          </div>
        </div>
        {errors.propertyType && <p className="mt-1 text-sm text-red-500">{errors.propertyType}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div>
            <div
              className={`rounded-lg border px-4 py-2 ${errors.countryId ? "border-red-500" : "border-[#D9DFDF]"} relative flex w-full items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="countryId">
                  Country <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={form.countryId ? String(form.countryId) : undefined}
                  onChange={
                    disabledProps
                      ? () => {}
                      : (value: string | number) => {
                          const newCountryId = Number(value);
                          // Reset city-related fields when country changes
                          setForm({
                            ...form,
                            countryId: newCountryId,
                            cityId: undefined,
                            provinceId: undefined,
                            subdistrictId: undefined,
                            city: "",
                          });
                          setErrors((prev) => ({ ...prev, countryId: "" }));
                        }
                  }
                  options={[
                    { value: "102", label: "Indonesia" },
                    { value: "215", label: "Thailand" },
                  ]}
                  placeholder="Select Country"
                  classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  className="w-full"
                  disabled={disabledProps}
                />
              </div>
            </div>
            {errors.countryId && <p className="mt-1 text-sm text-red-500">{errors.countryId}</p>}
          </div>
        </div>

        <div>
          <div>
            <div
              className={`rounded-lg border px-4 py-2 ${errors.cityId ? "border-red-500" : "border-[#D9DFDF]"} relative flex w-full items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="cityId">
                  City <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={form.cityId ? String(form.cityId) : undefined}
                  onChange={
                    disabledProps
                      ? () => {}
                      : (value: string | number) => {
                          const cityKey = String(value);
                          // Get city data from the appropriate map based on selected country
                          const citiesMap =
                            form.countryId === 102 ? INDONESIA_CITIES_MAP : THAILAND_CITIES_MAP;
                          const cityData = citiesMap[cityKey];
                          if (cityData) {
                            setForm({
                              ...form,
                              city: cityData.label,
                              countryId: cityData.countryId,
                              provinceId: cityData.provinceId,
                              cityId: cityData.cityId,
                              subdistrictId: cityData.subdistrictId,
                              location: {
                                lat: cityData.lat,
                                lng: cityData.lng,
                              },
                            });
                          }
                          setErrors((prev) => ({ ...prev, cityId: "" }));
                        }
                  }
                  options={
                    form.countryId === 102
                      ? Object.entries(INDONESIA_CITIES_MAP).map(([key, city]) => ({
                          value: key,
                          label: city.label.replace(", Indonesia", ""),
                        }))
                      : form.countryId === 215
                        ? Object.entries(THAILAND_CITIES_MAP).map(([key, city]) => ({
                            value: key,
                            label: city.label.replace(", Thailand", ""),
                          }))
                        : []
                  }
                  placeholder={form.countryId ? "Select City" : "Select Country First"}
                  classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  className="w-full"
                  disabled={disabledProps || !form.countryId}
                />
              </div>
            </div>
            {errors.cityId && <p className="mt-1 text-sm text-red-500">{errors.cityId}</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.leaseType ? "border-red-500" : "border-[#D9DFDF]"} relative flex w-full items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="leaseType">
                Lease Type <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.leaseType}
                onChange={
                  disabledProps
                    ? () => {}
                    : (value: string | number) => {
                        setForm({ ...form, leaseType: value as string });
                        setErrors((prev) => ({ ...prev, leaseType: "" }));
                        if (value === "freehold") {
                          setErrorLeaseDuration("");
                        }
                      }
                }
                options={[
                  { value: "freehold", label: "Freehold" },
                  { value: "leasehold", label: "Leasehold" },
                ]}
                placeholder="Select Lease Type"
                classNameSelect="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                className="w-full"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.leaseType && <p className="mt-1 text-sm text-red-500">{errors.leaseType}</p>}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.leaseDuration ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs whitespace-nowrap text-[#6D6D6D]" htmlFor="leaseDuration">
                Lease Duration (Years){" "}
                {form.leaseType === "leasehold" ? <span className="text-red-500">*</span> : ""}
              </Label>
              <InputNumber
                id="leaseDuration"
                name="leaseDuration"
                placeholder="0"
                value={form.leaseDuration}
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {(errorLeaseDuration || errors.leaseDuration) && (
            <p className="mt-1 text-sm text-red-500">
              {errorLeaseDuration || errors.leaseDuration}
            </p>
          )}
        </div>
        <div className="col-span-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.propertyName ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="propertyName">
                Property Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="propertyName"
                name="propertyName"
                placeholder="Input Property Name"
                value={form.propertyName}
                onChange={handleInputChange}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.propertyName && (
            <p className="mt-1 text-sm text-red-500">{errors.propertyName}</p>
          )}
        </div>
        <div className="col-span-2">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.description ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <QuillTextEditor
                value={form.description}
                onChange={handleDescriptionChange}
                placeholder="Input Property Description"
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
                error={!!errors.description}
              />
            </div>
          </div>
          {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-4 md:grid-cols-3">
        <div className="col-span-3 grid w-full grid-cols-2 gap-4 md:col-span-2">
          <div className="w-full">
            <div
              className={`w-full rounded-lg border px-4 py-2 ${errors.bedroom ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white max-lg:gap-1 ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="h-5 w-5">
                <IoBedOutline color="#6D6D6D" size={18} />
              </div>
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="bedroom">
                  Bedroom
                </Label>
                <InputNumber
                  id="bedroom"
                  name="bedroom"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.bedroom || 0)))}
                  onChange={handleInputChange}
                  min={0}
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  disabled={disabledProps}
                />
              </div>
            </div>
            {errors.bedroom && <p className="mt-1 text-sm text-red-500">{errors.bedroom}</p>}
          </div>
          <div className="w-full">
            <div
              className={`w-full rounded-lg border px-4 py-2 ${errors.bathroom ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white max-lg:gap-1 ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="h-5 w-5">
                <LuBath color="#6D6D6D" size={18} />
              </div>
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="bathroom">
                  Bathroom
                </Label>
                <InputNumber
                  id="bathroom"
                  name="bathroom"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.bathroom || 0)))}
                  onChange={handleInputChange}
                  min={0}
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  disabled={disabledProps}
                />
              </div>
            </div>
            {errors.bathroom && <p className="mt-1 text-sm text-red-500">{errors.bathroom}</p>}
          </div>
        </div>
        <div className="col-span-3 w-full md:col-span-1">
          <div
            className={`rounded-lg border px-4 py-2 ${errors.area ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white max-lg:gap-1 ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="h-5 w-5">
              <IconArea />
            </div>
            <div className="w-full flex-1">
              <Label className="text-xs whitespace-nowrap text-[#6D6D6D]" htmlFor="area">
                Area (m²) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="area"
                name="area"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.area || 0)))}
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.area && <p className="mt-1 text-sm text-red-500">{errors.area}</p>}
        </div>
        <div
          className={`col-span-3 flex items-center gap-4 rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${disabledProps ? "opacity-60" : ""}`}
        >
          <div className="h-5 w-5">
            <IconLink />
          </div>
          <div className="w-full flex-1">
            <Label className="text-xs text-[#6D6D6D]" htmlFor="airbnbLink">
              Website Link
            </Label>
            <Input
              id="airbnbLink"
              name="airbnbLink"
              placeholder="Input Website Link"
              value={form.airbnbLink}
              onChange={handleInputChange}
              className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
              disabled={disabledProps}
            />
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div>
        <label className="mb-2 block text-sm font-medium">Photo</label>
        <div className="space-y-4">
          {/* First row: Main Photo, Photo 2, Photo 3 (required) */}
          <div className="grid grid-cols-3 gap-[10px]">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="relative">
                <button
                  type="button"
                  className={`absolute top-3 right-3 z-20 cursor-pointer rounded-lg bg-white p-2 transition-all duration-300 hover:bg-[#D9D9D9] ${disabledProps ? "cursor-not-allowed opacity-60" : ""} ${form.photos[idx] ? "block" : "hidden"}`}
                  onClick={disabledProps ? undefined : () => handleRemovePhoto(idx)}
                  disabled={disabledProps}
                >
                  <FaRegTrashAlt className="text-sm text-[#FF4C0D]" size={14} />
                </button>
                <PhotoDropzone
                  key={idx}
                  idx={idx}
                  photo={form.photos[idx]}
                  draggedPhotoIdx={draggedPhotoIdx}
                  handleDropPhoto={handleDropPhoto}
                  handleDragStart={handleDragStart}
                  handleDropSlot={handleDropSlot}
                  showError={!!errors.photos && !form.photos[idx]}
                  disabled={disabledProps}
                />
              </div>
            ))}
          </div>
          {/* Second row: Photo 4-7 */}
          <div className="grid grid-cols-4 gap-[10px]">
            {[3, 4, 5, 6].map((idx) => (
              <div key={idx} className="relative">
                <button
                  type="button"
                  className={`absolute top-3 right-3 z-20 cursor-pointer rounded-lg bg-white p-2 transition-all duration-300 hover:bg-[#D9D9D9] ${disabledProps ? "cursor-not-allowed opacity-60" : ""} ${form.photos[idx] ? "block" : "hidden"}`}
                  onClick={disabledProps ? undefined : () => handleRemovePhoto(idx)}
                  disabled={disabledProps}
                >
                  <FaRegTrashAlt className="text-sm text-[#FF4C0D]" size={14} />
                </button>
                <PhotoDropzone
                  idx={idx}
                  photo={form.photos[idx]}
                  draggedPhotoIdx={draggedPhotoIdx}
                  handleDropPhoto={handleDropPhoto}
                  handleDragStart={handleDragStart}
                  handleDropSlot={handleDropSlot}
                  showError={false}
                  disabled={disabledProps}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <SubmitButton
        isDraft={!!isDraft}
        isLoading={isLoading}
        handleSaveAsDraft={handleSaveAsDraft}
        handleNext={handleNext}
        steps={1}
      />
    </form>
  );
};

export default SectionAboutProperty;

