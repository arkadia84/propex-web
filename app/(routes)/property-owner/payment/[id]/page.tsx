"use client";
import { AreaIcon, BathIcon, BedIcon, CheckIcon, CloseIcon } from "@/app/_components/Icons";
import ModalOwnershipModel from "@/app/_components/property-owner/payment/ModalOwnershipModel";
import ModalNotif from "@/app/_components/property-owner/payment/ModalNotif";
import ModalProceedPayment from "@/app/_components/property-owner/payment/ModalProceedPayment";
import { Input } from "@/app/_components/ui/Input";
import { Label } from "@/app/_components/ui/Label";
import {
  createFractionalizeExecuteV2 as createFractionalizeExecute,
  createFractionalizeInquiry,
  createPaymentV2 as createPayment,
  createPaymentInquiry,
  getPropertyOwnerById,
} from "@/app/_services/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import {
  DataPropertyOwner,
  FractionalizeType,
  IRequestCreateFractionalizeInquiry,
  IRequestCreatePaymentInquiry,
  LeaseType,
} from "@/app/_types/property";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { OfferType } from "@/app/_types/property";

function USDCIcon() {
  return (
    <Image
      src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
      alt="USDC"
      className="mr-1 inline h-4 w-4 align-middle"
      width={16}
      height={16}
    />
  );
}

const getPropertyTypeString = (type: number): string => {
  switch (type) {
    case 1:
      return "Apartment";
    case 2:
      return "Hotel";
    case 3:
      return "Land";
    default:
      return "Unknown";
  }
};

