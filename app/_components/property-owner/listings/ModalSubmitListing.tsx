import Image from "next/image";
import { FC } from "react";
import Modal from '@/app/_components/Modal';
import { IModalNotif } from "@/app/_types/modalNotif";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { FaCheck } from "react-icons/fa6";
import { formatNumber, getPropertyType, updateValuePrice } from "@/app/_helpers";
import { PropertyStatus } from "@/app/_types/property";

interface IModalSubmitListingProps {
  visible: boolean,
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
  status
}) => {

  // Helper function to get the first valid photo URL
  const getFirstPhotoUrl = (): string | null => {
    if (!form?.photos || form.photos.length === 0) {
      return null;
    }
    const firstPhoto = form.photos[0];

    if (typeof firstPhoto === 'string' && (firstPhoto as string).trim() !== '') {
      return firstPhoto;
    } else if (firstPhoto && typeof firstPhoto === 'object') {
      if ('url' in firstPhoto && typeof firstPhoto.url === 'string' && firstPhoto.url.trim() !== '') {
        return firstPhoto.url;
      } else if (firstPhoto instanceof File) {
        return URL.createObjectURL(firstPhoto);
      }
    }
    return null;
  };

  const photoUrl = getFirstPhotoUrl();

  return (
    <Modal
      isOpen={visible}
      onClose={() => setVisible(false)}
      title={status === PropertyStatus.APPROVED || status === PropertyStatus.PAID || status === PropertyStatus.PUBLISHED || status === PropertyStatus.PENDING ? "Save Changes" : "Submit Listing"}
    >
      <div className="py-6 px-5 pb-0 max-md:px-4">
        <div
          className="flex rounded-xl box-shadow-card-modal-buy-token p-2 gap-3 w-full h-full max-md:flex-col"
        >
          {/* Property Image */}
          <div className="w-[128px] h-[85px] max-md:w-full max-md:h-[150px]">
            {photoUrl ? (
              <Image
                src={photoUrl && typeof photoUrl === "string" && photoUrl.startsWith("http") ? photoUrl : "https://placehold.co/600x400?text=No+Image"}
                alt={form.propertyName || "Property"}
                width={128}
                height={85}
                className="rounded-xl object-cover w-[128px] h-[85px] max-md:w-full max-md:h-[150px]"
              />
            ) : (
              <div className="w-[128px] h-[85px] rounded-xl bg-gray-200 flex items-center justify-center max-md:w-full max-md:h-[150px]">
                <span className="text-gray-500 text-xs text-center">No Image</span>
              </div>
            )}
          </div>

          {/* Property Details */}
          <div className="flex flex-col">
            <div className='mb-2'>
              <h2 className="font-semibold mb-1">{form.propertyName}</h2>
              <p className="text-xs text-[#6D6D6D]">
                {getPropertyType(form.propertyType)} in {form.city}, {form.country} | {form.leaseType === "freehold" ? 'Freehold' : `Leasehold ${form?.leaseDuration ? `(${form?.leaseDuration} Years)` : ''}`}
              </p>
            </div>

            <div className="flex justify-between items-end">
              <div className={`flex gap-3 bg-[#F7F9FB] py-2 px-3 rounded-lg`}>
                {/* Value */}
                <div className='border-r border-[#D9DFDF] pr-3'>
                  <p className="font-semibold text-sm text-[#222222]">{updateValuePrice(form?.totalAmountNeeded)}</p>
                </div>

                {/* Fundraising Duration */}
                <div>
                  <p className="font-semibold text-sm text-[#222222]">{formatNumber(form.financingDuration)} Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-[#344054] my-6">{status === PropertyStatus.APPROVED || status === PropertyStatus.PAID || status === PropertyStatus.PUBLISHED ? "Your changes for this property will be applied immediately." : "Your listing will be reviewed by our team before it can be listed. Make sure that all information are correct."}</p>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token w-full flex flex-row justify-end gap-3 px-5 py-4">
        <button
          onClick={() => setVisible(false)}
          className="bg-white text-black border border-[#00272C] px-4 py-[9.5px] rounded-xl font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer flex items-center gap-2"
        >
          Cancel
        </button>
        <button
          onClick={() => handleSubmit()}
          disabled={isLoading}
          className="bg-[#00272C] disabled:opacity-60 text-white px-4 py-[9.5px] rounded-xl font-semibold text-sm transition-colors cursor-pointer flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
              {status === PropertyStatus.APPROVED || status === PropertyStatus.PAID || status === PropertyStatus.PUBLISHED ? "Saving..." : "Submitting..."}
            </>
          ) : (
            <>
              <FaCheck size={16} /> {status === PropertyStatus.APPROVED || status === PropertyStatus.PAID || status === PropertyStatus.PUBLISHED ? "Save Changes" : "Submit for Review"}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalSubmitListing;
