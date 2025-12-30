import React, { useMemo, useState } from "react";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import { FaRegCopy } from "react-icons/fa";
import { VscPieChart } from "react-icons/vsc";
import { FractionalizeType } from "@/app/_types/property";
import { shortenAddress } from "@/app/_libs/utils";
import { formatNumber } from "@/app/_helpers";
interface ModalFractionalizePropertyProps {
  isOpen: boolean;
  onClose: () => void;
  onFractionalize: (type: FractionalizeType) => void;
  price: number;
  address: string;
  propertyName: string;
  isLoading: boolean;
}

const tokenOptions = [1000, 100, 10, 1];

const ModalFractionalizeProperty: React.FC<ModalFractionalizePropertyProps> = ({
  isOpen,
  onClose,
  onFractionalize,
  price,
  address,
  propertyName,
  isLoading,
}) => {
  const [selected, setSelected] = useState(1000);
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const newPrice = useMemo(() => {
    return price / selected;
  }, [price, selected]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Put property on sale">
      <div className="flex flex-col pt-6 pb-0 w-full px-0">
        {/* Fractionalize Option */}
        <div className="px-[20px] mb-6">
          <div className="text-base font-semibold mb-3">Fractionalize</div>
          <div className="flex gap-3">
            {tokenOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelected(opt)}
                className={`cursor-pointer flex-1 py-2 rounded-xl text-base border transition-all ${selected === opt ? 'bg-white border-2 border-foreground shadow font-semibold' : 'bg-white border border-border'}`}
              >
                {opt} Token
              </button>
            ))}
          </div>
        </div>
        {/* Ownership Token Price Card */}
        <div className="bg-background-200 rounded-lg px-4 py-3 mx-[20px] mb-6">
          <div className="text-secondary mb-1">Ownership Token Price</div>
          <div className="flex items-center gap-3 mb-2">
            <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="USDC" width={28} height={28} className="w-7 h-7" />
            <div className="text-foreground text-lg font-bold">{formatNumber(newPrice)} USDC</div>
          </div>
          <div className="flex flex-col mt-4 gap-3">
            <div className="flex justify-between w-full">
              <div className="text-xs text-secondary">You{"'"}re sending</div>
              <div className="text-xs text-foreground font-semibold">{propertyName}</div>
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
                  <FaRegCopy className="text-foreground" size={14} /> {copied ? 'Success Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="text-[#344054] text-sm mb-6 px-[20px]">
          By fractionalizing property, you&apos;re sending your ERC-721 property ownership token to multi-sig wallet.
        </div>
        <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />
        {/* Button */}
        <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
          <button
            onClick={() => {
              if (isLoading) return;
              onFractionalize(selected)
            }}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-primary disabled:opacity-60 text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
                Proceeding...
              </>
            ) : (
              <>
                <VscPieChart size={18} /> Put on sale
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalFractionalizeProperty; 