import Image from "next/image";
import { FC, useState } from "react";
import { FiCheck } from "react-icons/fi";
import Modal from '../Modal';
import { DataProperty, IDataBuyToken, LeaseType } from "@/app/_types/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import { formatNumber, safePercent } from "@/app/_helpers";
import { createInvestorPayment } from "@/app/_services/property";
import { appConfig } from "@/app/_libs/config";

interface IModalProceedPaymentProps {
  visible: boolean,
  setVisible: (visible: boolean) => void;
  property: DataProperty;
  dataBuyToken?: IDataBuyToken;
  setDataNotif: (data: IModalNotif) => void;
  setVisibleModalNotif: (visible: boolean) => void;
  balance?: number;
}

const ModalProceedPayment: FC<IModalProceedPaymentProps> = ({
  visible,
  setVisible,
  property,
  dataBuyToken,
  setDataNotif,
  setVisibleModalNotif,
  balance = 0
}) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleConfirmPayment = async () => {
    try {
      setIsLoading(true);
      await createInvestorPayment({
        id: property.id,
        amount: dataBuyToken?.tokenCount || 0,
      });
      setVisibleModalNotif(true);
      setDataNotif({
        type: "success",
        title: "Token Purchase Success",
        description: "Your payment has been received. You can view your property in your portfolio page"
      });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setVisibleModalNotif(true);
      setDataNotif({
        type: "error",
        title: balance < totalPrice ? "Insufficient Balance" : "Token Purchase Failed",
        description: error?.response?.data?.message + " Please contact us for payment guidance." || error?.message + " Please contact us for payment guidance." || "Something went wrong. Please contact us for payment guidance."
      });
    } finally {
      setIsLoading(false);
      setVisible(false);
    }
  }

  const ownershipPercentage = property
    ? safePercent(Number(dataBuyToken?.tokenCount || 0), property.tokenTotal)
    : "0.00";

  // 5% platform fee
  const totalPrice = property ? (property.tokenPrice * Number(dataBuyToken?.tokenCount || 0)) + (property.tokenPrice * Number(dataBuyToken?.tokenCount || 0) * appConfig.FEE_PLATFORM) : 0;

  return (
    <Modal
      isOpen={visible}
      onClose={() => setVisible(false)}
      title="Proceed Payment"
    >
      <div className="py-6 px-5 pb-0">
        {/* Property Card */}
        <div className="flex max-lg:flex-col lg:items-center gap-4 bg-white rounded-xl shadow-md border border-[#F2F2F280] p-3 mb-6">
          <div className="w-36.5 h-[107px] max-lg:h-[150px] max-lg:w-full relative rounded-lg overflow-hidden flex-shrink-0">
            <Image
              src={property?.medias?.[0]?.url || "/images/villa-ombak-biru.png"}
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
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="flex items-center gap-1 font-bold text-[#00272C] text-base">
                <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
                {formatNumber(property?.tokenPrice)} USDC
              </span>
              <span className="text-[#6D6D6D]">/Token</span>
              <span className="mx-2 text-[#6D6D6D]">•</span>
              <span className="text-[#6D6D6D]">Minimum {property?.minPurchase} Token</span>
            </div>
            {/* Progress Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-[#6D6D6D]">
                <span>{safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%</span>
                <span>{property?.tokenPurchased}/{property?.tokenTotal} Token</span>
              </div>
              <div className="w-full bg-[#E7E7E7] h-2 rounded-full mt-1">
                <div
                  className="bg-[#00272C] h-2 rounded-full"
                  style={{ width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Price & Ownership */}
        <div className="bg-[#F5F5F4] rounded-lg px-5 py-4 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#222222]">Number of Token</span>
            <span className="flex items-center gap-1 font-semibold text-[#222222]">
              {dataBuyToken?.tokenCount} Tokens
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#222222]">Ownership</span>
            <span className="font-semibold text-[#222222]">{ownershipPercentage}%</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#222222]">Platform Fee</span>
            <span className="font-semibold text-[#222222]">
              {appConfig.FEE_PLATFORM * 100}%
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#222222]">Amount to pay</span>
            <span className="flex items-center gap-1 font-semibold text-[#222222]">
              <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
              {formatNumber(totalPrice)} USDC
            </span>
          </div>
        </div>

        <div className="mt-4 mb-4">
          <p className="text-sm text-[#344054]">
            You{"'"}re about to purchase {dataBuyToken?.tokenCount} Token for {property?.name}. Do you want to proceed with the payment?
          </p>
        </div>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token w-full flex flex-row justify-center lg:justify-end gap-3 px-5 py-4 max-md:pb-12">
        <button
          onClick={() => setVisible(false)}
          disabled={isLoading}
          className="bg-white text-black border border-[#00272C] px-4 py-[9.5px] rounded-xl font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer flex items-center gap-2"
        >
          Cancel
        </button>
        <button
          onClick={() => handleConfirmPayment()}
          disabled={isLoading}
          className="bg-[#00272C] text-white px-4 py-[9.5px] rounded-xl font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </>
          ) : (
            <>
              <FiCheck size={16} /> Confirm & Pay
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalProceedPayment;
