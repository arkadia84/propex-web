"use client";
import { formatNumber, safePercent } from "@/app/_helpers";
import { useUser } from "@/app/_providers/UserProvider";
import { DataProperty, IDataBuyToken, LeaseType } from "@/app/_types/property";
import { motion } from "framer-motion";
import Image from "next/image";
import { FC, useEffect, useState } from "react";
import { CheckIcon, MinusIcon, PlusIcon } from "../Icons";
import Modal from "../ui/Modal";
import { useQuery } from "@tanstack/react-query";
import { getDetailProperty } from "@/app/_services/property";

interface IModalBuyTokenProps {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  setVisibleModalProceedPayment: (visible: boolean) => void;
  propertyId: string | number;
  property?: DataProperty | null;
  setDataBuyToken: (data: IDataBuyToken) => void;
  onPropertyLoaded?: (property: DataProperty) => void;
  isInvestor?: boolean;
}

const ModalBuyToken: FC<IModalBuyTokenProps> = ({
  visible,
  setVisible,
  setVisibleModalProceedPayment,
  propertyId,
  property: initialProperty,
  setDataBuyToken,
  onPropertyLoaded,
  isInvestor = false,
}) => {
  const {
    data: propertyData,
    isLoading: isLoadingProperty,
    isFetching: isFetchingProperty,
  } = useQuery({
    queryKey: ["property", String(propertyId)],
    queryFn: () => getDetailProperty(String(propertyId)).then((res) => res.data),
    enabled: visible && !!propertyId && propertyId !== 0,
    initialData: initialProperty ?? undefined,
  });

  const property = propertyData ?? initialProperty;
  const isLoading = (isLoadingProperty || isFetchingProperty) && !property;

  useEffect(() => {
    if (property && onPropertyLoaded) {
      onPropertyLoaded(property);
    }
  }, [property, onPropertyLoaded]);

  // State
  const [tokenCount, setTokenCount] = useState<number | string>(property?.minPurchase || 1);
  const [sliderValue, setSliderValue] = useState(0);
  const [agreedTermsAndConditions, setAgreedTermsAndConditions] = useState(true);
  const [agreedPurchaseAgreement, setAgreedPurchaseAgreement] = useState(true);

  const { user } = useUser();
  // Calculate max token available for purchase
  const maxAvailableTokens = (property?.tokenTotal ?? 0) - (property?.tokenPurchased ?? 0);

  // Calculate ownership percentage
  const ownershipPercentage = property
    ? safePercent(Number(tokenCount), property.tokenTotal)
    : "0.00";

  // Calculate total price
  const totalPrice = property ? property.tokenPrice * Number(tokenCount) : 0;

  // Calculate sold percentage
  const soldPercentage = property
    ? safePercent(property.tokenPurchased || 0, property.tokenTotal || 1)
    : "0.00";

  // Handle token input change
  const handleTokenInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!property) return;

    // Check if the input is empty
    if (e.target.value === "") {
      setTokenCount("");
      setSliderValue(0);
      return;
    }

    // Remove minimum purchase constraint, only keep maximum constraint
    const val = Math.min(maxAvailableTokens, Number(e.target.value));

    setTokenCount(val);
    // Update slider value as percentage of total tokens
    setSliderValue((val / property.tokenTotal) * 100);
  };

  // Handle slider change
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!property) return;

    const val = Number(e.target.value);
    setSliderValue(val);

    // Convert percentage to token count
    const newTokenCount = Math.floor((val * property.tokenTotal) / 100);
    setTokenCount(Math.max(property.minPurchase, Math.min(maxAvailableTokens, newTokenCount)));
  };

  // Increment token count
  const incrementToken = () => {
    if (!property) return;
    const newCount = Math.min(maxAvailableTokens, Number(tokenCount) + 1);
    setTokenCount(newCount);
    // Update slider when incrementing
    setSliderValue((newCount / property.tokenTotal) * 100);
  };

  // Decrement token count
  const decrementToken = () => {
    if (!property) return;
    // Allow decrementing to zero by removing the Math.max with minPurchase
    // const newCount = Math.max(property.minPurchase, tokenCount - 1);
    const newCount = Math.max(0, Number(tokenCount) - 1);
    setTokenCount(newCount);
    // Update slider when decrementing
    setSliderValue((newCount / property.tokenTotal) * 100);
  };

  // set initiate data
  useEffect(() => {
    if (!property) return;
    if (!visible) return;
    setTokenCount(property.minPurchase);
    setSliderValue((property.minPurchase / property.tokenTotal) * 100);
    setAgreedTermsAndConditions(false);
    setAgreedPurchaseAgreement(false);
  }, [property, visible]);

  // Update data when token count changes
  useEffect(() => {
    if (!property) return;
    let price = property.tokenPrice * Number(tokenCount);
    if (isInvestor) {
      price = price;
    }

    const tempDataBuyToken = {
      tokenCount: Number(tokenCount),
      shares: (Number(tokenCount) / property.tokenTotal) * 100,
      price: price,
    };

    setDataBuyToken(tempDataBuyToken);
  }, [tokenCount, property, setDataBuyToken]);

  return (
    <Modal isOpen={visible} onClose={() => setVisible(false)} title="Buy Token">
      <div className={`relative mb-[13px] px-5 py-6 pb-0 ${isLoading ? "min-h-[300px]" : ""}`}>
        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}

        {/* Property Card */}
        {property && <PropertyCard property={property} soldPercentage={soldPercentage} />}

        {/* Buy Ownership Token - only show when property is loaded */}
        {property && (
          <>
            <div className="mb-4">
              <div className="text-foreground mb-2 font-semibold">Buy Ownership Token</div>

              {/* Token Counter */}
              <TokenCounter
                tokenCount={Number(tokenCount)}
                onDecrement={decrementToken}
                onIncrement={incrementToken}
                onChange={handleTokenInput}
                minPurchase={property?.minPurchase || 0}
                maxAvailable={maxAvailableTokens}
              />

              {/* Slider */}
              <TokenSlider
                sliderValue={property?.tokenTotal === 1 ? 100 : sliderValue}
                soldPercentage={soldPercentage}
                onChange={handleSliderChange}
                maxAvailable={maxAvailableTokens}
                minPurchase={property?.tokenTotal === 1 ? 0 : property?.minPurchase || 0}
              />
            </div>

            {/* Price & Shares Summary */}
            <PriceSummary
              totalPrice={totalPrice}
              ownershipPercentage={ownershipPercentage}
              balance={user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0}
            />
          </>
        )}
      </div>

      {/* Terms & Buy Button */}
      {property && (
        <FooterActions
          agreedTermsAndConditions={agreedTermsAndConditions}
          setAgreedTermsAndConditions={setAgreedTermsAndConditions}
          agreedPurchaseAgreement={agreedPurchaseAgreement}
          setAgreedPurchaseAgreement={setAgreedPurchaseAgreement}
          tokenCount={Number(tokenCount)}
          onBuyClick={() => {
            setVisibleModalProceedPayment(true);
            setVisible(false);
          }}
          setVisibleModalTermsAndConditions={() => {
            setVisible(false);
          }}
        />
      )}
    </Modal>
  );
};

