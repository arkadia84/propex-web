"use client";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { validatePerformance } from "@/app/_utils/validation";
import { Label } from "@radix-ui/react-label";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { InputNumber } from "../../InputNumber";

interface SectionPerformanceProps {
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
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

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    }

    console.log(form);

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
                  formatNumber(parseFormattedNumber(String(form.performance.averageDailyRate))) || 0
                }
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
                          performance: {
                            ...form.performance,
                            averageDailyRate: Number(form.performance.averageDailyRate ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            expensesAnnual: Math.max(
                              0,
                              Number(form.performance.averageDailyRate ?? 0) - 1
                            ),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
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
                  formatNumber(parseFormattedNumber(String(form.performance.occupanceRate))) || 0
                }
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
                          performance: {
                            ...form.performance,
                            occupanceRate: Number(form.performance.occupanceRate ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            occupanceRate: Math.max(
                              0,
                              Number(form.performance.occupanceRate ?? 0) - 1
                            ),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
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
                value={formatNumber(parseFormattedNumber(String(form.performance.pastAPY))) || 0}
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
                          performance: {
                            ...form.performance,
                            pastAPY: Number(form.performance.pastAPY ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            pastAPY: Math.max(0, Number(form.performance.pastAPY ?? 0) - 1),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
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
                  formatNumber(parseFormattedNumber(String(form.performance.grossRentalIncome))) ||
                  0
                }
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
                          performance: {
                            ...form.performance,
                            grossRentalIncome: Number(form.performance.grossRentalIncome ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            grossRentalIncome: Math.max(
                              0,
                              Number(form.performance.grossRentalIncome ?? 0) - 1
                            ),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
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
                  formatNumber(parseFormattedNumber(String(form.performance.netOperatingIncome))) ||
                  0
                }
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
                          performance: {
                            ...form.performance,
                            netOperatingIncome:
                              Number(form.performance.netOperatingIncome ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            netOperatingIncome: Math.max(
                              0,
                              Number(form.performance.netOperatingIncome ?? 0) - 1
                            ),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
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
                  formatNumber(parseFormattedNumber(String(form.performance.expensesAnnual))) || 0
                }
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
                          performance: {
                            ...form.performance,
                            expensesAnnual: Number(form.performance.expensesAnnual ?? 0) + 1,
                          },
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
                          performance: {
                            ...form.performance,
                            expensesAnnual: Math.max(
                              0,
                              Number(form.performance.expensesAnnual ?? 0) - 1
                            ),
                          },
                        })
                }
                disabled={disabledProps}
              >
                <IoIosArrowDown className="h-4 w-4 text-[#6D6D6D]" />
              </button>
            </div>
          </div>
          {errors.expensesAnnual && (
            <p className="mt-1 text-sm text-red-500">{errors.expensesAnnual}</p>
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
          Previous<span className="max-md:hidden"> : About Property</span>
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
            Next: Contacts
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionPerformance;
