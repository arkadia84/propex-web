import Image from "next/image";
import React from "react";
import Modal from "@/app/_components/ui/Modal";
import { FaCheck } from "react-icons/fa";

interface ModalProceedPaymentProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  onProceed: () => void;
  isLoading: boolean;
}

const ModalProceedPayment: React.FC<ModalProceedPaymentProps> = ({
  isOpen,
  onClose,
  amount,
  onProceed,
  isLoading,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Proceed Payment">
      <div className="flex w-full flex-col px-0 pt-6 pb-0">
        {/* Illustration */}
        <div className="relative mb-6 h-[168px] w-full">
          <Image
            src="/images/proceed-payment.png"
            alt="Payment Card"
            fill
            className="pointer-events-none object-cover"
            priority
          />
        </div>
        {/* Payment Amount Box */}
        <div className="mb-4 w-full px-[20px]">
          <div className="flex items-center gap-4 rounded-lg bg-background-200 p-4">
            <div className="flex-1">
              <div className="text-xs text-foreground">Amount Due</div>
            </div>
            <div className="flex items-center gap-1">
              <Image
                src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                alt="USDC"
                width={16}
                height={16}
                className="h-4 w-4"
              />
              <div className="text-xs font-semibold text-foreground">
                {amount.toLocaleString()} USDC
              </div>
            </div>
          </div>
        </div>
        {/* Info Text */}
        <div className="mb-8 px-[20px] text-sm text-[#344054]">
          If you proceed, you will be redirected to payment process
        </div>
        <hr className="mt-2 mb-6 border-t border-[#E5E5E5]" />
        {/* Buttons */}
        <div className="flex w-full justify-end gap-3 px-[20px] pb-6">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer rounded-xl border-2 border-primary bg-white px-4 py-[11px] text-sm font-semibold text-primary transition hover:bg-background-200"
          >
            Cancel
          </button>
          <button
            onClick={onProceed}
            disabled={isLoading}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-[11px] text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <div className="h-[14px] w-[14px] animate-spin rounded-full border-b-1 border-white" />{" "}
                Proceeding...
              </>
            ) : (
              <>
                <FaCheck className="text-white" size={14} /> Proceed Payment
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalProceedPayment;
