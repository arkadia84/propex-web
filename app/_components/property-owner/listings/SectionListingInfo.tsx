import React, { useRef, useState } from "react";
import { Label } from "../../Label";
import { InputNumber } from "../../InputNumber";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validateListingInfo } from "@/app/_utils/validation";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { IconInfo } from "@/app/_assets/svg/IconInfo";
import { useClickOutside } from "@/app/_hooks/useClickOutside";
import { AnimatePresence, motion } from "framer-motion";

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

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }
    const result = validateListingInfo(form);
    if (!result.success) {
      setErrors({
        totalAmountNeeded: result.errors.totalAmountNeeded || "",
        financingDuration: result.errors.financingDuration || "",
        minimumRaise: result.errors.minimumRaise || "",
      });
      return;
    }
    setErrors({
      totalAmountNeeded: "",
      financingDuration: "",
      minimumRaise: "",
    });
    onNext(form);
  };

  return (
    <form className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Listing Info</h2>
      <div className="grid grid-cols-1 gap-4">
        <div className="flex items-center gap-4">
          <div>
            <div
              className={`rounded-lg border px-4 py-2 ${errors.totalAmountNeeded ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="totalAmountNeeded">
                  Total Amount Needed (USD) <span className="text-red-500">*</span>
                </Label>
                <InputNumber
                  id="totalAmountNeeded"
                  name="totalAmountNeeded"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.totalAmountNeeded))) || 0}
                  onChange={handleInputChange}
                  min={0}
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  disabled={disabledProps}
                />
              </div>
              <div className="flex flex-col justify-center gap-[3px]">
                <button
                  type="button"
                  className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={
                    disabledProps
                      ? undefined
                      : () =>
                          setForm({
                            ...form,
                            totalAmountNeeded: Number(form.totalAmountNeeded ?? 0) + 1,
                          })
                  }
                  disabled={disabledProps}
                >
                  <IoIosArrowUp className="h-4 w-4 text-[#6D6D6D]" />
                </button>
                <button
                  type="button"
                  className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={
                    disabledProps
                      ? undefined
                      : () =>
                          setForm({
                            ...form,
                            totalAmountNeeded: Math.max(0, Number(form.totalAmountNeeded ?? 0) - 1),
                          })
                  }
                  disabled={disabledProps}
                >
                  <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
                </button>
              </div>
            </div>
            {errors.totalAmountNeeded && (
              <p className="mt-1 text-sm text-red-500">{errors.totalAmountNeeded}</p>
            )}
          </div>
          <div>
            <div
              className={`rounded-lg border px-4 py-2 ${errors.minimumRaise ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
            >
              <div className="w-full flex-1">
                <Label
                  className="flex items-center gap-2 text-xs text-[#6D6D6D]"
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
                  className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  disabled={disabledProps && minimumRaise !== 0}
                />
              </div>
              <div className="flex flex-col justify-center gap-[3px]">
                <button
                  type="button"
                  className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={
                    disabledProps
                      ? undefined
                      : () =>
                          setForm({
                            ...form,
                            minimumRaise: Number(form.minimumRaise ?? 0) + 1,
                          })
                  }
                  disabled={disabledProps && minimumRaise !== 0}
                >
                  <IoIosArrowUp className="h-4 w-4 text-[#6D6D6D]" />
                </button>
                <button
                  type="button"
                  className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={
                    disabledProps
                      ? undefined
                      : () =>
                          setForm({
                            ...form,
                            minimumRaise: Math.max(0, Number(form.minimumRaise ?? 0) - 1),
                          })
                  }
                  disabled={disabledProps && minimumRaise !== 0}
                >
                  <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
                </button>
              </div>
            </div>
            {errors.minimumRaise && (
              <p className="mt-1 text-sm text-red-500">{errors.minimumRaise}</p>
            )}
          </div>
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.financingDuration ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="financingDuration">
                Financing Duration (Days) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="financingDuration"
                name="financingDuration"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.financingDuration || 0)))}
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
            <div className="flex flex-col justify-center gap-[3px]">
              <button
                type="button"
                className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                onClick={
                  disabledProps
                    ? undefined
                    : () =>
                        setForm({
                          ...form,
                          financingDuration: Number(form.financingDuration ?? 0) + 1,
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowUp className="h-4 w-4 text-[#6D6D6D]" />
              </button>
              <button
                type="button"
                className={`w-full cursor-pointer bg-[#F7F9FB] px-[14px] py-[1.75px] disabled:cursor-not-allowed disabled:opacity-60`}
                onClick={
                  disabledProps
                    ? undefined
                    : () =>
                        setForm({
                          ...form,
                          financingDuration: Math.max(0, Number(form.financingDuration ?? 0) - 1),
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.financingDuration && (
            <p className="mt-1 text-sm text-red-500">{errors.financingDuration}</p>
          )}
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
            Next: Review & Submit
          </button>
        </div>
      </div>
    </form>
  );
}

function InfoMinimumRaised() {
  const [isOpen, setIsOpen] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);
  useClickOutside(infoRef, () => setIsOpen(false));
  return (
    <div className="relative flex items-center justify-center">
      <button
        type="button"
        className="cursor-pointer text-[#222222]"
        onClick={() => setIsOpen(!isOpen)}
      >
        <IconInfo />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            ref={infoRef}
            className="absolute top-full mt-2 w-[247px] max-w-[247px] rounded-lg border border-[#E4E4E4] bg-[#F5F5F4] px-3 py-2"
          >
            <svg
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute bottom-full left-1/2 -mb-px -translate-x-1/2 rotate-180"
            >
              <path
                d="M6.43262 9.25C6.24013 9.5831 5.75987 9.5831 5.56738 9.25L1.23731 1.75C1.04486 1.41667 1.28502 0.999999 1.66992 0.999999L10.3301 1C10.715 1 10.9551 1.41667 10.7627 1.75L6.43262 9.25Z"
                fill="#F5F5F4"
                stroke="#E4E4E4"
              />
            </svg>
            <div className="absolute bottom-full left-1/2 z-10 -mb-px w-[8.5px] -translate-x-1/2 rotate-180 border-b-2 border-[#f5f5f4]" />

            <p className="font-openSans font-regular text-center text-[10px] leading-[135%] text-[#222222]">
              Minimum Target: is the minimum amount of funds required for the sale to be valid. If
              this amount isn&apos;t met before the deadline, all contributors will be refunded
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
