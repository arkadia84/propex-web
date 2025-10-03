"use client";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { ImperativeRef, PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validatePerformance } from "@/app/_utils/validation";
import { Label } from "@radix-ui/react-label";
import React, { useEffect, useImperativeHandle, useState } from "react";
import { InputNumber } from "../../InputNumber";
import { SubmitButton } from "@/app/_components/property-owner/listings/SubmitButton";

interface SectionPerformanceProps {
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
  ref: React.RefObject<ImperativeRef | null>;
}

const SectionPerformance: React.FC<SectionPerformanceProps> = ({
  onPrev,
  onNext,
  form,
  setForm,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
  ref,
}) => {
  const [isMounted, setIsMounted] = useState(false);
  const [errors, setErrors] = useState({
    averageDailyRate: "",
    occupanceRate: "",
    pastAPY: "",
    grossRentalIncome: "",
    netOperatingIncome: "",
    expensesAnnual: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    if (disabledProps) return;
    const { name, value } = e.target;
    setForm({ ...form, performance: { ...form.performance, [name]: parseFormattedNumber(value) } });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const validateForm = () => {
    const result = validatePerformance(form);
    if (!result.success) {
      setErrors({
        averageDailyRate: result.errors.averageDailyRate || "",
        occupanceRate: result.errors.occupanceRate || "",
        pastAPY: result.errors.pastAPY || "",
        grossRentalIncome: result.errors.grossRentalIncome || "",
        netOperatingIncome: result.errors.netOperatingIncome || "",
        expensesAnnual: result.errors.expensesAnnual || "",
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
      averageDailyRate: "",
      occupanceRate: "",
      pastAPY: "",
      grossRentalIncome: "",
      netOperatingIncome: "",
      expensesAnnual: "",
    });
    onNext(form);
  };

  useImperativeHandle(ref, () => {
    return {
      validateForm: validateForm,
    };
  });

  if (!isMounted) return <>loading..</>;

  return (
    <div className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Performance</h2>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.averageDailyRate ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="averageDailyRate">
                Average Daily Rate (USD) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="averageDailyRate"
                name="averageDailyRate"
                placeholder="0"
                value={
                  formatNumber(parseFormattedNumber(String(form.performance?.averageDailyRate))) || 0
                }
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.averageDailyRate && (
            <p className="mt-1 text-sm text-red-500">{errors.averageDailyRate}</p>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.occupanceRate ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="occupanceRate">
                Occupance Rate (%) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="occupanceRate"
                name="occupanceRate"
                placeholder="0"
                value={
                  formatNumber(parseFormattedNumber(String(form.performance?.occupanceRate))) || 0
                }
                onChange={handleInputChange}
                min={0}
                max={100}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.occupanceRate && (
            <p className="mt-1 text-sm text-red-500">{errors.occupanceRate}</p>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.pastAPY ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="pastAPY">
                Past APY (%) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="pastAPY"
                name="pastAPY"
                placeholder="0"
                value={formatNumber(parseFormattedNumber(String(form.performance?.pastAPY))) || 0}
                onChange={handleInputChange}
                min={0}
                max={100}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.pastAPY && <p className="mt-1 text-sm text-red-500">{errors.pastAPY}</p>}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.grossRentalIncome ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="grossRentalIncome">
                Gross Rental Income (USD) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="grossRentalIncome"
                name="grossRentalIncome"
                placeholder="0"
                value={
                  formatNumber(parseFormattedNumber(String(form.performance?.grossRentalIncome))) ||
                  0
                }
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.grossRentalIncome && (
            <p className="mt-1 text-sm text-red-500">{errors.grossRentalIncome}</p>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.netOperatingIncome ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="netOperatingIncome">
                Net Operating Income (USD) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="netOperatingIncome"
                name="netOperatingIncome"
                placeholder="0"
                value={
                  formatNumber(parseFormattedNumber(String(form.performance?.netOperatingIncome))) ||
                  0
                }
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.netOperatingIncome && (
            <p className="mt-1 text-sm text-red-500">{errors.netOperatingIncome}</p>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg border px-4 py-2 ${errors.expensesAnnual ? "border-red-500" : "border-[#D9DFDF]"} flex items-center gap-4 bg-white ${disabledProps ? "opacity-60" : ""}`}
          >
            <div className="w-full flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="expensesAnnual">
                Expenses Annual (USD) <span className="text-red-500">*</span>
              </Label>
              <InputNumber
                id="expensesAnnual"
                name="expensesAnnual"
                placeholder="0"
                value={
                  formatNumber(parseFormattedNumber(String(form.performance?.expensesAnnual))) || 0
                }
                onChange={handleInputChange}
                min={0}
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                disabled={disabledProps}
              />
            </div>
          </div>
          {errors.expensesAnnual && (
            <p className="mt-1 text-sm text-red-500">{errors.expensesAnnual}</p>
          )}
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <SubmitButton
        isDraft={!!isDraft}
        isLoading={isLoading}
        handleSaveAsDraft={handleSaveAsDraft}
        handleNext={handleNext}
        handlePrev={onPrev}
        steps={6}
      />
    </div>
  );
};

export default SectionPerformance;
