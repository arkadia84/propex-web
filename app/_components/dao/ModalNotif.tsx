import Image from "next/image";
import React from "react";
import { IModalNotif } from "@/app/_types/modalNotif";
import Modal from "@/app/_components/ui/Modal";
import { useRouter } from "next/navigation";
import IconChecked from "@/app/_assets/svg/IconChecked";
import IconCross from "@/app/_assets/svg/IconCross";
import IconAbstain from "@/app/_assets/svg/IconAbstain";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { useHideHeaderModal } from "@/app/_helpers/hooksHideHeader";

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
  const hideHeader = useHideHeaderModal();
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (data.type === "success") {
          router.push(`/dao/${propertyId}`);
        }
        onClose(false);
      }}
      title=""
      hideHeader={hideHeader}
      classNameContent="max-md:min-h-screen"
    >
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
        <h2 className="mb-2 max-md:text-base text-[20px] font-semibold text-[#344054]">{data.title}</h2>
        <p className="mb-4 text-sm text-[#36485C]">{data.description}</p>

        {/* Proposal Card (jika success dan ada proposal) */}
        {data.type === "success" && proposal && (
          <div className="flex flex-col">
            <div className="flex items-center gap-3 bg-white border border-[#E5E5E5] rounded-xl p-2 max-md:flex-col">
              <div className="w-[125px] h-[113px] rounded-lg overflow-hidden max-md:w-full max-md:h-[130px]">
                <Image src={proposal.image} alt="Proposal" width={125} height={113} className="object-cover w-full h-full" />
              </div>
              <div className="flex-1 flex flex-col gap-1 max-md:w-full">
                <div className="font-bold text-base text-foreground leading-tight">{proposal.title}</div>
                <div className="text-xs text-secondary mb-2">Submitted by {proposal.submitter}</div>
                <div className="flex">
                  {proposal.votingPeriod && (
                    <div className={`bg-background-200 rounded-l-lg pl-3 py-2 flex items-start]`}>
                      <div className="flex flex-col items-start mr-3">
                        <span className="text-[10px] text-secondary">Voting Period</span>
                        <span className="text-xs font-semibold text-foreground">{formatNumber(parseFormattedNumber(String(proposal.votingPeriod || 0)))} Days</span>
                      </div>
                      <div className="w-[1px] h-[32px] bg-border"></div>
                    </div>
                  )}
                  <div className={`bg-background-200 ${proposal.ownedToken ? "pr-0" : "rounded-r-lg"} ${proposal.votingPeriod ? "" : "rounded-l-lg"} px-3 py-2 flex items-start`}>
                    <div className="flex flex-col items-start mr-3">
                      <span className="text-[10px] text-secondary">Threshold</span>
                      <span className="text-xs font-semibold text-foreground">{formatNumber(parseFormattedNumber(String(proposal.threshold || 0)))} Tokens</span>
                    </div>
                    {proposal.ownedToken && (
                      <div className="w-[1px] h-[32px] bg-border"></div>
                    )}
                  </div>
                  {proposal.ownedToken && (
                    <div className="bg-background-200 rounded-r-lg px-3 py-2 flex flex-col items-start">
                      <span className="text-[10px] text-secondary">You Own</span>
                      <span className="text-xs font-semibold text-foreground">{formatNumber(parseFormattedNumber(String(proposal.ownedToken || 0)))} Tokens</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* Your Vote Section */}
            {voteOption && (
              <div className="mt-4">
                <div className="text-sm mb-3">Your Vote</div>
                <div className="flex items-center gap-2 bg-background-200 border border-background-200 rounded-lg px-3 py-2 mb-5">
                  <span className="w-4 h-4">{getVoteIcon(voteOption)}</span>
                  <span className="text-sm">{selectedLabel}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex w-full flex-col items-center justify-between border-t border-border p-4 sm:flex-row">
          <div className="flex w-full justify-end gap-4">
            <button
              onClick={() => {
                if (data.type === "success") {
                  router.push(`/dao/${propertyId}`)
                } else {
                  window.location.href = "mailto:hello@propex.app";
                }
              }}
              className={`cursor-pointer rounded-xl bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-hover flex items-center gap-2`}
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
