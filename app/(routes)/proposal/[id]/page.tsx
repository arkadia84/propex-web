"use client"
import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { FaArrowLeft } from 'react-icons/fa';
import { FiUsers } from 'react-icons/fi';
import IconAbstain from '@/app/_assets/svg/IconAbstain';
import IconChecked from '@/app/_assets/svg/IconChecked';
import IconCross from '@/app/_assets/svg/IconCross';
import { useRouter, useParams } from 'next/navigation';
import { getDetailProposal, createProposalVote } from '@/app/_services/proposal';
import { getDetailProperty } from '@/app/_services/property';
import { IProposalDetail } from '@/app/_types/proposal';
import { DataProperty } from '@/app/_types/property';

const PropertyProposal = () => {
  const router = useRouter();
  const params = useParams();
  const [voteOption, setVoteOption] = useState<string | null>(null);
  const [proposal, setProposal] = useState<IProposalDetail | null>(null);
  const [property, setProperty] = useState<DataProperty | null>(null);
  const [loadingProposal, setLoadingProposal] = useState(true);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [submittingVote, setSubmittingVote] = useState(false);

  useEffect(() => {
    const fetchProposalAndProperty = async () => {
      setLoadingProposal(true);
      try {
        const res = await getDetailProposal(params.id as string);
        setProposal(res.data);
        setLoadingProposal(false);
        if (res.data.propertyId) {
          setLoadingProperty(true);
          try {
            const propRes = await getDetailProperty(String(res.data.propertyId));
            setProperty(propRes.data);
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (err) {
            setProperty(null);
          } finally {
            setLoadingProperty(false);
          }
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        setProposal(null);
        setLoadingProposal(false);
        setLoadingProperty(false);
      }
    };
    if (params.id) fetchProposalAndProperty();
  }, [params.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'text-[#222222]';
      case 'Approved':
        return 'text-[#22C55E]';
      case 'Rejected':
        return 'text-[#EF4444]';
      default:
        return 'text-gray-500';
    }
  };

  // Determine proposal status
  let status = 'Ongoing';
  if (proposal) {
    const now = new Date();
    const endedAt = new Date(proposal.endedAt);
    const votesFor = proposal.choices.find(c => c.label.toLowerCase() === 'yes')?._count.votes ?? 0;
    const votesAgainst = proposal.choices.find(c => c.label.toLowerCase() === 'no')?._count.votes ?? 0;
    if (endedAt <= now) {
      if (votesFor > votesAgainst) status = 'Approved';
      else status = 'Rejected';
    }
  }

  // Calculate progress bar widths using useMemo
  const { yesVotes, noVotes } = useMemo(() => {
    const yes = proposal?.choices.find(c => c.label.toLowerCase() === 'yes')?._count.votes ?? 0;
    const no = proposal?.choices.find(c => c.label.toLowerCase() === 'no')?._count.votes ?? 0;
    return { yesVotes: yes, noVotes: no };
  }, [proposal]);

  const { yesWidth, noWidth } = useMemo(() => {
    const total = yesVotes + noVotes;
    return {
      yesWidth: total > 0 ? (yesVotes / total) * 100 : 0,
      noWidth: total > 0 ? (noVotes / total) * 100 : 0,
    };
  }, [yesVotes, noVotes]);

  const handleVote = async () => {
    if (!voteOption || !proposal) return;
    setSubmittingVote(true);
    try {
      const choice = proposal.choices.find(c => c.label.toLowerCase() === voteOption);
      if (!choice) throw new Error('Invalid choice');
      await createProposalVote({
        proposalId: proposal.id,
        choiceId: choice.id,
      });
      alert('Vote submitted successfully!');
      // Optionally, refetch proposal to update vote counts
      const res = await getDetailProposal(params.id as string);
      setProposal(res.data);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      alert('Failed to submit vote.');
    } finally {
      setSubmittingVote(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF33]">
      <div className="max-w-[1120px] mx-auto p-6">
        {/* Header dengan Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-black mb-6 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        <div className='grid grid-cols-1 md:grid-cols-[406px_1fr] lg:grid-cols-[1fr_320px] gap-4 mx-auto'>
          <div>
            {/* Property Card */}
            <div className="rounded-xl border border-[#D9DFDF] p-2 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-[164px] h-[82px] relative">
                  {loadingProperty ? (
                    <div className="w-full h-full bg-gray-200 animate-pulse rounded-lg" />
                  ) : property?.medias?.[0]?.url ? (
                    <Image
                      src={property.medias[0].url}
                      alt={property.name}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-lg"
                    />
                  ) : (
                    <Image
                      src="/images/villa-ombak-biru.png"
                      alt="Property"
                      layout="fill"
                      objectFit="cover"
                      className="rounded-lg"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="font-openSans font-semibold">{loadingProperty ? <span className="bg-gray-200 animate-pulse rounded w-32 h-6 inline-block" /> : property?.name || '-'}</h2>
                  <p className="text-xs text-[#6D6D6D]">
                    {loadingProperty ? <span className="bg-gray-200 animate-pulse rounded w-24 h-4 inline-block" /> : property ? `${property.type === 1 ? 'Villa' : property.type === 2 ? 'Apartment' : property.type === 3 ? 'Hotel' : ''} in ${property.city?.name}, ${property.country?.name} | ${property.leaseType === 1 ? 'Freehold' : 'Leasehold'}` : '-'}
                  </p>
                  <div className="flex items-center mt-4">
                    {/* TODO: Integrate real investors data if available */}
                    <div className="flex -space-x-2">
                      <Image src="/images/buyer1.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                      <Image src="/images/buyer2.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                      <Image src="/images/buyer3.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                    </div>
                    <span className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] font-openSans font-semibold">
                      <FiUsers className="mr-1" />{property?.totalInvestors ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Proposal Details */}
            <div className="rounded-xl mb-8">
              <div className="flex items-center mb-4 gap-[10px]">
                <p className="text-sm text-[#6D6D6D]">Proposal by {loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-16 h-4 inline-block" /> : proposal?.user?.username || '-'}</p>
                <div className='w-2 h-2 bg-[#D9DFDF] rounded-full'></div>
                <span className={`text-sm font-bold ${getStatusColor(status)}`}>{status}</span>
              </div>
              <h1 className="text-2xl font-openSans font-semibold mb-6">{loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-48 h-8 inline-block" /> : proposal?.title || '-'}</h1>
              {/* Proposal Timeline */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Threshold</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">{loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-12 h-4 inline-block" /> : proposal?.treshold + ' Token'}</p>
                </div>
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Starts</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">{loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-24 h-4 inline-block" /> : proposal ? new Date(proposal.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}</p>
                </div>
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Ended</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">{loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-24 h-4 inline-block" /> : proposal ? new Date(proposal.endedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}</p>
                </div>
              </div>
              {/* Proposal Content */}
              <div className="space-y-4">
                <p className="text-[#222222] text-sm">
                  {loadingProposal ? <span className="bg-gray-200 animate-pulse rounded w-full h-6 inline-block" /> : proposal?.description || '-'}
                </p>
                {/* You can add more sections here if needed, e.g. Initiations, Motivation, etc. */}
              </div>
            </div>
          </div>

          <div className='shadow-xl rounded-xl py-4 px-3 h-[373px]'>
            <div className="flex justify-between items-center py-2 px-3 bg-[#F5F5F4] rounded-lg mb-4">
              <p className="text-sm text-[#6D6D6D]">You Own</p>
              {/* TODO: Integrate real ownership data if available */}
              <p className="font-openSans font-semibold text-sm">- Token <span className="text-[#6D6D6D]">(-%)</span></p>
            </div>
            {/* Cast Vote Section */}
            <div className="mb-4">
              <h3 className="font-openSans mb-4">Cast your Vote</h3>
              <div className="space-y-3">
                {proposal?.choices.map((choice) => (
                  <button
                    key={choice.id}
                    onClick={() => setVoteOption(choice.label.toLowerCase())}
                    className={`w-full py-2 px-3 rounded-xl border gap-2 flex items-center cursor-pointer ${
                      voteOption === choice.label.toLowerCase()
                        ? 'border-[#222222] border-2'
                        : 'border-[#D9DFDF]'
                    }`}
                  >
                    <div className='w-4 h-4'>
                      {choice.label.toLowerCase() === 'yes' ? <IconChecked /> : choice.label.toLowerCase() === 'no' ? <IconCross /> : <IconAbstain />}
                    </div>
                    <span className="text-sm">{choice.label}</span>
                  </button>
                ))}
              </div>
            </div>
            {/* Vote Progress */}
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-[#222222]">{proposal?.choices.find(c => c.label.toLowerCase() === 'yes')?._count.votes ?? 0} For</span>
              <span className="text-sm text-[#222222]">{proposal?.choices.find(c => c.label.toLowerCase() === 'no')?._count.votes ?? 0} Against</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 h-[6px] rounded-full flex overflow-hidden mb-4">
              <div className="bg-[#22C55E]" style={{ width: `${yesWidth}%` }}></div>
              <div className="bg-[#EF4444]" style={{ width: `${noWidth}%` }}></div>
            </div>
            <button
              className="w-full bg-[#00272C] text-white font-openSans font-semibold py-3 rounded-lg cursor-pointer"
              onClick={handleVote}
              disabled={!voteOption || submittingVote}
            >
              {submittingVote ? 'Voting...' : 'Vote'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyProposal;
