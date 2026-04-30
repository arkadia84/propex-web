import { useHideHeaderModal } from "@/app/_helpers/hooksHideHeader";
import { IModalNotif } from "@/app/_types/modalNotif";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import { PieChartIcon } from "../../Icons";
import Modal from "../../ui/Modal";
import { OfferType } from "@/app/_types/property";
interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  data: IModalNotif;
  onFractionalize: () => void;
  isFractionalize: boolean;
  onProceed?: () => void;
  isLoading?: boolean;
  onOpenAddFunds?: () => void;
  offerType: OfferType;
}

const ModalNotif: React.FC<ModalNotifProps> = ({ isOpen, onClose, data, onFractionalize, isFractionalize, onProceed, isLoading, offerType = OfferType.SALE }) => {
  const router = useRouter();
  const hideHeader = useHideHeaderModal();

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (data.type === "success" && isFractionalize) {
          onClose(false);
          router.push("/property-owner/listings");
        } else {
          onClose(false);
        }
      }}
      title=""
      hideHeader={hideHeader}
      classNameContent="max-md:min-h-screen"
    >
      <div className="flex flex-col px-5 pt-5 pb-0">
        {/* Green Image/Illustration */}
        <div className="mb-5 w-full overflow-hidden rounded-2xl">
          {data.type === "success" ? (
            <Image
              src="/images/success-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="h-[229px] w-full object-cover"
              priority
            />
          ) : (
            <Image
              src="/images/failed-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="h-[229px] w-full object-cover"
              priority
            />
          )}
        </div>

        {/* Title */}
        <h2 className="mb-2 text-xl font-semibold text-[#344054]">{data.title}</h2>
        <p className="mb-4 text-sm text-[#36485C]">{data.description}</p>

        <div className="flex w-full flex-col items-center justify-between border-t border-border p-4 sm:flex-row">
          {offerType !== OfferType.RENT ? (
            <div className="flex w-full justify-end gap-3">
              {
                data.type === "success" && !isFractionalize && (
                  <button
                    onClick={() => {
                      router.push("/property-owner/listings");
                    }}
                    className={`text-sm cursor-pointer rounded-xl bg-white border border-primary px-4 py-[9.5px] font-semibold text-primary flex items-center gap-2`}
                  >
                    I&apos;ll do it later
                  </button>
                )
              }
              {data.type === "success" && isFractionalize && (
                  <button
                    onClick={() => {
                      router.push("/property-owner/listings");
                      onClose(false);
                    }}
                    className={`cursor-pointer rounded-xl bg-primary hover:bg-primary-hover text-white border border-primary px-4 py-2 font-semibold text-primary flex items-center gap-2`}
                  >
                    Close
                  </button>
                )
              }
              {
                !isFractionalize && (
                  <button
                    onClick={() => {
                      if (data.type === "success") {
                        onFractionalize()
                      } else {
                        window.location.href = "mailto:hello@propex.app";
                      }
                    }}
                    className={`text-sm cursor-pointer rounded-xl ${data.type === "success" ? "bg-primary hover:bg-primary-hover" : "bg-white !text-black border border-primary hover:opacity-50"} px-4 py-[9.5px] font-semibold text-white flex items-center gap-2`}
                  >
                    {data.type === "success" ? <PieChartIcon className="size-4" /> : null }
                    {data.type === "success" ? "Put on sale" : "Contact Us"}
                  </button>
                )
              }
              {data.type === "error" && !isFractionalize && (
                <button
                  onClick={onProceed}
                  disabled={isLoading}
                  className={`text-sm cursor-pointer rounded-xl bg-primary hover:bg-primary-hover px-4 py-[9.5px] font-semibold text-white hover:bg-primary-hover flex items-center gap-2 disabled:opacity-50`}
                >
                  {isLoading ? "Processing your Payment..." : "Retry"}
                </button>
              )}
            </div>
          ) : (
            <div className="flex w-full justify-end gap-3">
              {
                data.type === "success" && (
                  <button
                    onClick={() => {
                      router.push("/property-owner/listings");
                    }}
                    className={`text-sm cursor-pointer rounded-xl bg-white border border-primary px-4 py-[9.5px] font-semibold text-primary flex items-center gap-2`}
                  >
                    Back to Listings
                  </button>
                )
              }
              {data.type === "error" && (
                <button
                  onClick={onProceed}
                  disabled={isLoading}
                  className={`text-sm cursor-pointer rounded-xl bg-primary hover:bg-primary-hover px-4 py-[9.5px] font-semibold text-white hover:bg-primary-hover flex items-center gap-2 disabled:opacity-50`}
                >
                  {isLoading ? "Processing your Payment..." : "Retry"}
                </button>
              )}
            </div>
          )}
          
        </div>
      </div>
    </Modal>
  );
};

export default ModalNotif;
