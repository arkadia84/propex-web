"use client";
import { useState } from "react";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import { motion } from "framer-motion";

interface ModalConfirmProposalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  image: string;
  title: string;
  submitter: string;
  votingPeriod: string;
  threshold: string;
}

const ModalConfirmProposal: React.FC<ModalConfirmProposalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  image,
  title,
  submitter,
  votingPeriod,
  threshold,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      await onSubmit();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Proposal Submission">
      <div className="flex w-full flex-col px-0 pt-6 pb-0">
        {/* Proposal Card */}
        <div className="mx-[20px] mb-6 flex items-center gap-4 rounded-xl border border-[#E5E5E5] bg-white px-4 py-4 max-md:flex-col max-md:items-start">
          <div className="h-16 min-h-[110px] w-16 min-w-[125px] overflow-hidden rounded-lg max-md:h-auto max-md:w-full">
            <Image
              src={image}
              alt="Proposal"
              width={125}
              height={110}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="text-base leading-tight font-bold text-foreground">{title}</div>
            <div className="mb-2 text-xs text-secondary">Submitted by {submitter}</div>
            <div className="flex max-w-[186px] rounded-lg bg-background-200">
              <div className="flex flex-col items-start px-3 py-2">
                <span className="text-[10px] text-secondary">Voting Period</span>
                <span className="text-xs font-semibold text-foreground">{votingPeriod}</span>
              </div>
              <div className="flex flex-col items-start border-l border-border px-3 py-2">
                <span className="text-[10px] text-secondary">Threshold</span>
                <span className="text-xs font-semibold text-foreground">{threshold}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="mb-6 px-[20px] text-sm text-[#344054]">
          By confirming, your proposal will be submitted and can be viewed by all property owners.
        </div>
        <hr className="mt-2 mb-6 border-t border-[#E5E5E5]" />
        {/* Button */}
        <div className="flex w-full justify-end gap-3 px-[20px] pb-4">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer rounded-xl border border-primary bg-white px-4 py-[11px] text-sm font-semibold text-primary transition hover:bg-background-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={isLoading}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-[11px] text-sm font-semibold text-white transition hover:bg-primary-hover hover:bg-[#003740] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Submitting...
              </>
            ) : (
              "Submit Proposal"
            )}
          </motion.button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalConfirmProposal;
