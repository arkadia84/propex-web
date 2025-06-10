import { useState } from "react";
import Modal from "@/app/_components/Modal";
import Image from "next/image";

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
      <div className="flex flex-col pt-6 pb-0 w-full px-0">
        {/* Proposal Card */}
        <div className="flex max-md:flex-col max-md:items-start items-center gap-4 bg-white border border-[#E5E5E5] rounded-xl px-4 py-4 mx-[20px] mb-6">
          <div className="max-md:w-full max-md:h-auto w-16 h-16 min-w-[125px] min-h-[110px] rounded-lg overflow-hidden">
            <Image src={image} alt="Proposal" width={125} height={110} className="object-cover w-full h-full" />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <div className="font-bold text-base text-[#222] leading-tight">{title}</div>
            <div className="text-xs text-[#6D6D6D] mb-2">Submitted by {submitter}</div>
            <div className="flex bg-[#F7F9FB] rounded-lg max-w-[186px]">
              <div className="px-3 py-2 flex flex-col items-start">
                <span className="text-[10px] text-[#6D6D6D]">Voting Period</span>
                <span className="text-xs font-semibold text-[#222]">{votingPeriod}</span>
              </div>
              <div className="px-3 py-2 flex flex-col items-start border-l border-[#D9DFDF]">
                <span className="text-[10px] text-[#6D6D6D]">Threshold</span>
                <span className="text-xs font-semibold text-[#222]">{threshold}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="text-[#344054] text-sm mb-6 px-[20px]">
          By confirming, your proposal will be submitted and can be viewed by all property owners.
        </div>
        <hr className="border-t border-[#E5E5E5] mb-6 mt-2" />
        {/* Button */}
        <div className="flex justify-end w-full gap-3 pb-4 px-[20px]">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="border-2 border-[#00272C] text-[#00272C] py-[11px] px-4 rounded-xl font-semibold text-sm bg-white hover:bg-[#F7F9FB] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 bg-[#00272C] text-white py-[11px] px-4 rounded-xl font-semibold text-sm hover:bg-[#00363d] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </>
            ) : (
              'Submit Proposal'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalConfirmProposal; 