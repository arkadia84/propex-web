import React, { useImperativeHandle, useState } from "react";
import { Label } from "../../Label";
import { Input } from "../../Input";
import { ImperativeRef, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validateContacts } from "@/app/_utils/validation";

interface SectionContactsProps {
  ref: React.RefObject<ImperativeRef | null>;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

export default function SectionContacts({
  form,
  setForm,
  onPrev,
  onNext,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  ref,
}: SectionContactsProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    if (disabledProps) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const result = validateContacts(form);
    if (!result.success) {
      setErrors(result.errors);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!disabledProps) {
      const result = validateForm();
      if (!result) {
        return;
      }
    }
    onNext(form);
  };

  useImperativeHandle(ref, () => {
    return {
      validateForm: validateForm,
    };
  });

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Contacts</h2>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.propertyManager ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="propertyManager">
                Property Manager <span className="text-red-500">*</span>
              </Label>
              <Input
                id="propertyManager"
                name="propertyManager"
                placeholder="Input Property Manager"
                value={form.propertyManager || ""}
                onChange={handleInputChange}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.propertyManager && (
            <p className="mt-1 text-sm text-red-500">{errors.propertyManager}</p>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.notary ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="notary">
                Notary <span className="text-red-500">*</span>
              </Label>
              <Input
                id="notary"
                name="notary"
                placeholder="Input Notary"
                value={form.notary || ""}
                onChange={handleInputChange}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.notary && <p className="mt-1 text-sm text-red-500">{errors.notary}</p>}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.realtor ? "border-red-500" : "border-[#D9DFDF]"} col-span-2 flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="realtor">
                Property Owner <span className="text-red-500">*</span>
              </Label>
              <Input
                id="realtor"
                name="realtor"
                placeholder="Input Property Owner"
                value={form.realtor || ""}
                onChange={handleInputChange}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.realtor && <p className="mt-1 text-sm text-red-500">{errors.realtor}</p>}
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          className={`cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
          onClick={onPrev}
        >
          Previous
        </button>
        <div className="flex gap-2">
          {isDraft && (
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs"
              onClick={handleSaveAsDraft}
              disabled={isLoading}
            >
              {isLoading ? "Saving..." : "Save as draft"}
            </button>
          )}
          <button
            type="button"
            className={`cursor-pointer rounded-xl bg-[#00272C] px-6 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
            onClick={handleNext}
          >
            Next: Documents
          </button>
        </div>
      </div>
    </form>
  );
}