export default function PaymentPage() {
  const { id } = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<DataPropertyOwner>();
  const [isLoading, setIsLoading] = useState(true);
  const [promo, setPromo] = useState("");
  const [promoStatus, setPromoStatus] = useState<"idle" | "valid" | "invalid" | "checking">("idle");
  const [promoInfo, setPromoInfo] = useState<{ name: string; percent: number } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [listingFee] = useState(1500);
  const [isLoadingFractionalize, setIsLoadingFractionalize] = useState(false);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);
  const [promoValue, setPromoValue] = useState(0);
  const [total, setTotal] = useState(listingFee);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalNotifOpen, setIsModalNotifOpen] = useState(false);
  const [modalNotifData, setModalNotifData] = useState<IModalNotif>({
    type: "success",
    title: "Your payment has been received",
    description:
      "An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.",
  });
  const [isModalFractionalizeOpen, setIsModalFractionalizeOpen] = useState(false);
  const [isFractionalize, setIsFractionalize] = useState(false);
  const [safeAddress, setSafeAddress] = useState("");

  const fetchProperty = async () => {
    try {
      const response = await getPropertyOwnerById(id as string);
      setProperty(response.data);
      setSafeAddress(response?.data?.safeAddress || "");
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const validatePromoCode = useCallback(
    async (promoCode: string) => {
      if (promoCode.trim() === "") {
        setPromoStatus("idle");
        setPromoInfo(null);
        setPromoError("");
        setPromoValue(0);
        setTotal(listingFee);
        return;
      }
      setPromoStatus("checking");
      setPromoError("");
      setPromoInfo(null);
      setPromoValue(0);
      try {
        const data: IRequestCreatePaymentInquiry = {
          id: property?.id as number,
          promoCode: promoCode,
        };
        const response = await createPaymentInquiry(data);
        if (response && response.data) {
          setPromoStatus(response.data.discount > 0 ? "valid" : "invalid");
          setPromoValue(response.data.discount || 0);
          setSafeAddress(response.data.property.safeAddress);
          if (isNaN(response.data.discount)) {
            setTotal(listingFee);
          } else {
            setTotal(response.data.total);
          }
          if (response.data.discount > 0) {
            setPromoInfo({
              name: response.data.promoCode,
              percent: Math.round((response.data.discount / response.data.subtotal) * 100),
            });
            setPromoError("");
          } else {
            setPromoInfo(null);
            setPromoError("Promo code is invalid or expired");
          }
        } else {
          setPromoStatus("invalid");
          setPromoInfo(null);
          setPromoError("Promo code is invalid or expired");
          setPromoValue(0);
          setTotal(listingFee);
        }
      } catch {
        setPromoStatus("invalid");
        setPromoInfo(null);
        setPromoError("Promo code is invalid or expired");
        setPromoValue(0);
        setTotal(listingFee);
      }
    },
    [property?.id, listingFee]
  );

  // Auto-validate promo code when user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (promo.trim() !== "") {
        validatePromoCode(promo);
      }
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [promo, validatePromoCode]);

  const handleProceedPayment = async () => {
    setIsLoading(true);
    try {
      if (!property) {
        toast.error("Property not found");
        return;
      }
      const data: IRequestCreatePaymentInquiry = {
        id: property.id as number,
        promoCode: promo ? promo : null,
      };
      const response = await createPaymentInquiry(data);
      setSafeAddress(response.data.property.safeAddress);
      if (isNaN(response.data.discount)) {
        setTotal(listingFee);
      } else {
        setTotal(response.data.total);
      }
      setIsModalOpen(true);
    } catch (error: any) {
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Payment failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleConfirmPayment = async () => {
    setIsLoadingPayment(true);
    setIsFractionalize(false);
    try {
      if (!property) {
        toast.error("Property not found");
        return;
      }
      const data: IRequestCreatePaymentInquiry = {
        id: property.id as number,
        promoCode: promo ? promo : null,
      };
      await createPayment(data);
      fetchProperty();
      setIsModalOpen(false);
      setModalNotifData({
        type: "success",
        title: "Your payment has been received",
        description:
          property.offerType === OfferType.RENT ?
          "Your property has been successfully listed for rent." :
          "An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.",
      });
      setIsModalNotifOpen(true);
    } catch (error) {
      let message = "Payment failed";
      if (typeof error === "object" && error && "response" in error && (error as { response?: { data?: { message?: string } } }).response?.data?.message) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Payment Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsLoadingPayment(false);
    }
  };

  const handleFractionalize = async (type: number) => {
    setIsLoadingFractionalize(true);
    setIsFractionalize(true);
    try {
      // setIsModalFractionalizeOpen(false);
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction:
          type === 10
            ? FractionalizeType.FRACTIONALIZE_10
            : type === 100
              ? FractionalizeType.FRACTIONALIZE_100
              : type === 1000
                ? FractionalizeType.FRACTIONALIZE_1000
                : type === 10000
                  ? FractionalizeType.FRACTIONALIZE_10000
                  : FractionalizeType.FRACTIONALIZE_1000,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsLoadingFractionalize(false);
      setIsModalFractionalizeOpen(false);
    }
  };

  const handleSingleOwnership = async () => {
    setIsLoadingFractionalize(true);
    setIsFractionalize(false);
    try {
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction: FractionalizeType.FRACTIONALIZE_1,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsLoadingFractionalize(false);
      setIsModalFractionalizeOpen(false);
    }
  };

  const handleOpenFractionalize = () => {
    setIsModalFractionalizeOpen(true);
    setIsModalNotifOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="border-primary h-12 w-12 animate-spin rounded-full border-b-2"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white py-8">
        Property not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8 max-lg:px-4">
      <h1 className="mb-8 text-center text-2xl font-bold">Payment</h1>
      <div className="mx-auto max-w-[516px]">
        {/* Card */}
        <div className="payment-card-property mb-8 rounded-xl p-2">
          {/* Property Info */}
          <div className="payment-card-property-active mb-4 flex w-full items-center gap-3 rounded-xl p-2 max-md:flex-col">
            <Image
              src={property.medias?.[0]?.url || "/images/placeholder.png"}
              alt={property.name}
              className="h-[111px] min-w-[146px] rounded-lg object-cover max-md:h-[150px] max-md:w-full"
              width={146}
              height={111}
            />
            <div className="w-full">
              <div className="text-sm font-bold">{property.name}</div>
              <div className="text-secondary mb-2 text-[10px]">
                {getPropertyTypeString(property.type)} in {property.city?.name},{" "}
                {property.country?.name} |{" "}
                {property.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
              </div>
              <div className="mb-2 text-base font-bold">${property.value?.toLocaleString()}</div>
              <div className="text-foreground flex w-full gap-2 text-xs">
                <div className="bg-background-100 flex items-center justify-center gap-1 rounded-lg px-3 py-2">
                  <div className="h-4 w-4">
                    <BedIcon />
                  </div>
                  {property.bedroomCount}
                </div>
                <div className="bg-background-100 flex items-center justify-center gap-1 rounded-lg px-3 py-2">
                  <div className="h-4 w-4">
                    <BathIcon />
                  </div>
                  {property.bathroomCount}
                </div>
                <div className="bg-background-100 flex items-center justify-center gap-1 rounded-lg px-3 py-2">
                  <div className="h-4 w-4">
                    <AreaIcon />
                  </div>
                  {property.landArea} m2
                </div>
              </div>
            </div>
          </div>
          {/* Promo Code */}
          <div className="relative col-span-2">
            <div
              className={`flex items-center gap-4 rounded-lg border bg-white px-4 py-2 transition-all duration-200 ${promoStatus === "valid" ? "border-[#006609]" : promoStatus === "invalid" ? "border-red-500" : "border-border"}`}
            >
              <div className="w-full flex-1">
                <Label className="text-secondary text-xs" htmlFor="promoCode">
                  Promo Code
                </Label>
                <Input
                  id="promoCode"
                  name="promoCode"
                  placeholder="Input Promo Code"
                  value={promo}
                  onChange={(e) => {
                    setPromo(e.target.value);
                    setPromoStatus("idle");
                    setPromoError("");
                    setPromoInfo(null);
                    setPromoValue(0);
                  }}
                  className="placeholder:text-tertiary h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none"
                />
              </div>
              {promoStatus === "valid" && (
                <span className="absolute top-1/3 right-4 flex h-5 w-5 -translate-y-1/3 items-center justify-center rounded-full bg-[#006609]">
                  <CheckIcon className="size-2.5 text-white" />
                </span>
              )}
              {promoStatus === "invalid" && (
                <span className="absolute top-1/3 right-4 flex h-5 w-5 -translate-y-1/3 items-center justify-center rounded-full bg-red-500">
                  <CloseIcon className="text-lg text-white size-2.5" />
                </span>
              )}
            </div>
            {promoStatus === "valid" && promoInfo && (
              <div className="text-secondary text-sm">
                {promoInfo.name} - {promoInfo.percent}% Discount
              </div>
            )}
            {promoStatus === "invalid" && promoError && (
              <div className="text-sm text-red-500">{promoError}</div>
            )}
          </div>
          {/* Fee Summary */}
          <div className="bg-background-100 mt-4 mb-4 rounded-lg px-4 py-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-foreground text-xs">Listing Fee</span>
              <span className="flex items-center text-xs font-semibold">
                <USDCIcon /> {listingFee.toLocaleString()} USDC
              </span>
            </div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-foreground text-xs">Promo</span>
              <span
                className={`flex items-center text-xs font-semibold ${promoValue > 0 ? "text-[#006609]" : ""}`}
              >
                {promoValue > 0 ? (
                  <>
                    <USDCIcon />-{promoValue.toLocaleString()} USDC
                  </>
                ) : (
                  "-"
                )}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[#E5E5E5] pt-2">
              <span className="text-foreground text-xs font-semibold">Total</span>
              <span className="flex items-center text-xs font-bold">
                <USDCIcon /> {total.toLocaleString()} USDC
              </span>
            </div>
          </div>
          <button
            onClick={handleProceedPayment}
            className="bg-primary mt-2 w-full cursor-pointer rounded-xl py-[10px] text-base font-semibold text-white transition hover:bg-[#00363d]"
          >
            Proceed Payment
          </button>
        </div>
        {/* Terms & Conditions */}
        <div className="bg-background-200 rounded-xl p-6">
          <div className="font-semibold">Payment Terms & Conditions</div>
          <hr className="border-border my-4 border-t" />
          <ul className="text-foreground list-disc space-y-1 pl-5 text-xs">
            <li>All payments made in RWA cryptocurrency are final and non-refundable.</li>
            <li>Listing fees are based on the crypto-to-fiat rate at the time of payment.</li>
            <li>
              You are responsible for:
              <ul className="list-disc pl-5">
                <li>Entering the correct wallet address</li>
                <li>Sending the exact amount</li>
                <li>Covering network (gas) fees</li>
              </ul>
            </li>
            <li>We are not liable for failed, delayed, or misdirected transactions.</li>
            <li>
              Your property listing will go live after payment confirmation on the blockchain.
            </li>
            <li>By paying with RWA crypto, you accept the risks of blockchain technology.</li>
            <li>For payment issues, please contact support immediately.</li>
          </ul>
        </div>
      </div>
      <ModalProceedPayment
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        amount={total}
        onProceed={handleConfirmPayment}
        isLoading={isLoadingPayment}
      />
      <ModalNotif
        isOpen={isModalNotifOpen}
        onClose={() => {
          setIsModalNotifOpen(false);
          if (isFractionalize && modalNotifData.type === "success") {
            router.push("/property-owner/listings");
          }
        }}
        data={modalNotifData}
        onFractionalize={handleOpenFractionalize}
        isFractionalize={isFractionalize}
        onProceed={handleConfirmPayment}
        isLoading={isLoadingPayment}
        offerType={property?.offerType || OfferType.SALE}
      />
      <ModalOwnershipModel
        isOpen={isModalFractionalizeOpen}
        onClose={() => setIsModalFractionalizeOpen(false)}
        onFractionalize={handleFractionalize}
        onSingleOwnership={handleSingleOwnership}
        price={property.value}
        address={safeAddress}
        isLoading={isLoadingFractionalize}
        propertyName={property.name}
      />
    </div>
  );
}