// Property Card Component
const PropertyCard: FC<{ property: DataProperty; soldPercentage: string }> = ({
  property,
  soldPercentage,
}) => (
  <div className="mb-4 flex gap-4 rounded-xl border border-[#F2F2F280] bg-white p-3 shadow-md max-lg:flex-col lg:items-center">
    <div className="relative h-[150px] w-full flex-shrink-0 overflow-hidden rounded-lg lg:h-[107px] lg:w-36.5">
      <Image
        src={property?.medias?.[0]?.url || "/images/villa-ombak-biru.png"}
        alt={property?.name || "Property"}
        fill
        className="object-cover"
      />
    </div>
    <div className="flex-1">
      <div className="text-foreground text-base font-bold">{property?.name}</div>
      <div className="text-secondary text-[10px]">
        {property?.address} <span className="mx-1">|</span>{" "}
        {property?.leaseType === LeaseType.LEASEHOLD ? "Leasehold" : "Freehold"}
      </div>
      <div className="mt-1 flex items-center gap-2 text-sm">
        <span className="text-primary flex items-center gap-1 text-base font-bold">
          <Image
            src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
            alt="usdc"
            width={16}
            height={16}
          />
          {formatNumber(property?.tokenPrice)} USDC
        </span>
        <span className="text-secondary">/Token</span>
        <span className="text-secondary mx-2">•</span>
        <span className="text-secondary">Minimum {property?.minPurchase} Token</span>
      </div>

      {/* Progress Bar */}
      <div className="mt-2">
        <div className="text-secondary flex items-center justify-between text-xs">
          <span>{soldPercentage}%</span>
          <span>
            {property?.tokenPurchased}/{property?.tokenTotal} Token
          </span>
        </div>
        <div className="bg-border-200 mt-1 h-2 w-full rounded-full">
          <div
            className="bg-primary h-2 rounded-full"
            style={{ width: `${soldPercentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  </div>
);

// Token Counter Component
const TokenCounter: FC<{
  tokenCount: number;
  onDecrement: () => void;
  onIncrement: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  maxAvailable: number;
  minPurchase: number;
}> = ({ tokenCount, onDecrement, onIncrement, onChange, maxAvailable, minPurchase }) => (
  <div className="border-border mb-4 flex items-center justify-center gap-12 rounded-xl border bg-white px-6 py-4">
    <button
      onClick={onDecrement}
      disabled={minPurchase === tokenCount}
      className="border-border text-primary flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <MinusIcon className="size-5" />
    </button>
    <input
      type="number"
      value={tokenCount === 0 ? "" : tokenCount}
      onChange={onChange}
      className="font-openSans w-24 border-none bg-transparent text-center text-3xl font-bold outline-none"
      style={{ appearance: "textfield" }}
    />
    <button
      onClick={onIncrement}
      disabled={tokenCount >= maxAvailable}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border text-foreground hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <PlusIcon className="size-5" />
    </button>
  </div>
);

// Token Slider Component
const TokenSlider: FC<{
  sliderValue: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  maxAvailable: number;
  minPurchase: number;
  soldPercentage: string;
}> = ({ sliderValue, onChange, maxAvailable, minPurchase, soldPercentage }) => {
  const currentValue = isFinite(sliderValue) && !isNaN(sliderValue) ? sliderValue : 0;
  const minValue = Number(safePercent(minPurchase, maxAvailable));
  const maxValue = 100 - Number(soldPercentage);
  const percentage = maxValue - minValue > 0 ? ((currentValue - minValue) / (maxValue - minValue)) * 100 : 0;
  
  return (
    <>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-secondary">Min {safePercent(minPurchase, maxAvailable)}%</span>
        <span className="rounded-full border border-border bg-white px-3 py-1 text-sm font-semibold text-foreground shadow">
          {currentValue.toFixed(2)}%
        </span>
        <span className="text-secondary">Max {maxValue.toFixed(2)}%</span>
      </div>
      <div className="relative flex w-full items-center">
        {/* Custom slider track background */}
        <div 
          className="absolute h-3 w-full rounded-full bg-white"
          style={{ boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}
        />
        {/* Filled portion with brown color */}
        <div
          className="absolute left-0 top-0 h-3 rounded-full"
          style={{
            width: `${percentage}%`,
            backgroundColor: '#C2AF82',
            borderRadius: percentage >= 99.9 ? '6px' : '6px 0 0 6px',
          }}
        />
        {/* Range input */}
        <input
          type="range"
          min={minValue}
          max={maxValue}
          step={0.01}
          value={currentValue}
          onChange={onChange}
          className="token-slider relative z-10"
        />
      </div>
    </>
  );
};

// Price Summary Component
const PriceSummary: FC<{
  totalPrice: number;
  ownershipPercentage: string;
  balance: number | string;
}> = ({ totalPrice, ownershipPercentage, balance }) => (
  <div className="flex flex-col gap-2 rounded-lg bg-background-200 px-5 py-4">
    <div className="flex items-center justify-between text-xs">
      <span className="text-foreground">Balance</span>
      <span className="text-foreground flex items-center gap-1 font-semibold">
        <Image
          src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
          alt="usdc"
          width={16}
          height={16}
        />
        {formatNumber(Number(balance))} USDC
      </span>
    </div>
    <div className="flex items-center justify-between text-xs">
      <span className="text-foreground">Amount to Pay</span>
      <span className="text-foreground flex items-center gap-1 font-semibold">
        <Image
          src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
          alt="usdc"
          width={16}
          height={16}
        />
        {isFinite(totalPrice) && !isNaN(totalPrice) ? formatNumber(totalPrice) : "0.00"} USDC
      </span>
    </div>
    <div className="flex items-center justify-between text-xs">
      <span className="text-foreground">Ownership</span>
      <span className="text-foreground font-semibold">
        {isFinite(Number(ownershipPercentage)) && !isNaN(Number(ownershipPercentage))
          ? ownershipPercentage
          : "0.00"}
        %
      </span>
    </div>
  </div>
);

// Footer Actions Component
const FooterActions: FC<{
  agreedTermsAndConditions: boolean;
  agreedPurchaseAgreement: boolean;
  setAgreedTermsAndConditions: (value: boolean) => void;
  setAgreedPurchaseAgreement: (value: boolean) => void;
  onBuyClick: () => void;
  tokenCount: number;
  setVisibleModalTermsAndConditions: () => void;
}> = ({
  agreedTermsAndConditions,
  setAgreedTermsAndConditions,
  agreedPurchaseAgreement,
  setAgreedPurchaseAgreement,
  onBuyClick,
  tokenCount,
}) => (
  <div className="box-shadow-footer-modal-buy-token flex w-full flex-col items-center justify-between gap-3 px-5 py-4 max-sm:pb-12 md:flex-row">
    <div className="flex flex-col gap-2">
      <label className="flex cursor-pointer items-center gap-2 select-none">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded border-2 ${agreedTermsAndConditions ? "border-primary bg-primary" : "border-border bg-white"}`}
        >
          {agreedTermsAndConditions && <CheckIcon className="size-4 text-white" />}
        </span>
        <span className="text-foreground text-sm">
          I have agreed to{" "}
          <a
            href="#"
            className="text-primary underline"
            onClick={(e) => {
              e.preventDefault();
              window.open("/documents/PropexTOS.pdf", "_blank");
            }}
          >
            Terms of Service
          </a>
        </span>
        <input
          type="checkbox"
          checked={agreedTermsAndConditions}
          onChange={() => setAgreedTermsAndConditions(!agreedTermsAndConditions)}
          className="hidden"
        />
      </label>

      <label className="flex cursor-pointer items-center gap-2 select-none">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded border-2 ${agreedPurchaseAgreement ? "border-primary bg-primary" : "border-border bg-white"}`}
        >
          {agreedPurchaseAgreement && <CheckIcon className="size-4 text-white" />}
        </span>
        <span className="text-foreground text-sm">
          I have agreed to{" "}
          <a
            href="/documents/Token%20Purchase%20Agreement.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            Purchase Agreement
          </a>
        </span>
        <input
          type="checkbox"
          checked={agreedPurchaseAgreement}
          onChange={() => setAgreedPurchaseAgreement(!agreedPurchaseAgreement)}
          className="hidden"
        />
      </label>
    </div>
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="cursor-pointer rounded-lg bg-primary px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary"
      disabled={!agreedTermsAndConditions || !agreedPurchaseAgreement || tokenCount <= 0}
      onClick={onBuyClick}
    >
      Buy Now
    </motion.button>
  </div>
);

export default ModalBuyToken;
