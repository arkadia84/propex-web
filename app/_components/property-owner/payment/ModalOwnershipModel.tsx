import React, { useMemo, useState, useEffect } from "react";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import { FaRegCopy } from "react-icons/fa";
import { VscPieChart } from "react-icons/vsc";
import { shortenAddress } from "@/app/_libs/utils";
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

const tokenOptions = [10000, 1000, 100, 10];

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
        <div className="mb-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="ownership"
              checked={ownershipType === "single"}
              onChange={() => setOwnershipType("single")}
              className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
            />
            <div className="flex-1">
              <div className="text-base font-semibold mb-1">Single ownership</div>
              <div className="text-sm text-secondary">100% owned by one buyer</div>
              <div className="text-sm text-secondary">No fractional ownership</div>
            </div>
          </label>
        </div>

        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 border-t border-border"></div>
          <span className="text-sm text-secondary">OR</span>
          <div className="flex-1 border-t border-border"></div>
        </div>

        {/* Fractional Ownership Option */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="radio"
              name="ownership"
              checked={ownershipType === "fractional"}
              onChange={() => setOwnershipType("fractional")}
              className="mt-1 w-4 h-4 text-primary border-border focus:ring-primary cursor-pointer"
            />
            <div className="flex-1">
              <div className="text-base font-semibold mb-1">Fractional ownership</div>
              <div className="text-sm text-secondary">Property NFT locked in multi-sig</div>
              <div className="text-sm text-secondary">Ownership split into tokens</div>
              <div className="text-sm text-[#F79009] font-semibold mt-1">This action is irreversible</div>
            </div>
          </label>
        </div>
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
                <FaRegCopy className="text-foreground" size={14} /> {copied ? "Success Copied" : "Copy"}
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
      <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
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
                <FaRegCopy className="text-foreground" size={14} /> {copied ? "Success Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-2 px-[20px] mb-4">
        <svg
          className="w-5 h-5 text-[#F79009] flex-shrink-0 mt-0.5"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        <div className="text-sm text-[#F79009] font-semibold">This action is irreversible.</div>
      </div>

      {/* Info */}
      <div className="text-[#344054] text-sm mb-4 px-[20px]">
        By fractionalizing property, you{"'"}re sending your ERC-721 property ownership token to multi-sig wallet.
      </div>

      {/* Acknowledgment Checkbox */}
      <div className="px-[20px] mb-6">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-1 w-4 h-4 text-primary border-border rounded focus:ring-primary cursor-pointer"
          />
          <div className="text-sm text-foreground">
            I understand this action is permanent and cannot be undone.
          </div>
        </label>
      </div>

      <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />

      {/* Buttons */}
      <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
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
              <VscPieChart size={18} /> List as fractional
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