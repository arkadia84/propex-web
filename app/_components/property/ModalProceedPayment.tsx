import Image from "next/image";
import { FC, useState } from "react";
import Modal from "../ui/Modal";
import { DataProperty, IDataBuyToken, LeaseType } from "@/app/_types/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import { formatNumber, safePercent } from "@/app/_helpers";
import { createInvestorPayment } from "@/app/_services/property";
import { CheckIcon } from "../Icons";

interface IModalProceedPaymentProps {
  visible: boolean;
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
  balance = 0,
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
        description:
          "Your payment has been received. You can view your property in your portfolio page",
      });
    } catch (error: any) {
      setVisibleModalNotif(true);
      setDataNotif({
        type: "error",
        title: balance < totalPrice ? "Insufficient Balance" : "Token Purchase Failed",
        description:
          error?.response?.data?.message + " Please contact us for payment guidance." ||
          error?.message + " Please contact us for payment guidance." ||
          "Something went wrong. Please contact us for payment guidance.",
      });
    } finally {
      setIsLoading(false);
      setVisible(false);
    }
  };

  const ownershipPercentage = property
    ? safePercent(Number(dataBuyToken?.tokenCount || 0), property.tokenTotal)
    : "0.00";

  const totalPrice = property ? property.tokenPrice * Number(dataBuyToken?.tokenCount || 0) : 0;

  return (
    <Modal isOpen={visible} onClose={() => setVisible(false)} title="Proceed Payment">
      <div className="px-5 py-6 pb-0">
        {/* Property Card */}
        <div className="mb-6 flex gap-4 rounded-xl border border-[#F2F2F280] bg-white p-3 shadow-md max-lg:flex-col lg:items-center">
          <div className="relative h-[107px] w-36.5 flex-shrink-0 overflow-hidden rounded-lg max-lg:h-[150px] max-lg:w-full">
            <Image
              src={property?.medias?.[0]?.url || "/images/villa-ombak-biru.png"}
              alt="Villa Ombak Biru"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="text-base font-bold text-foreground">{property?.name}</div>
            <div className="text-[10px] text-secondary">
              {property?.address} <span className="mx-1">|</span>{" "}
              {property?.leaseType === LeaseType.LEASEHOLD ? "Leasehold" : "Freehold"}
            </div>
            <div className="mt-1 flex items-center gap-2 text-sm">
              <span className="flex items-center gap-1 text-base font-bold text-foreground">
                <Image
                  src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                  alt="usdc"
                  width={16}
                  height={16}
                />
                {formatNumber(property?.tokenPrice)} USDC
              </span>
              <span className="text-secondary">/Token</span>
              <span className="mx-2 text-secondary">•</span>
              <span className="text-secondary">Minimum {property?.minPurchase} Token</span>
            </div>
            {/* Progress Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>
                  {safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%
                </span>
                <span>
                  {property?.tokenPurchased}/{property?.tokenTotal} Token
                </span>
              </div>
              <div className="mt-1 h-2 w-full rounded-full bg-border-200">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{
                    width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Price & Ownership */}
        <div className="flex flex-col gap-2 rounded-lg bg-background-200 px-5 py-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground">Number of Token</span>
            <span className="flex items-center gap-1 font-semibold text-foreground">
              {dataBuyToken?.tokenCount} Tokens
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground">Ownership</span>
            <span className="font-semibold text-foreground">{ownershipPercentage}%</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground">Platform Fee</span>
            <span className="font-semibold text-foreground">FREE</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground">Amount to pay</span>
            <span className="flex items-center gap-1 font-semibold text-foreground">
              <Image
                src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                alt="usdc"
                width={16}
                height={16}
              />
              {formatNumber(totalPrice)} USDC
            </span>
          </div>
        </div>

        <div className="mt-4 mb-4">
          <p className="text-sm text-[#344054]">
            You{"'"}re about to purchase {dataBuyToken?.tokenCount} Token for {property?.name}. Do
            you want to proceed with the payment?
          </p>
        </div>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token flex w-full flex-row justify-center gap-3 px-5 py-4 max-md:pb-12 lg:justify-end">
        <button
          onClick={() => setVisible(false)}
          disabled={isLoading}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-primary bg-white px-4 py-[9.5px] text-sm font-semibold text-black transition-colors disabled:opacity-60 hover:bg-[#F1EFE2]"
        >
          Cancel
        </button>
        <button
          onClick={() => handleConfirmPayment()}
          disabled={isLoading}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-[9.5px] text-sm font-semibold text-white transition-colors disabled:opacity-60 hover:bg-primary-hover"
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              Processing...
            </>
          ) : (
            <>
              <CheckIcon className="size-4" /> Confirm & Pay
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalProceedPayment;
