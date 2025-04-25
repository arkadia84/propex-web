import Image from "next/image";
import React from "react";
import Modal from "../Modal";
import { useGlobalContext } from "@/app/_providers/stores";
import { DataProperty, LeaseType } from "@/app/_types/property";
import { IModalNotif } from "@/app/_types/modalNotif";

interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  property: DataProperty;
  data: IModalNotif;
}

const ModalNotif: React.FC<ModalNotifProps> = ({
  isOpen,
  onClose,
  property,
  data
}) => {
  const { state } = useGlobalContext();
  return (
    <Modal isOpen={isOpen} onClose={() => onClose(false)} title="">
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
        <div className="flex items-center gap-4 bg-white rounded-xl shadow-md border border-[#F2F2F280] p-3 mb-5">
          <div className="w-36.5 h-[107px] relative rounded-lg overflow-hidden flex-shrink-0">
            <Image
              src="/images/villa-ombak-biru.png"
              alt="Villa Ombak Biru"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="font-bold text-base text-[#222]">{property?.name}</div>
            <div className="text-[10px] text-[#6D6D6D]">
              {property?.address} <span className="mx-1">|</span> {property?.leaseType === LeaseType.LEASEHOLD ? 'Leasehold' : 'Freehold'}
            </div>
            {
              data.type === "success" ? (
                <>
                  <div className="flex items-center gap-2 mt-1 text-sm">
                    <span className="flex items-center gap-1 font-bold text-[#00272C] text-base">
                      <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
                      {property?.tokenPrice} USDC
                    </span>
                    <span className="text-[#6D6D6D]">/Token</span>
                    <span className="mx-2 text-[#6D6D6D]">•</span>
                    <span className="text-[#6D6D6D]">Minimum {property?.minPurchase} Token</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-[#6D6D6D]">
                      <span>{((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2) }%</span>
                      <span>{property?.tokenPurchased}/{property?.tokenTotal} Token</span>
                    </div>
                    <div className="w-full bg-[#E7E7E7] h-2 rounded-full mt-1">
                      <div
                        className="bg-[#00272C] h-2 rounded-full"
                        style={{ width: `${((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2)}%` }}
                      ></div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mt-1 text-sm py-2 px-3 bg-[#F7F9FB] rounded-lg">
                    <div className="flex gap-2 items-center">
                      <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
                      <span className="text-[#6D6D6D]">{state.user?.name}</span>
                    </div>
                    <div className="bg-[#D9DFDF] h-[19px] w-[1px]"></div>
                    <span className="text-sm text-[#222222] font-semibold">${property?.value.toLocaleString()}</span>
                    <div className="bg-[#D9DFDF] h-[19px] w-[1px]"></div>
                    <span className="text-sm text-[#222222] font-semibold">30 Days</span>
                  </div>
                </>
              )}
          </div>
        </div>

        <div className="w-full flex flex-col sm:flex-row items-center justify-between p-4 border-t border-[#D9DFDF]">
          <div className="w-full flex gap-4 justify-end">
            <button
              onClick={() => console.log("todo")}
              className={`px-6 py-2 rounded-lg text-white font-semibold bg-[#00272C] hover:bg-[#001a1e] cursor-pointer`}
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
