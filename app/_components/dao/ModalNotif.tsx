import Image from "next/image";
import React from "react";
import { IModalNotif } from "@/app/_types/modalNotif";
import Modal from "@/app/_components/Modal";
import { useRouter } from "next/navigation";
import IconChecked from "@/app/_assets/svg/IconChecked";
import IconCross from "@/app/_assets/svg/IconCross";
import IconAbstain from "@/app/_assets/svg/IconAbstain";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";

interface ModalNotifProps {
  isOpen: boolean;
  onClose: (visible: boolean) => void;
  data: IModalNotif;
  proposal?: {
    image: string;
    title: string;
    submitter: string;
    votingPeriod?: string;
    threshold: string;
    ownedToken?: string;
  };
  propertyId: number;
  yourVote?: string;
  voteOption: "support" | "reject" | "abstain" | "";
  selectedLabel: string;
}

const getVoteIcon = (voteLabel: string) => {
  if (voteLabel === 'support') return <IconChecked />;
  if (voteLabel === 'reject') return <IconCross />;
  return <IconAbstain />;
};

const ModalNotif: React.FC<ModalNotifProps> = ({ isOpen, onClose, data, proposal, propertyId, voteOption, selectedLabel }) => {
  const router = useRouter();
  return (
    <Modal isOpen={isOpen} onClose={() => onClose(false)} title="">
      <div className="flex flex-col px-5 pt-5 pb-0">
        {/* Green Image/Illustration */}
        <div className="mb-5 w-full overflow-hidden rounded-2xl">
          {data.type === "success" ? (
            <Image
              src="/images/success-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="h-[229px] w-full object-cover"
              priority
            />
          ) : (
            <Image
              src="/images/failed-modal.png"
              alt="Account Created"
              width={600}
              height={229}
              className="h-[229px] w-full object-cover"
              priority
            />
          )}
        </div>

        {/* Title */}
        <h2 className="mb-2 text-xl font-semibold text-[#344054]">{data.title}</h2>
        <p className="mb-4 text-sm text-[#36485C]">{data.description}</p>

        {/* Proposal Card (jika success dan ada proposal) */}
        {data.type === "success" && proposal && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4 bg-white border border-[#E5E5E5] rounded-xl px-4 py-4">
              <div className="w-16 h-16 min-w-[64px] min-h-[64px] rounded-lg overflow-hidden">
                <Image src={proposal.image} alt="Proposal" width={64} height={64} className="object-cover w-full h-full" />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <div className="font-bold text-base text-[#222] leading-tight">{proposal.title}</div>
                <div className="text-xs text-[#6D6D6D] mb-2">Submitted by {proposal.submitter}</div>
                <div className="flex gap-2">
                  {proposal.votingPeriod && (
                    <div className="bg-[#F7F9FB] rounded-lg px-3 py-2 flex flex-col items-start">
                      <span className="text-[10px] text-[#6D6D6D]">Voting Period</span>
                      <span className="text-xs font-semibold text-[#222]">{formatNumber(parseFormattedNumber(String(proposal.votingPeriod || 0)))}</span>
                    </div>
                  )}
                  <div className="bg-[#F7F9FB] rounded-lg px-3 py-2 flex flex-col items-start">
                    <span className="text-[10px] text-[#6D6D6D]">Threshold</span>
                    <span className="text-xs font-semibold text-[#222]">{formatNumber(parseFormattedNumber(String(proposal.threshold || 0)))}</span>
                  </div>
                  {proposal.ownedToken && (
                    <div className="bg-[#F7F9FB] rounded-lg px-3 py-2 flex flex-col items-start">
                      <span className="text-[10px] text-[#6D6D6D]">You Own</span>
                      <span className="text-xs font-semibold text-[#222]">{formatNumber(parseFormattedNumber(String(proposal.ownedToken || 0)))}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* Your Vote Section */}
            {voteOption && (
              <div className="mt-2">
                <div className="text-sm font-medium mb-1">Your Vote</div>
                <div className="flex items-center gap-2 bg-[#F7F9FB] border border-[#F7F9FB] rounded-lg px-3 py-2">
                  <span className="w-4 h-4">{getVoteIcon(voteOption)}</span>
                  <span className="text-sm">{selectedLabel}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex w-full flex-col items-center justify-between border-t border-[#D9DFDF] p-4 sm:flex-row">
          <div className="flex w-full justify-end gap-4">
            <button
              onClick={() => {
                if (data.type === "success") {
                  router.push(`/dao/${propertyId}`)
                } else {
                  window.location.href = "mailto:hello@propex.app";
                }
              }}
              className={`cursor-pointer rounded-lg bg-[#00272C] px-4 py-2 font-semibold text-white hover:bg-[#001a1e] flex items-center gap-2`}
            >
              {data.type === "success" ? "View Proposal Page" : "Contact Us"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalNotif;
