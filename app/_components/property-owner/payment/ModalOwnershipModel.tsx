import React, { useMemo, useState, useEffect } from "react";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import { CheckIcon } from "@/app/_components/Icons";
import { shortenAddress } from "@/app/_libs/utils";
import { CopyIcon, PieChartIcon } from "@/app/_components/Icons";
import { formatNumber } from "@/app/_helpers";

type OwnershipType = "single" | "fractional" | null;
type ViewState = "selection" | "single" | "fractional";

interface ModalOwnershipModelProps {
  isOpen: boolean;
  onClose: () => void;
  onFractionalize: (type: number) => void;
  onSingleOwnership?: () => void;
  price: number;
  address: string;
  propertyName: string;
  isLoading: boolean;
}

const tokenOptions = [10, 100, 1000, 10000];

const ModalOwnershipModel: React.FC<ModalOwnershipModelProps> = ({
  isOpen,
  onClose,
  onFractionalize,
  onSingleOwnership,
  price,
  address,
  propertyName,
  isLoading,
}) => {
  const [ownershipType, setOwnershipType] = useState<OwnershipType>(null);
  const [viewState, setViewState] = useState<ViewState>("selection");
  const [selectedTokens, setSelectedTokens] = useState(10000);
  const [acknowledged, setAcknowledged] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setOwnershipType(null);
      setViewState("selection");
      setSelectedTokens(10000);
      setAcknowledged(false);
      setCopied(false);
    }
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOwnershipSelect = (type: OwnershipType) => {
    setOwnershipType(type);
    if (type === "single") {
      setViewState("single");
    } else if (type === "fractional") {
      setViewState("fractional");
    }
  };

  const handleContinue = () => {
    if (ownershipType === "single") {
      setViewState("single");
    } else if (ownershipType === "fractional") {
      setViewState("fractional");
    }
  };

  const handlePrevious = () => {
    setViewState("selection");
    setOwnershipType(null);
    setAcknowledged(false);
  };

  const handleListAsSingle = () => {
    if (isLoading || !onSingleOwnership) return;
    onSingleOwnership();
  };

  const handleListAsFractional = () => {
    if (isLoading || !acknowledged) return;
    // Pass the token count as number, parent will map it to FractionalizeType
    onFractionalize(selectedTokens);
  };

  const singlePrice = useMemo(() => {
    return price; // Full price for single ownership
  }, [price]);

  const fractionalPrice = useMemo(() => {
    return price / selectedTokens;
  }, [price, selectedTokens]);

  const getTitle = () => {
    switch (viewState) {
      case "single":
        return "Single ownership";
      case "fractional":
        return "Fractionalize";
      default:
        return "Choose ownership model";
    }
  };

  const renderSelectionView = () => (
    <div className="flex flex-col pt-6 pb-0 w-full px-0">
      <div className="px-[20px] mb-6">
        {/* Single Ownership Option */}
        <button 
          onClick={() => setOwnershipType("single")}
          className={`relative mb-4 border ${ownershipType === "single" ? "border-foreground" : "border-[#999999]"} rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:border-foreground hover:shadow-sm w-full`}>
          <label className="flex items-start gap-3 cursor-pointer w-full">
            <input
              type="radio"
              name="ownership"
              checked={ownershipType === "single"}
              onChange={() => setOwnershipType("single")}
              className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
            />
            <div className="flex-1 text-left">
              <div className="text-base font-semibold mb-3">Single ownership</div>
              <ul className="text-sm text-foreground list-disc pl-4">
                <li>100% owned by one buyer</li>
                <li>No fractional ownership</li>
              </ul>
            </div>
          </label>
          <Image src="/images/cube-single.png" alt="Single ownership" width={160} height={160} className="w-24 h-24 absolute right-0 bottom-0" />
        </button>

        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 border-t border-border"></div>
          <span className="text-sm text-secondary">OR</span>
          <div className="flex-1 border-t border-border"></div>
        </div>

        {/* Fractional Ownership Option */}
        <button 
          onClick={() => setOwnershipType("fractional")}
          className={`relative border ${ownershipType === "fractional" ? "border-foreground" : "border-[#999999]"} rounded-lg p-4 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:border-foreground hover:shadow-sm w-full`}>
          <label className="flex items-start gap-3 cursor-pointer w-full">
            <input
              type="radio"
              name="ownership"
              checked={ownershipType === "fractional"}
              onChange={() => setOwnershipType("fractional")}
              className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
            />
            <div className="flex-1 text-left">
              <div className="text-base font-semibold mb-3">Fractional ownership</div>
              <ul className="text-sm text-foreground list-disc pl-4">
                <li>Property NFT locked in multi-sig</li>
                <li>Ownership split into tokens</li>
                <li className="text-foreground font-semibold">This action is irreversible</li>
              </ul>
            </div>
          </label>
          <Image src="/images/cube-multi.png" alt="Fractional ownership" width={160} height={160} className="w-24 h-24 absolute right-0 bottom-0" />
        </button>
      </div>

      <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
        <button
          onClick={handleContinue}
          disabled={!ownershipType}
          className="bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
        >
          Continue
        </button>
      </div>
    </div>
  );

  const renderSingleOwnershipView = () => (
    <div className="flex flex-col pt-6 pb-0 w-full px-0">
      {/* Ownership Token Price Card */}
      <div className="bg-background-200 rounded-lg px-4 py-3 mx-[20px] mb-6">
        <div className="text-secondary mb-1">Ownership Token Price</div>
        <div className="flex items-center gap-3 mb-2">
          <Image
            src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
            alt="USDC"
            width={28}
            height={28}
            className="w-7 h-7"
          />
          <div className="text-foreground text-lg font-bold">{formatNumber(singlePrice)} USDC</div>
        </div>
        <div className="flex flex-col mt-4 gap-3">
          <div className="flex justify-between w-full">
            <div className="text-xs text-secondary">You{"'"}re sending</div>
            <div className="text-xs text-foreground font-semibold">1 {propertyName} ERC-721</div>
          </div>
          <div className="flex justify-between items-center gap-2">
            <div className="text-xs text-secondary">To</div>
            <div className="flex gap-2 items-center justify-center">
              <div className="text-xs text-foreground font-semibold">{shortenAddress(address)}</div>
              <button
                onClick={handleCopy}
                className="border border-primary rounded-lg px-3 py-1 text-xs flex items-center gap-1 bg-white hover:bg-background-100 transition text-xs text-primary font-semibold cursor-pointer"
                disabled={copied}
              >
                <CopyIcon className="size-4 text-foreground" /> {copied ? "Success Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="text-[#344054] text-sm mb-6 px-[20px]">
        By listing the property as single ownership, the property will remain fully owned by one buyer. You may choose to fractionalize later, before the property is sold.
      </div>

      <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />

      {/* Buttons */}
      <div className="flex justify-between w-full gap-3 pb-6 px-[20px]">
        <button
          onClick={handlePrevious}
          className="bg-white border border-border text-foreground py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-background-100 transition cursor-pointer"
        >
          Previous
        </button>
        <button
          onClick={handleListAsSingle}
          disabled={isLoading}
          className="bg-primary disabled:opacity-60 text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white inline-block mr-2" />
              Proceeding...
            </>
          ) : (
            "List as single"
          )}
        </button>
      </div>
    </div>
  );

  const renderFractionalOwnershipView = () => (
    <div className="flex flex-col pt-6 pb-0 w-full px-0">
      {/* Token Selection */}
      <div className="px-[20px] mb-6">
        <div className="text-base font-semibold mb-3">Fractionalize</div>
        <div className="flex gap-3">
          {tokenOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setSelectedTokens(opt)}
              className={`cursor-pointer flex-1 py-2 rounded-xl text-base border transition-all ${
                selectedTokens === opt
                  ? "bg-white border-2 border-foreground shadow font-semibold"
                  : "bg-white border border-border"
              }`}
            >
              {opt.toLocaleString()} Token
            </button>
          ))}
        </div>
      </div>

      {/* Ownership Token Price Card */}
      <div className="bg-background-200 rounded-lg px-4 py-3 mx-[20px] mb-6">
        <div className="text-secondary mb-1">Ownership Token Price</div>
        <div className="flex items-center gap-3 mb-2">
          <Image
            src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
            alt="USDC"
            width={28}
            height={28}
            className="w-7 h-7"
          />
          <div className="text-foreground text-lg font-bold">{formatNumber(fractionalPrice)} USDC</div>
        </div>
        <div className="flex flex-col mt-4 gap-3">
          <div className="flex justify-between w-full">
            <div className="text-xs text-secondary">You{"'"}re sending</div>
            <div className="text-xs text-foreground font-semibold">1 {propertyName} ERC-721</div>
          </div>
          <div className="flex justify-between items-center gap-2">
            <div className="text-xs text-secondary">To</div>
            <div className="flex gap-2 items-center justify-center">
              <div className="text-xs text-foreground font-semibold">{shortenAddress(address)}</div>
              <button
                onClick={handleCopy}
                className="border border-primary rounded-lg px-3 py-1 text-xs flex items-center gap-1 bg-white hover:bg-background-100 transition text-xs text-primary font-semibold cursor-pointer"
                disabled={copied}
              >
                <CopyIcon className="size-4 text-foreground" /> {copied ? "Success Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-2 px-[20px]">
        <div className="text-[#344054] font-semibold">⚠️ This action is irreversible.</div>
      </div>

      {/* Info */}
      <div className="text-[#344054] text-sm mb-6 px-[20px]">
        By fractionalizing property, you{"'"}re sending your ERC-721 property ownership token to multi-sig wallet.
      </div>

      {/* Acknowledgment Checkbox */}
      <div className="px-[20px] mb-6">
        <label className="flex cursor-pointer items-center gap-3 select-none">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded border-2 ${acknowledged ? "border-primary bg-primary" : "border-border bg-white"}`}
          >
            {acknowledged && <CheckIcon className="size-4 text-white" />}
          </span>
          <span className="text-foreground text-sm text-[#344054] font-semibold leading-[135%]">
            I understand this action is permanent and cannot be undone.
          </span>
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={() => setAcknowledged(!acknowledged)}
            className="hidden"
          />
        </label>
      </div>

      <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />

      {/* Buttons */}
      <div className="flex justify-between w-full gap-3 pb-6 px-[20px]">
        <button
          onClick={handlePrevious}
          className="bg-white border border-border text-foreground py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-background-100 transition cursor-pointer"
        >
          Previous
        </button>
        <button
          onClick={handleListAsFractional}
          disabled={isLoading || !acknowledged}
          className="flex items-center justify-center gap-2 bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />
              Proceeding...
            </>
          ) : (
            <>
              <PieChartIcon className="size-4" /> List as fractional
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getTitle()}>
      {viewState === "selection" && renderSelectionView()}
      {viewState === "single" && renderSingleOwnershipView()}
      {viewState === "fractional" && renderFractionalOwnershipView()}
    </Modal>
  );
};

export default ModalOwnershipModel; 