import Image from "next/image";
import { FC } from "react";
import Modal from "@/app/_components/Modal";
import { IModalNotif } from "@/app/_types/modalNotif";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { FaCheck } from "react-icons/fa6";
import { formatNumber, getPropertyType, updateValuePrice } from "@/app/_helpers";
import { PropertyStatus } from "@/app/_types/property";

interface IModalSubmitListingProps {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  form: PropertyOwnerListingForm;
  setDataNotif: (data: IModalNotif) => void;
  setVisibleModalNotif: (visible: boolean) => void;
  handleSubmit: () => void;
  isLoading: boolean;
  status?: PropertyStatus | null;
}

const ModalSubmitListing: FC<IModalSubmitListingProps> = ({
  visible,
  setVisible,
  form,
  handleSubmit,
  isLoading,
  status,
}) => {
  // Helper function to get the first valid photo URL
  const getFirstPhotoUrl = (): string | null => {
    if (!form?.photos || form.photos.length === 0) {
      return null;
    }
    const firstPhoto = form.photos[0];

    if (typeof firstPhoto === "string" && (firstPhoto as string).trim() !== "") {
      return firstPhoto;
    } else if (firstPhoto instanceof File) {
      return URL.createObjectURL(firstPhoto);
    } else if (firstPhoto && typeof firstPhoto === "object") {
      if (
        "url" in firstPhoto &&
        typeof firstPhoto.url === "string" &&
        firstPhoto.url.trim() !== ""
      ) {
        return firstPhoto.url;
      }
    }
    return "https://placehold.co/600x400?text=No+Image";
  };

  const photoUrl = getFirstPhotoUrl();

  return (
    <Modal
      isOpen={visible}
      onClose={() => setVisible(false)}
      title={
        status === PropertyStatus.APPROVED ||
        status === PropertyStatus.PAID ||
        status === PropertyStatus.PUBLISHED ||
        status === PropertyStatus.PENDING
          ? "Save Changes"
          : "Submit Listing"
      }
    >
      <div className="px-5 py-6 pb-0 max-md:px-4">
        <div className="box-shadow-card-modal-buy-token flex h-full w-full gap-3 rounded-xl p-2 max-md:flex-col">
          {/* Property Image */}
          <div className="h-[85px] w-[128px] max-md:h-[150px] max-md:w-full">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={form.propertyName || "Property"}
                width={128}
                height={85}
                className="h-[85px] w-[128px] rounded-xl object-cover max-md:h-[150px] max-md:w-full"
              />
            ) : (
              <div className="flex h-[85px] w-[128px] items-center justify-center rounded-xl bg-gray-200 max-md:h-[150px] max-md:w-full">
                <span className="text-center text-xs text-gray-500">No Image</span>
              </div>
            )}
          </div>

          {/* Property Details */}
          <div className="flex flex-col">
            <div className="mb-2">
              <h2 className="mb-1 font-semibold">{form.propertyName}</h2>
              <p className="text-xs text-[#6D6D6D]">
                {getPropertyType(form.propertyType)} in {form.city}, {form.country} |{" "}
                {form.leaseType === "freehold"
                  ? "Freehold"
                  : `Leasehold ${form?.leaseDuration ? `(${form?.leaseDuration} Years)` : ""}`}
              </p>
            </div>

            <div className="flex items-end justify-between">
              <div className={`flex gap-3 rounded-lg bg-[#F7F9FB] px-3 py-2`}>
                {/* Value */}
                <div className="border-r border-[#D9DFDF] pr-3">
                  <p className="text-sm font-semibold text-[#222222]">
                    {updateValuePrice(form?.totalAmountNeeded)}
                  </p>
                </div>

                {/* Fundraising Duration */}
                <div>
                  <p className="text-sm font-semibold text-[#222222]">
                    {formatNumber(form.financingDuration)} Days
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="my-6 text-sm text-[#344054]">
          {status === PropertyStatus.APPROVED ||
          status === PropertyStatus.PAID ||
          status === PropertyStatus.PUBLISHED
            ? "Your changes for this property will be applied immediately."
            : "Your listing will be reviewed by our team before it can be listed. Make sure that all information are correct."}
        </p>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token flex w-full flex-row justify-end gap-3 px-5 py-4">
        <button
          onClick={() => setVisible(false)}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#00272C] bg-white px-4 py-[9.5px] text-sm font-semibold text-black transition-colors disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          onClick={() => handleSubmit()}
          disabled={isLoading}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#00272C] px-4 py-[9.5px] text-sm font-semibold text-white transition-colors disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
              {status === PropertyStatus.APPROVED ||
              status === PropertyStatus.PAID ||
              status === PropertyStatus.PUBLISHED
                ? "Saving..."
                : "Submitting..."}
            </>
          ) : (
            <>
              <FaCheck size={16} />{" "}
              {status === PropertyStatus.APPROVED ||
              status === PropertyStatus.PAID ||
              status === PropertyStatus.PUBLISHED
                ? "Save Changes"
                : "Submit for Review"}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalSubmitListing;
