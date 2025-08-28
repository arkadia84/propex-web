import Modal from "@/app/_components/Modal";
import { formatNumber, getPropertyType, updateValuePrice } from "@/app/_helpers";
import { useHideHeaderModal } from "@/app/_helpers/hooksHideHeader";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { IModalNotif } from "@/app/_types/modalNotif";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { photoStorage } from '@/app/_utils/photoStorage';
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  form: PropertyOwnerListingForm;
  data: IModalNotif;
}

const ModalNotif: React.FC<ModalNotifProps> = ({
  isOpen,
  onClose,
  form,
  data
}) => {
  const router = useRouter();
  const { dispatch } = useGlobalContext();
  const hideHeader = useHideHeaderModal();

  const cleanup = () => {
    // Clear localStorage
    for (let i = 0; i < 7; i++) {
      localStorage.removeItem(`property_photo_${i}`);
    }
    // Clear photos using the new utility
    photoStorage.completeCleanup();
    // Clear form data from context
    dispatch({ listingForm: undefined });
  };

  useEffect(() => {
    // No longer auto-cleanup on open, only on close or button click
  }, []);

  const handleClose = () => {
    if (data.type === "success") {
      cleanup();
      onClose(false);
      router.push("/property-owner/listings");
    } else {
      onClose(false);
    }
  };

  const handleButtonClick = () => {
    if (data.type === "success") {
      cleanup();
      router.push("/property-owner/listings");
    } else {
      window.location.href = "mailto:hello@propex.app";
    }
  };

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
      isOpen={isOpen}
      onClose={handleClose}
      title=""
      hideHeader={hideHeader}
      classNameContent="max-md:min-h-screen"
    >
      <div className="flex flex-col px-5 pt-5 pb-0">
        {/* Green Image/Illustration */}
        <div className="w-full rounded-2xl overflow-hidden mb-5">
          {data.type === "success" ? (
            <Image
              src="/images/success-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="w-full h-[229px] object-cover"
              priority
            />
          ) : (
            <Image
              src="/images/failed-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="w-full h-[229px] object-cover"
              priority
            />
          )}
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-[#344054] mb-2">
          {data.title}
        </h2>
        <p className="text-[#36485C] mb-4 text-sm">
          {data.description}
        </p>

        {/* Property Card */}
        <div
          className="flex rounded-xl box-shadow-card-modal-buy-token p-2 gap-3 w-full h-full mb-5 max-md:flex-col"
        >
          {/* Property Image */}
          <div className="w-[128px] h-[85px] max-md:w-full max-md:h-[150px]">
            {photoUrl ? (
              <Image
                src={photoUrl}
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
                  <p className="font-semibold text-sm text-[#222222]">{updateValuePrice(form.totalAmountNeeded)}</p>
                </div>

                {/* Fundraising Duration */}
                <div>
                  <p className="font-semibold text-sm text-[#222222]">{formatNumber(form.financingDuration)} Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <div></div> */}

        <div className="w-full flex flex-col sm:flex-row items-center justify-between p-4 border-t border-[#D9DFDF] max-md:px-0">
          <div className="w-full flex gap-4 justify-end">
            <button
              onClick={handleButtonClick}
              className={`text-sm px-4 py-[9.5px] rounded-xl text-white font-semibold bg-[#00272C] hover:bg-[#001a1e] cursor-pointer`}
            >
              {data.type === "success" ? "Go to My Portfolio" : "Contact Us"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalNotif;
