import Modal from "@/app/_components/ui/Modal";
import { formatNumber } from "@/app/_helpers";
import { shortenAddress } from "@/app/_libs/utils";
import { FractionalizeType } from "@/app/_types/property";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import { CopyIcon, PieChartIcon } from "../../Icons";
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
      <div className="flex w-full flex-col px-0 pt-6 pb-0">
        {/* Fractionalize Option */}
        <div className="mb-6 px-[20px]">
          <div className="mb-3 text-base font-semibold">Fractionalize</div>
          <div className="flex gap-3">
            {tokenOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelected(opt)}
                className={`flex-1 cursor-pointer rounded-xl border py-2 text-base transition-all ${selected === opt ? "border-foreground border-2 bg-white font-semibold shadow" : "border-border border bg-white"}`}
              >
                {opt} Token
              </button>
            ))}
          </div>
        </div>
        {/* Ownership Token Price Card */}
        <div className="bg-background-200 mx-[20px] mb-6 rounded-lg px-4 py-3">
          <div className="text-secondary mb-1">Ownership Token Price</div>
          <div className="mb-2 flex items-center gap-3">
            <Image
              src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
              alt="USDC"
              width={28}
              height={28}
              className="h-7 w-7"
            />
            <div className="text-foreground text-lg font-bold">{formatNumber(newPrice)} USDC</div>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex w-full justify-between">
              <div className="text-secondary text-xs">You{"'"}re sending</div>
              <div className="text-foreground text-xs font-semibold">{propertyName}</div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="text-secondary text-xs">To</div>
              <div className="flex items-center justify-center gap-2">
                <div className="text-foreground text-xs font-semibold">
                  {shortenAddress(address)}
                </div>
                <button
                  onClick={handleCopy}
                  className="border-primary hover:bg-background-100 text-primary flex cursor-pointer items-center gap-1 rounded-lg border bg-white px-3 py-1 text-xs font-semibold transition"
                  disabled={copied}
                >
                  <CopyIcon className="text-foreground size-4" />{" "}
                  {copied ? "Success Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="mb-6 px-[20px] text-sm text-[#344054]">
          By fractionalizing property, you&apos;re sending your ERC-721 property ownership token to
          multi-sig wallet.
        </div>
        <hr className="mt-2 mb-6 border-t border-[#E5E5E5]" />
        {/* Button */}
        <div className="flex w-full justify-end gap-3 px-[20px] pb-6">
          <button
            onClick={() => {
              if (isLoading) return;
              onFractionalize(selected);
            }}
            disabled={isLoading}
            className="bg-primary flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-[11px] text-sm font-semibold text-white transition hover:bg-[#00363d] disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
                Proceeding...
              </>
            ) : (
              <>
                <PieChartIcon /> Put on sale
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalFractionalizeProperty;
