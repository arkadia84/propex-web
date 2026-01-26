import { AbstainIcon, CheckedIcon, CheckIcon, CrossIcon } from "@/app/_components/Icons";
import Modal from "@/app/_components/ui/Modal";
import Image from "next/image";
import { useState } from "react";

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
  selectedLabel = "yes",
  voteOption,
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
    if (voteOption === "support") return <CheckedIcon />;
    if (voteOption === "reject") return <CrossIcon />;
    return <AbstainIcon />;
  };

  const getVoteLabel = () => {
    return selectedLabel;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cast Your Vote">
      <div className="flex w-full flex-col px-0 pt-6 pb-0">
        {/* Proposal Card */}
        <div className="mx-[20px] mb-6 flex items-center gap-4 rounded-xl border border-[#E5E5E5] bg-white p-2 max-md:flex-col max-md:items-start">
          <div className="h-[113px] w-[125px] overflow-hidden rounded-lg max-md:h-[130px] max-md:w-full">
            <Image
              src={image}
              alt="Proposal"
              width={125}
              height={110}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1 max-md:w-full">
            <div className="text-foreground text-base leading-tight font-bold">{title}</div>
            <div className="text-secondary mb-2 text-xs">Submitted by {submitter}</div>
            <div className="bg-background-200 flex max-w-[186px] rounded-lg">
              <div className="flex flex-col items-start px-3 py-2">
                <span className="text-secondary text-xs">Threshold</span>
                <span className="text-foreground text-sm font-semibold">{threshold}</span>
              </div>
              <div className="border-border flex flex-col items-start border-l px-3 py-2">
                <span className="text-secondary text-xs">You Own</span>
                <span className="text-foreground text-sm font-semibold">{ownedToken}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Info */}
        <div className="mb-6 px-[20px] text-sm text-[#344054]">
          <p className="mb-3 text-sm text-[#344054]">Your Vote</p>

          <div className="border-background-200 bg-background-200 flex items-center gap-2 rounded-lg border px-3 py-2">
            <div className="h-4 w-4">{getVoteIcon()}</div>
            <span className="text-sm">{getVoteLabel()}</span>
          </div>
        </div>
        <hr className="mt-2 mb-4 border-t border-[#E5E5E5]" />
        {/* Button */}
        <div className="flex w-full justify-end gap-3 px-[20px] pb-4">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="border-primary text-primary hover:bg-background-200 cursor-pointer rounded-xl border-2 bg-white px-4 py-[11px] text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary flex cursor-pointer items-center justify-center gap-[10px] rounded-xl px-4 py-[9.5px] text-sm font-semibold text-white transition hover:bg-[#00363d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!isLoading ? <CheckIcon className="size-4" /> : null}
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                Submitting...
              </>
            ) : (
              "Submit Vote"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalConfirmationVote;
