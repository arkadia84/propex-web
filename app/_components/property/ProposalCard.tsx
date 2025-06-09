import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';
import { formatDate } from '@/app/_helpers';

interface Proposal {
  id: number;
  author: string;
  title: string;
  status: string;
  endDate: string;
  votesFor: number;
  votesAgainst: number;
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
        return 'text-[#222222]'; // Warna kuning untuk Ongoing
      case 'Approved':
        return 'text-[#22C55E]'; // Warna hijau untuk Approved
      case 'Rejected':
        return 'text-[#EF4444]'; // Warna merah untuk Rejected
      default:
        return 'text-gray-500';
    }
  };

  const totalVotes = proposal.votesFor + proposal.votesAgainst;
  const forPercentage = (proposal.votesFor / totalVotes) * 100;
  const againstPercentage = (proposal.votesAgainst / totalVotes) * 100;

  return (
    <div
      onClick={() => router.push("/proposal/1")}
      className="bg-white px-4 py-3 shadow-md rounded-xl mb-4 border border-[#D9DFDF] cursor-pointer"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs text-[#6D6D6D] mb-1">Proposal by {proposal.user.name}</p>
          {/* Title */}
          <h3 className="font-openSans font-semibold text-sm text-[#222222]">{proposal.title}</h3>
        </div>

        <div className='flex items-center gap-12'>
          {/* End Date */}
          <div className='text-right'>
            <p className="text-xs text-[#6D6D6D] text-right">
              {proposal.status === 'Rejected' ? 'Ended' : 'Ending'} {formatDate(proposal.endDate)}
            </p>
            <span className={`text-sm font-openSans font-semibold text-right ${getStatusColor(proposal.status)}`}>
              {proposal.status}
            </span>
          </div>

          <div>
            <div className="flex justify-between items-center">
              {/* Vote Bar */}
              <div className="flex items-center gap-[10px] w-[184px]">
                {/* Votes For */}
                <span className="text-xs text-[#222222] font-openSans font-semibold flex gap-1">
                  <Image
                    src="/images/mingcute_coin.png"
                    width={16}
                    height={16}
                    alt='not found'
                    className='w-4 h-4'
                  />
                  {proposal.votesFor} For
                </span>

                {/* Separator */}
                <span className="text-xs text-[#222222]">—</span>

                {/* Votes Against */}
                <span className="text-xs text-[#222222] font-openSans font-semibold flex gap-1">
                  <Image
                    src="/images/mingcute_coin.png"
                    width={16}
                    height={16}
                    alt='not found'
                    className='w-4 h-4'
                  />
                  {proposal.votesAgainst} Against
                </span>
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalCard;
