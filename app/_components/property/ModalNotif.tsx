import Image from "next/image";
import React from "react";
import Modal from "../Modal";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { DataProperty, LeaseType } from "@/app/_types/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import { useRouter } from "next/navigation";
import { IDataBuyToken } from "@/app/_types/property";
import { formatNumber, updateValuePrice } from "@/app/_helpers";
interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  property: DataProperty;
  data: IModalNotif;
  dataBuyToken?: IDataBuyToken;
}

const ModalNotif: React.FC<ModalNotifProps> = ({ isOpen, onClose, property, data, dataBuyToken }) => {
  const { state } = useGlobalContext();
  const router = useRouter();
  return (
    <Modal isOpen={isOpen} onClose={() => onClose(false)} title="" hideHeader>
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

        {/* Property Card */}
        <div className="mb-5 flex max-lg:flex-col lg:items-center gap-4 rounded-xl border border-[#F2F2F280] bg-white p-3 shadow-md">
          <div className="relative h-[150px] w-full lg:h-[107px] lg:w-36.5 flex-shrink-0 overflow-hidden rounded-lg">
            <Image
              src={property?.medias?.[0]?.url || "/images/villa-ombak-biru.png"}
              alt="Villa Ombak Biru"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="text-base font-bold text-[#222]">{property?.name}</div>
            <div className="text-[10px] text-[#6D6D6D]">
              {property?.address} <span className="mx-1">|</span>{" "}
              {property?.leaseType === LeaseType.LEASEHOLD ? "Leasehold" : "Freehold"}
            </div>
            {data.type === "success" ? (
              <>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex items-center gap-1 text-base font-bold text-[#00272C]">
                    <Image
                      src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                      alt="usdc"
                      width={16}
                      height={16}
                    />
                    {formatNumber(property?.tokenPrice)} USDC
                  </span>
                  <span className="text-[#6D6D6D]">/Token</span>
                  <span className="mx-2 text-[#6D6D6D]">•</span>
                  <span className="text-[#6D6D6D]">Minimum {property?.minPurchase} Token</span>
                </div>
                {/* Progress Bar */}
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs text-[#6D6D6D]">
                    <span>
                      {(
                        ((property?.tokenPurchased || 0) / (property?.tokenTotal || 0)) *
                        100
                      ).toFixed(2)}
                      %
                    </span>
                    <span>
                      {property?.tokenPurchased}/{property?.tokenTotal} Token
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-[#E7E7E7]">
                    <div
                      className="h-2 rounded-full bg-[#00272C]"
                      style={{
                        width: `${(((property?.tokenPurchased || 0) / (property?.tokenTotal || 0)) * 100).toFixed(2)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-1 flex lg:items-center gap-2 rounded-lg bg-[#F7F9FB] px-3 py-2 text-sm max-lg:flex-wrap">
                  <div className="flex items-center gap-2">
                    <Image
                      src={state.user?.profilePicture || "/images/buyer-1.png"}
                      alt="usdc"
                      width={16}
                      height={16}
                      className="rounded-full"
                    />
                    <span className="text-[#6D6D6D]">{state.user?.name}</span>
                  </div>
                  <div className="h-[19px] w-[1px] bg-[#D9DFDF]"></div>
                  <span className="text-sm font-semibold text-[#222222]">
                    {updateValuePrice(dataBuyToken?.price || 0)}
                  </span>
                  <div className="h-[19px] w-[1px] bg-[#D9DFDF]"></div>
                  <span className="text-sm font-semibold text-[#222222]">30 Days</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex w-full flex-col items-center justify-between border-t border-[#D9DFDF] p-4 sm:flex-row">
          <div className="flex w-full justify-end gap-4">
            <button
              onClick={() => {
                if (data.type === "success") {
                  router.push(`/portfolio`);
                } else {
                  window.location.href = "mailto:hello@propex.app";
                }
              }}
              className={`cursor-pointer rounded-xl bg-[#00272C] px-4 py-[9.5px] font-semibold text-white hover:bg-[#001a1e]`}
            >
              {data.type === "success" ? "View Property" : "Contact Us"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalNotif;
