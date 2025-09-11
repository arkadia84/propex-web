import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { ImperativeRef, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validatePerks } from "@/app/_utils/validation";
import { useImperativeHandle, useState } from "react";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { InputNumber } from "../../InputNumber";
import { Label } from "../../Label";
import { TextArea } from "../../TextArea";

interface SectionPerksProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: () => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
  onRemovePerkWithId?: (id: string | number) => void;
  ref: React.RefObject<ImperativeRef | null>;
}

interface PerkErrors {
  minToken?: string;
  maxToken?: string;
  description?: string;
}

export default function SectionPerks({
  form,
  setForm,
  onPrev,
  onNext,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  onRemovePerkWithId,
  ref,
}: SectionPerksProps) {
  const [errors, setErrors] = useState<PerkErrors[]>([]);

  // Add new perk
  const handleAddPerk = () => {
    if (disabledProps) return;
    setForm({
      ...form,
      perks: [...form.perks, { minToken: 0, maxToken: 0, description: "", id: null }],
    });
    setErrors([...errors, {}]);
  };

  // Remove perk by index
  const handleRemovePerk = (idx: number) => {
    if (disabledProps) return;
    const newPerks = form.perks.filter((_, i) => i !== idx);
    const newErrors = errors.filter((_, i) => i !== idx);
    setForm({ ...form, perks: newPerks });
    if (onRemovePerkWithId && form.perks[idx]?.id) {
      onRemovePerkWithId(form.perks[idx].id);
    }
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

  const validateForm = () => {
    const result = validatePerks(form);
    if (!result.success) {
      // Convert error object to PerkErrors[]
      const errorArr: PerkErrors[] = form.perks.map((_, idx) => result.errors[idx] || {});
      setErrors(errorArr);
      return false;
    }
    return true;
  };

  // Handle next with validation
  const handleNext = () => {
    if (disabledProps) {
      onNext();
      return;
    }
    if (!validateForm()) {
      return;
    }

    setErrors([]);
    onNext();
  };

  useImperativeHandle(ref, () => {
    return {
      validateForm: validateForm,
    };
  });

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Perks</h2>
      {form.perks.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {form.perks.map((perk, idx) => (
            <div
              key={idx}
              className={`grid grid-cols-2 gap-4 rounded-lg bg-[#F2F2F280] p-3 ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="col-span-2 flex items-center justify-between">
                <Label className="mb-2 text-xs font-semibold text-[#222222]">{`Perks ${idx + 1}`}</Label>
                <button
                  type="button"
                  className={`cursor-pointer ${disabledProps ? "cursor-not-allowed opacity-60" : ""}`}
                  onClick={disabledProps ? undefined : () => handleRemovePerk(idx)}
                  disabled={disabledProps}
                >
                  <FaRegTrashAlt className="text-sm text-[#FF4C0D]" size={14} />
                </button>
              </div>
              <div
                className={`flex items-center gap-4 rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${errors[idx]?.minToken ? "border-red-500" : ""} ${disabledProps ? "opacity-60" : ""}`}
              >
                <div className="w-full flex-1">
                  <Label className="text-xs text-[#6D6D6D]" htmlFor={`minToken-${idx}`}>
                    Minimum Token (%)
                  </Label>
                  <InputNumber
                    id={`minToken-${idx}`}
                    name={`minToken-${idx}`}
                    placeholder="0"
                    value={formatNumber(parseFormattedNumber(String(perk.minToken || 0)))}
                    onChange={
                      disabledProps
                        ? () => {}
                        : (e) => handlePerkChange(idx, "minToken", e.target.value)
                    }
                    min={0}
                    max={100}
                    className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.minToken && (
                    <span className="text-xs text-red-500">{errors[idx].minToken}</span>
                  )}
                </div>
              </div>
              <div
                className={`flex items-center gap-4 rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${errors[idx]?.maxToken ? "border-red-500" : ""} ${disabledProps ? "opacity-60" : ""}`}
              >
                <div className="w-full flex-1">
                  <Label className="text-xs text-[#6D6D6D]" htmlFor={`maxToken-${idx}`}>
                    Maximum Token (%)
                  </Label>
                  <InputNumber
                    id={`maxToken-${idx}`}
                    name={`maxToken-${idx}`}
                    placeholder="0"
                    value={formatNumber(parseFormattedNumber(String(perk.maxToken || 0)))}
                    onChange={
                      disabledProps
                        ? () => {}
                        : (e) => handlePerkChange(idx, "maxToken", e.target.value)
                    }
                    min={0}
                    max={100}
                    className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.maxToken && (
                    <span className="text-xs text-red-500">{errors[idx].maxToken}</span>
                  )}
                </div>
              </div>
              <div
                className={`col-span-2 flex items-center gap-4 rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${errors[idx]?.description ? "border-red-500" : ""} ${disabledProps ? "opacity-60" : ""}`}
              >
                <div className="w-full flex-1">
                  <Label className="text-xs text-[#6D6D6D]" htmlFor={`perks-description-${idx}`}>
                    Perks Description
                  </Label>
                  <TextArea
                    id={`perks-description-${idx}`}
                    name={`perks-description-${idx}`}
                    placeholder="Input Perks Description"
                    value={perk.description}
                    onChange={
                      disabledProps
                        ? () => {}
                        : (e) => handlePerkChange(idx, "description", e.target.value)
                    }
                    rows={3}
                    className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                    disabled={disabledProps}
                  />
                  {errors[idx]?.description && (
                    <span className="text-xs text-red-500">{errors[idx].description}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex">
        <button
          type="button"
          className={`flex w-auto cursor-pointer items-center gap-2 rounded-lg border border-[#00272C] px-4 py-2 text-sm font-semibold text-[#00272C] disabled:cursor-not-allowed disabled:opacity-60`}
          onClick={disabledProps ? undefined : handleAddPerk}
          disabled={disabledProps}
        >
          <FiPlus size={14} />
          Add Perks
        </button>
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
            Next: Performance
          </button>
        </div>
      </div>
    </form>
  );
}
