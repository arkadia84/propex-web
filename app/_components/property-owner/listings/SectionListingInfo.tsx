import { InfoIcon } from "@/app/_components/Icons";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { ImperativeRef, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validateListingInfo } from "@/app/_utils/validation";
import { AnimatePresence, motion } from "framer-motion";
import React, { useImperativeHandle, useState } from "react";
import { InputNumber } from "../../ui/InputNumber";
import { Label } from "../../ui/Label";
import { SubmitButton } from "@/app/_components/property-owner/listings/SubmitButton";

interface SectionListingInfoProps {
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  minimumRaise?: number;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
  ref: React.RefObject<ImperativeRef | null>;
}

export default function SectionListingInfo({
  form,
  setForm,
  onPrev,
  onNext,
  disabledProps,
  minimumRaise,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  ref,
}: SectionListingInfoProps) {
  const [errors, setErrors] = useState({
    totalAmountNeeded: "",
    minimumRaise: "",
    financingDuration: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    if (disabledProps && minimumRaise !== 0) return;
    const { name, value } = e.target;
    setForm({ ...form, [name]: parseFormattedNumber(value) });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const result = validateListingInfo(form);
    if (!result.success) {
      setErrors({
        totalAmountNeeded: result.errors.totalAmountNeeded || "",
        financingDuration: result.errors.financingDuration || "",
        minimumRaise: result.errors.minimumRaise || "",
      });
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }

    if (!validateForm()) {
      return;
    }

    setErrors({
      totalAmountNeeded: "",
      financingDuration: "",
      minimumRaise: "",
    });
    onNext(form);
  };

  useImperativeHandle(ref, () => {
    return {
      validateForm: validateForm,
    };
  });

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Listing Info</h2>
      <div className="grid grid-cols-1 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-full">
            <div
              className={`rounded-lg border px-4 py-2 ${errors.totalAmountNeeded ? "border-red-500" : "border-border"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-secondary" htmlFor="totalAmountNeeded">
                  Sell Price (USD) <InfoSellPrice /> <span className="text-red-500">*</span>
                </Label>
                <InputNumber
                  id="totalAmountNeeded"
                  name="totalAmountNeeded"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.totalAmountNeeded))) || 0}
                  onChange={handleInputChange}
                  min={0}
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
                  disabled={disabledProps}
                />
              </div>
            </div>
            {errors.totalAmountNeeded && (
              <p className="mt-1 text-sm text-red-500">{errors.totalAmountNeeded}</p>
            )}
          </div>
          <div className="w-full">
            <div
              className={`rounded-lg border px-4 py-2 ${errors.minimumRaise ? "border-red-500" : "border-border"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label
                  className="flex items-center gap-2 text-xs text-secondary"
                  htmlFor="minimumRaise"
                >
                  Minimum Raised (USD) <InfoMinimumRaised /> <span className="text-red-500">*</span>
                </Label>
                <InputNumber
                  id="minimumRaise"
                  name="minimumRaise"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.minimumRaise))) || 0}
                  onChange={handleInputChange}
                  min={0}
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
                  disabled={disabledProps && minimumRaise !== 0}
                />
              </div>
            </div>
            {errors.minimumRaise && (
              <p className="mt-1 text-sm text-red-500">{errors.minimumRaise}</p>
            )}
          </div>
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.financingDuration ? "border-red-500" : "border-border"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-secondary" htmlFor="financingDuration">
                Financing Duration (Days) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="financingDuration"
                name="financingDuration"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.financingDuration || 0)))}
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-tertiary"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.financingDuration && (
            <p className="mt-1 text-sm text-red-500">{errors.financingDuration}</p>
          )}
        </div>
      </div>
      <hr className="my-6 border-border" />
      <SubmitButton
        isDraft={!!isDraft}
        isLoading={isLoading}
        handleSaveAsDraft={handleSaveAsDraft}
        handleNext={handleNext}
        handlePrev={onPrev}
        steps={7}
      />
    </form>
  );
}

function InfoSellPrice() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative flex items-center justify-center">
      <button 
        type="button" 
        className="cursor-pointer text-foreground" 
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <InfoIcon />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-full mb-2 w-[300px] max-w-[300px] rounded-lg border border-[#E4E4E4] bg-background-100 px-3 py-2"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            <svg
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute top-full left-1/2 -mt-px -translate-x-1/2"
            >
              <path
                d="M6.43262 9.25C6.24013 9.5831 5.75987 9.5831 5.56738 9.25L1.23731 1.75C1.04486 1.41667 1.28502 0.999999 1.66992 0.999999L10.3301 1C10.715 1 10.9551 1.41667 10.7627 1.75L6.43262 9.25Z"
                fill="#F5F5F4"
                stroke="#E4E4E4"
              />
            </svg>
            <div className="absolute top-full left-1/2 z-10 -mt-px w-[8.5px] -translate-x-1/2 border-b-2 border-background-100" />

            <p className="font-openSans font-regular text-center text-[10px] leading-[135%] text-foreground">
              {"Century21 charges a 2.5% transaction fee on each sale. If your property is listed at $100,000, you'll receive $97,500 after the fee is deducted."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoMinimumRaised() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative flex items-center justify-center">
      <button
        type="button"
        className="cursor-pointer text-foreground"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <InfoIcon />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-full mb-2 w-[247px] max-w-[247px] rounded-lg border border-[#E4E4E4] bg-background-100 px-3 py-2"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
          >
            <svg
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute top-full left-1/2 -mt-px -translate-x-1/2"
            >
              <path
                d="M6.43262 9.25C6.24013 9.5831 5.75987 9.5831 5.56738 9.25L1.23731 1.75C1.04486 1.41667 1.28502 0.999999 1.66992 0.999999L10.3301 1C10.715 1 10.9551 1.41667 10.7627 1.75L6.43262 9.25Z"
                fill="#F5F5F4"
                stroke="#E4E4E4"
              />
            </svg>
            <div className="absolute top-full left-1/2 z-10 -mt-px w-[8.5px] -translate-x-1/2 border-b-2 border-background-100" />

            <p className="font-openSans font-regular text-center text-[10px] leading-[135%] text-foreground">
              Minimum Target: is the minimum amount of funds required for the sale to be valid. If
              this amount isn&apos;t met before the deadline, all contributors will be refunded
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
