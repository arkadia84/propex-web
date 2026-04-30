import Image from "next/image";
import React, { useState } from "react";
import Modal from "../ui/Modal";
import { DataProperty, LeaseType } from "@/app/_types/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import { useRouter } from "next/navigation";
import { IDataBuyToken, OfferType } from "@/app/_types/property";
import { formatNumber, updateValuePrice } from "@/app/_helpers";
import { createInvestorPayment } from "@/app/_services/property";
import { useHideHeaderModal } from "@/app/_helpers/hooksHideHeader";
import { useUser } from "@/app/_providers/UserProvider";
interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  property: DataProperty;
  data: IModalNotif;
  dataBuyToken?: IDataBuyToken;
  setVisibleModalNotif?: (visible: boolean) => void;
  setDataNotif?: (data: IModalNotif) => void;
  balance?: number;
  onOpenAddFunds?: () => void;
}

const ModalNotif: React.FC<ModalNotifProps> = ({
  isOpen,
  onClose,
  property,
  data,
  dataBuyToken,
  setVisibleModalNotif,
  setDataNotif,
  balance = 0,
  onOpenAddFunds,
}) => {
  const { user } = useUser();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const hideHeader = useHideHeaderModal();

  const handleRetry = async () => {
    try {
      setIsLoading(true);
      await createInvestorPayment({
        id: property.id,
        amount: dataBuyToken?.tokenCount || 0,
      });
      if (setVisibleModalNotif && setDataNotif) {
        setVisibleModalNotif(true);
        setDataNotif({
          type: "success",
          title: "Token Purchase Success",
          description:
            property.offerType === OfferType.RENT ?
            "Your property has been successfully listed for rent." :
            "Your payment has been received. You can view your property in your portfolio page",
        });
      }
    } catch (error: any) {
      if (setVisibleModalNotif && setDataNotif) {
        setVisibleModalNotif(true);
        setDataNotif({
          type: "error",
          title:
            balance < (dataBuyToken?.price || 0) ? "Insufficient Balance" : "Token Purchase Failed",
          description:
            error?.response?.data?.message + " Please contact us for payment guidance." ||
            error?.message + " Please contact us for payment guidance." ||
            "Something went wrong. Please contact us for payment guidance.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => onClose(false)}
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

        {/* Property Card */}
        <div className="mb-5 flex gap-4 rounded-xl border border-[#F2F2F280] bg-white p-3 shadow-md max-lg:flex-col lg:items-center">
          <div className="relative h-[150px] w-full flex-shrink-0 overflow-hidden rounded-lg lg:h-[107px] lg:w-36.5">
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
            {data.type === "success" ? (
              <>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex items-center gap-1 text-base font-bold text-primary">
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
                  <div className="mt-1 h-2 w-full rounded-full bg-border-200">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{
                        width: `${(((property?.tokenPurchased || 0) / (property?.tokenTotal || 0)) * 100).toFixed(2)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-1 flex gap-2 rounded-lg bg-background-200 px-3 py-2 text-sm max-lg:flex-wrap lg:items-center">
                  <div className="flex items-center gap-2">
                    <Image
                      src={
                        user?.profilePicture &&
                        typeof user?.profilePicture === "string" &&
                        user?.profilePicture.startsWith("http")
                          ? user?.profilePicture
                          : "/images/buyer1.png"
                      }
                      alt="usdc"
                      width={16}
                      height={16}
                      className="rounded-full"
                    />
                    <span className="text-secondary">{user?.name}</span>
                  </div>
                  <div className="h-[19px] w-[1px] bg-border"></div>
                  <span className="text-sm font-semibold text-foreground">
                    {updateValuePrice(dataBuyToken?.price || 0)}
                  </span>
                  <div className="h-[19px] w-[1px] bg-border"></div>
                  <span className="text-sm font-semibold text-foreground">30 Days</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex w-full flex-col items-center justify-between border-t border-border p-4 sm:flex-row">
          <div className="flex w-full justify-end gap-3">
            <button
              onClick={() => {
                if (data.type === "success") {
                  router.push(`/portfolio`);
                } else {
                  onOpenAddFunds?.();
                }
              }}
              className={`cursor-pointer rounded-xl text-sm ${data.type === "success" ? "bg-primary hover:bg-primary-hover" : "border border-primary bg-white !text-black hover:opacity-50"} px-4 py-[9.5px] font-semibold text-white`}
            >
              {data.type === "success" ? "View Portfolio" : "Add Funds"}
            </button>
            {data.type === "error" && (
              <button
                onClick={handleRetry}
                disabled={isLoading}
                className={`cursor-pointer rounded-xl bg-primary px-4 py-[9.5px] text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50`}
              >
                {isLoading ? "Processing..." : "Retry"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalNotif;
