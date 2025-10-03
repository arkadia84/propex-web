import { PropertyStatus } from "@/app/_types/property";
import { FaCheck } from "react-icons/fa6";

interface SubmitButton {
  isDraft: boolean;
  isLoading: boolean;
  handleSaveAsDraft: () => void;
  handleNext: () => void;
  handlePrev?: () => void;
  steps: number;
  disabledProps?: boolean;
  status?: PropertyStatus | null
}

export function SubmitButton({
  isDraft,
  isLoading,
  handleSaveAsDraft,
  handleNext,
  handlePrev,
  steps,
  disabledProps,
  status
}: SubmitButton) {
  const nextText = [
    'About Property',
    'Location',
    'Contacts',
    'Documents',
    'Perks',
    'Performance',
    'Listing Info',
    'Review & Submit'
  ]

  return (
    <div className="mt-8 flex justify-between gap-2">
      <button
        type="button"
        className="cursor-pointer rounded-xl border border-[#00272C] bg-white px-4 py-2 text-xs font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 sm:px-6 sm:text-sm md:text-base"
        disabled={!handlePrev}
        onClick={handlePrev}
      >
        Previous
      </button>
      <div className="flex gap-2">
        {isDraft && (
          <button
            type="button"
            className="cursor-pointer rounded-xl border border-[#00272C] px-4 py-2 text-xs font-semibold whitespace-nowrap text-black disabled:cursor-not-allowed disabled:opacity-60 sm:px-6 sm:text-sm md:text-base"
            onClick={handleSaveAsDraft}
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save as draft"}
          </button>
        )}
        {steps < 8 ? (
          <button
            type="button"
            className="cursor-pointer rounded-xl bg-[#00272C] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white sm:px-6 sm:text-sm md:text-base"
            onClick={handleNext}
          >
            Next: {nextText[steps]}
          </button>
          ) : (
            !!!disabledProps && (
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#00272C] px-6 py-2 font-semibold text-white max-md:text-xs"
                onClick={handleNext}
              >
                <FaCheck />{" "}
                {status === PropertyStatus.APPROVED ||
                status === PropertyStatus.PAID ||
                status === PropertyStatus.PUBLISHED ||
                status === PropertyStatus.PENDING
                  ? "Save Changes"
                  : "Submit Listing"}
              </button>
            ))
          }
      </div>
    </div>
  );
}
