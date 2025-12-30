import { useRouter } from 'next/navigation';
import React from 'react';
import { formatDate } from '@/app/_helpers';
import IconCross from '@/app/_assets/svg/IconCross';
import IconChecked from '@/app/_assets/svg/IconChecked';

interface Proposal {
  id: number;
  author: string;
  title: string;
  status: string;
  endDate: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  supportLabel: string;
  rejectLabel: string;
  abstainLabel: string;
  user: {
    name: string;
    username: string;
  }
}

const ProposalCard = ({ proposal }: { proposal: Proposal }) => {
  const router = useRouter()
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'text-foreground'; // Warna kuning untuk Ongoing
      case 'Approved':
        return 'text-[#22C55E]'; // Warna hijau untuk Approved
      case 'Rejected':
        return 'text-[#EF4444]'; // Warna merah untuk Rejected
      default:
        return 'text-gray-500';
    }
  };

  const totalVotes = proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain;
  const forPercentage = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0;
  const againstPercentage = totalVotes > 0 ? (proposal.votesAgainst / totalVotes) * 100 : 0;
  const abstainPercentage = totalVotes > 0 ? (proposal.votesAbstain / totalVotes) * 100 : 0;

  return (
    <div
      onClick={() => router.push(`/proposal/${proposal.id}`)}
      className="bg-white px-4 py-3 shadow-md rounded-xl mb-4 border border-border cursor-pointer"
    >
      {/* Header */}
      <div className="w-full flex justify-between items-center max-md:flex-col max-md:items-start">
        <div className='flex flex-row gap-2 max-md:mb-4 max-md:w-full max-md:justify-between'>
          <div>
            <p className="text-xs text-secondary mb-1">Proposal by {proposal.user.name}</p>
            {/* Title */}
            <h3 className="font-openSans font-semibold text-sm text-foreground">{proposal.title}</h3>
          </div>
          {/* End Date */}
          <div className='text-right max-md:text-left md:hidden'>
            <p className="text-xs text-secondary text-right">
              {proposal.status === 'Rejected' ? 'Ended' : 'Ending'} {formatDate(proposal.endDate)}
            </p>
            <span className={`text-sm font-openSans font-semibold text-right ${getStatusColor(proposal.status)}`}>
              {proposal.status}
            </span>
          </div>
        </div>

        <div className='flex items-center gap-12 max-md:flex-col max-md:gap-4 max-md:items-start max-md:w-full'>
          {/* End Date */}
          <div className='text-right max-md:text-left max-md:hidden'>
            <p className="text-xs text-secondary text-right">
              {proposal.status === 'Rejected' ? 'Ended' : 'Ending'} {formatDate(proposal.endDate)}
            </p>
            <span className={`text-sm font-openSans font-semibold text-right ${getStatusColor(proposal.status)}`}>
              {proposal.status}
            </span>
          </div>

          <div className='max-md:w-full'>
            <div className="flex justify-between items-center">
              {/* Vote Bar */}
              <div className={`flex items-center justify-between w-[260px] max-md:w-full`}>
                {/* Votes For */}
                <span className="text-xs text-foreground font-openSans font-semibold flex gap-1">
                  <div className='w-4 h-4'>
                    <IconChecked />
                  </div>
                  {proposal.votesFor} For
                </span>

                {/* Separator */}
                <span className="text-xs text-foreground">—</span>

                {/* Votes Against */}
                <span className="text-xs text-foreground font-openSans font-semibold flex gap-1">
                  <div className='w-4 h-4'>
                    <IconCross />
                  </div>
                  {proposal.votesAgainst} Against
                </span>

                {/* Separator */}
                {proposal.abstainLabel && (
                  <span className="text-xs text-foreground">—</span>
                )}

                {/* Votes Abstain */}
                {proposal.abstainLabel && (
                  <span className="text-xs font-openSans font-semibold flex gap-1 text-[#737373]">
                    <div className='w-4 h-4 rounded-full bg-[#737373]' />
                    {proposal.votesAbstain} Abstain
                  </span>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 flex items-center gap-2">
              <div className="w-full bg-gray-200 h-[6px] rounded-full flex overflow-hidden">
                {/* Votes For */}
                <div
                  className="bg-[#22C55E]"
                  style={{
                    width: `${forPercentage}%`,
                  }}
                ></div>
                {/* Votes Against */}
                <div
                  className="bg-[#EF4444]"
                  style={{
                    width: `${againstPercentage}%`,
                  }}
                ></div>
                {/* Votes Abstain */}
                {proposal.abstainLabel && (
                <div
                  className="bg-[#737373]"
                  style={{
                    width: `${abstainPercentage}%`,
                  }}
                  ></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalCard;
