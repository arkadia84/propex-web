"use client"
import React from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import ProposalCard from '@/app/_components/property/ProposalCard';
import { FaArrowLeft } from 'react-icons/fa6';
import { FiPlusCircle, FiSearch } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

const PropertyPage = () => {
  const router = useRouter()

  const proposals = [
    {
      id: 1,
      author: 'JohnDoe',
      title: 'Increase rent price by $12/night',
      status: 'Ongoing',
      endDate: '23 Mar 2025',
      votesFor: 623,
      votesAgainst: 377,
    },
    {
      id: 2,
      author: 'JohnDoe',
      title: 'Increase rent price by $12/night',
      status: 'Approved',
      endDate: '23 Mar 2025',
      votesFor: 623,
      votesAgainst: 377,
    },
    {
      id: 3,
      author: 'JohnDoe',
      title: 'Increase rent price by $12/night',
      status: 'Rejected',
      endDate: '23 Mar 2025',
      votesFor: 325,
      votesAgainst: 531,
    },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-[1120px] mx-auto p-6 bg-[#FFFFFF33] rounded-lg">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-black mb-4 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        {/* Image Gallery */}
        <ImageGallery />

        {/* Property Info */}
        <div className="mt-6 flex flex-col gap-1">
          <h1 className="text-2xl font-openSans font-semibold">Villa Ombak Biru</h1>
          <p className="font-openSans text-[#6D6D6D]">Add new proposal and vote for the improvement of Nusa</p>
        </div>

        <div className="w-full flex items-center gap-6 mt-8">
          <div className="flex w-full justify-between items-center bg-gray-100 rounded-xl py-3 px-4">
            <p className="text-sm text-[#222222]">You Own</p>
            <p>
              <span className='font-openSans font-semibold'>233 Tokens</span> (23.42%)
            </p>
          </div>
          <button
            onClick={() => router.push(`/dao/1/create`)}
            className="bg-[#00272C] text-white px-6 py-[14px] rounded-lg text-sm whitespace-nowrap gap-2.25 flex items-center font-openSans font-semibold cursor-pointer"
          >
            <FiPlusCircle size={20} />
            Add Proposal
          </button>
        </div>

        {/* Proposals Section */}
        <div className="mt-8">
          <div className='flex justify-between items-center'>
            <h2 className="w-full text-xl font-openSans font-semibold mb-4">All Proposals</h2>
            {/* Search Bar */}
            <div className="relative w-full max-w-md">
              <FiSearch
                size={20}
                className="absolute left-[15px] top-1/2 transform -translate-y-1/2 text-[#A1A7C4]"
              />
              <input
                type="text"
                placeholder="Search Proposal"
                className="w-full pl-[40px] pr-[15px] py-[10px] border border-[#D9E1EC] rounded-xl text-sm placeholder:text-[#A1A7C4]"
              />
            </div>
          </div>

          {/* Proposal List */}
          <div className='mt-8'>
            {proposals.map((proposal) => (
              <ProposalCard key={proposal.id} proposal={proposal} />
            ))}
          </div>

          {/* Loading State */}
          <p className="text-center text-gray-500 mt-4">Loading Proposals...</p>
        </div>
      </div>
    </div>
  );
};

export default PropertyPage;
