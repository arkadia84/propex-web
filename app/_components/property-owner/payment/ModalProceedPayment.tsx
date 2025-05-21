import Image from "next/image";
import React from "react";
import Modal from "@/app/_components/Modal";
import { FaCheck } from 'react-icons/fa';

interface ModalProceedPaymentProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  onProceed: () => void;
}

const ModalProceedPayment: React.FC<ModalProceedPaymentProps> = ({ isOpen, onClose, amount, onProceed }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Proceed Payment">
      <div className="flex flex-col pt-6 pb-0 w-full px-0">
        {/* Illustration */}
        <div className="mb-6 w-full h-[168px] relative">
          <Image
            src="/images/proceed-payment.png"
            alt="Payment Card"
            fill
            className="object-cover pointer-events-none"
            priority
          />
        </div>
        {/* Payment Amount Box */}
        <div className="w-full mb-4 px-[20px]">
          <div className="bg-[#F7F9FB] rounded-lg p-4 flex items-center gap-4">
            <div className="flex-1">
              <div className="text-xs text-[#222]">Payment Amount</div>
            </div>
            <div className="flex items-center gap-1">
              <Image
                src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                alt="USDC"
                width={16}
                height={16}
                className="w-4 h-4"
              />
              <div className="font-semibold text-xs text-[#222]">{amount.toLocaleString()} USDC</div>
            </div>
          </div>
        </div>
        {/* Info Text */}
        <div className="text-[#344054] text-sm mb-8 px-[20px]">
          If you proceed, you will be redirected to payment process
        </div>
        <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />
        {/* Buttons */}
        <div className="flex justify-end w-full gap-3 pb-6 px-[20px]">
          <button
            onClick={onClose}
            className="border-2 border-[#00272C] text-[#00272C] py-[11px] px-4 rounded-xl font-semibold text-sm bg-white hover:bg-[#F7F9FB] transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onProceed}
            className="flex items-center justify-center gap-2 bg-[#00272C] text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer"
          >
            <FaCheck className="text-white" size={14} /> Proceed Payment
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalProceedPayment;
