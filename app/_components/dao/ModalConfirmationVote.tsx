import { useState } from "react";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import IconChecked from "@/app/_assets/svg/IconChecked";
import IconCross from "@/app/_assets/svg/IconCross";
import IconAbstain from "@/app/_assets/svg/IconAbstain";
import { FaCheck } from "react-icons/fa6";

interface ModalConfirmationVoteProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  image: string;
  title: string;
  submitter: string;
  ownedToken: string;
  threshold: string;
  selectedLabel?: string;
  voteOption: "support" | "reject" | "abstain";
}

const ModalConfirmationVote: React.FC<ModalConfirmationVoteProps> = ({
  isOpen,
  onClose,
  onSubmit,
  image,
  title,
  submitter,
  ownedToken,
  threshold,
  selectedLabel = 'yes',
  voteOption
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

  const getVoteIcon = () => {
    if (voteOption === 'support') return <IconChecked />;
    if (voteOption === 'reject') return <IconCross />;
    return <IconAbstain />;
  };

  const getVoteLabel = () => {
    return selectedLabel
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cast Your Vote">
      <div className="flex flex-col pt-6 pb-0 w-full px-0">
        {/* Proposal Card */}
        <div className="flex max-md:flex-col max-md:items-start items-center gap-4 bg-white border border-[#E5E5E5] rounded-xl p-2 mx-[20px] mb-6">
          <div className="w-[125px] h-[113px] max-md:w-full max-md:h-[130px] rounded-lg overflow-hidden">
            <Image src={image} alt="Proposal" width={125} height={110} className="object-cover w-full h-full" />
          </div>
          <div className="flex-1 flex flex-col gap-1 max-md:w-full">
            <div className="font-bold text-base text-foreground leading-tight">{title}</div>
            <div className="text-xs text-secondary mb-2">Submitted by {submitter}</div>
            <div className="flex bg-background-200 rounded-lg max-w-[186px]">
              <div className="px-3 py-2 flex flex-col items-start">
                <span className="text-xs text-secondary">Threshold</span>
                <span className="text-sm font-semibold text-foreground">{threshold}</span>
              </div>
              <div className="px-3 py-2 flex flex-col items-start border-l border-border">
                <span className="text-xs text-secondary">You Own</span>
                <span className="text-sm font-semibold text-foreground">{ownedToken}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="text-[#344054] text-sm mb-6 px-[20px]">
          <p className="text-sm text-[#344054] mb-3">
            Your Vote
          </p>

          <div
            className="py-2 px-3 rounded-lg border border-background-200 flex items-center gap-2 bg-background-200"
          >
            <div className='w-4 h-4'>
              {getVoteIcon()}
            </div>
            <span className="text-sm">{getVoteLabel()}</span>
          </div>
        </div>
        <hr className="border-t border-[#E5E5E5] mb-4 mt-2" />
        {/* Button */}
        <div className="flex justify-end w-full gap-3 pb-4 px-[20px]">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="border-2 border-primary text-primary py-[11px] px-4 rounded-xl font-semibold text-sm bg-white hover:bg-background-200 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="flex items-center justify-center gap-[10px] bg-primary text-white py-[9.5px] px-4 rounded-xl font-semibold text-sm hover:bg-primary-hover transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {!isLoading ? <FaCheck size={16} /> : null}
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </>
            ) : (
              'Submit Vote'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalConfirmationVote; 
