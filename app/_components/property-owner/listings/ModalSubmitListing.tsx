import Image from "next/image";
import { FC, useMemo } from "react";
import Modal from '@/app/_components/Modal';
import { IModalNotif } from "@/app/_types/modalNotif";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import { FaCheck } from "react-icons/fa6";
import { updateValuePrice } from "@/app/_helpers";

interface IModalSubmitListingProps {
  visible: boolean,
  setVisible: (visible: boolean) => void;
  form: PropertyOwnerListingForm;
  setDataNotif: (data: IModalNotif) => void;
  setVisibleModalNotif: (visible: boolean) => void;
  handleSubmit: () => void;
  isLoading: boolean;
}

const ModalSubmitListing: FC<IModalSubmitListingProps> = ({
  visible,
  setVisible,
  form,
  handleSubmit,
  isLoading
}) => {

  const propertyType = useMemo(() => {
    if (form?.propertyType === 1) return "Villa";
    if (form?.propertyType === 2) return "Apartment";
    if (form?.propertyType === 3) return "Hotel";
    return "";
  }, [form?.propertyType]);

  return (
    <Modal
      isOpen={visible}
      onClose={() => setVisible(false)}
      title="Proceed Payment"
    >
      <div className="py-6 px-5 pb-0">
        <div
          className="flex rounded-xl box-shadow-card-modal-buy-token p-2 gap-3 w-full h-full"
        >
          {/* Property Image */}
          <div className="w-[128px] h-[85px]">
            <Image
              src={"/images/summer-breeze-resort.png"}
              alt={form.propertyName}
              width={128}
              height={85}
              className="rounded-xl object-cover w-[128px] h-[85px]"
            />
          </div>

          {/* Property Details */}
          <div className="flex flex-col">
            <div className='mb-2'>
              <h2 className="font-semibold mb-1">{form.propertyName}</h2>
              <p className="text-xs text-[#6D6D6D]">
                {propertyType} in {form.city}, {form.country} | {form.leaseType === "freehold" ? 'Freehold' : `Leasehold (${form.leaseDuration} Years)`}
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
                  <p className="font-semibold text-sm text-[#222222]">{form.financingDuration} Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-[#344054] my-6">Your listing will be reviewed by our team before it can be listed. Make sure that all information are correct.</p>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token w-full flex flex-row justify-end gap-3 px-5 py-4">
        <button
          onClick={() => setVisible(false)}
          className="bg-white text-black border border-[#00272C] px-8 py-3 rounded-xl font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer flex items-center gap-2"
        >
          Cancel
        </button>
        <button
          onClick={() => handleSubmit()}
          disabled={isLoading}
          className="bg-[#00272C] disabled:opacity-60 text-white px-8 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
              Submitting...
            </>
          ) : (
            <>
              <FaCheck size={16} /> Submit for Review
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalSubmitListing;
