"use client"
import React, { useEffect, useState } from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import ProposalCard from '@/app/_components/property/ProposalCard';
import { FaArrowLeft } from 'react-icons/fa6';
import { FiPlusCircle, FiSearch } from 'react-icons/fi';
import { useRouter, useParams } from 'next/navigation';
import { getListProposal } from '@/app/_services/proposal';
import { IProposal } from '@/app/_types/proposal';
import { getListPortfolio } from '@/app/_services/portfolio';
import { PortfolioItem } from '@/app/_types/portfolio';
import { getDetailProperty } from '@/app/_services/property';
import { DataProperty } from '@/app/_types/property';

// Temporary fix: extend PortfolioItem type if needed
type PortfolioItemWithMedia = PortfolioItem & {
  medias?: { url: string }[];
  name?: string;
  tokenPrice?: number;
  tokenPurchased?: number;
  tokenTotal?: number;
};

const PropertyPage = () => {
  const router = useRouter()
  const params = useParams();
  const [proposals, setProposals] = useState<IProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioItemWithMedia | null>(null);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [propertyInfo, setPropertyInfo] = useState<DataProperty | null>(null);
  const [loadingProperty, setLoadingProperty] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoadingProperty(true);
      try {
        const res = await getDetailProperty(params.id as string);
        setPropertyInfo(res.data);
      } catch (error) {
        console.error('Failed to fetch property:', error);
        setPropertyInfo(null);
      } finally {
        setLoadingProperty(false);
      }
    };

    if (params.id) {
      fetchProperty();
    }
  }, [params.id]);

  useEffect(() => {
    const fetchPortfolio = async () => {
      setLoadingPortfolio(true);
      try {
        const res = await getListPortfolio();
        const propertyId = typeof params.id === 'string' ? Number(params.id) : Array.isArray(params.id) ? Number(params.id[0]) : undefined;
        const item = res.data.data.find((p: PortfolioItemWithMedia) => p.propertyId === propertyId);
        setPortfolioItem(item || null);
      } catch {
        setPortfolioItem(null);
      } finally {
        setLoadingPortfolio(false);
      }
    };
    if (params.id) fetchPortfolio();
  }, [params.id]);

  useEffect(() => {
    const fetchProposals = async () => {
      setLoading(true);
      try {
        const res = await getListProposal();
        const propertyId = typeof params.id === 'string' ? Number(params.id) : Array.isArray(params.id) ? Number(params.id[0]) : undefined;
        const filtered = res.data.data.filter((proposal: IProposal) => proposal.propertyId === propertyId);
        setProposals(filtered);
      } catch {
        setProposals([]);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchProposals();
  }, [params.id]);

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
        {loadingProperty ? (
          <div className="h-[320px] flex items-center justify-center">Loading images...</div>
        ) : (
          <ImageGallery photos={propertyInfo?.medias?.map((m: { url: string }) => m.url) || []} />
        )}

        {/* Property Info */}
        <div className="mt-6 flex flex-col gap-1">
          {loadingProperty ? (
            <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
          ) : (
            <h1 className="text-2xl font-openSans font-semibold">{propertyInfo?.name || ''}</h1>
          )}
          <p className="font-openSans text-[#6D6D6D]">Add new proposal and vote for the improvement of Nusa</p>
        </div>

        <div className="w-full flex items-center gap-6 mt-8">
          <div className="flex w-full justify-between items-center bg-gray-100 rounded-xl py-3 px-4">
            <p className="text-sm text-[#222222]">You Own</p>
            {loadingPortfolio ? (
              <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
            ) : portfolioItem ? (
              <p>
                <span className='font-openSans font-semibold'>{portfolioItem.tokenPurchased} Tokens</span>
                {typeof portfolioItem.tokenPurchased === 'number' && typeof portfolioItem.tokenTotal === 'number' && portfolioItem.tokenTotal > 0 && (
                  <> ({((portfolioItem.tokenPurchased / portfolioItem.tokenTotal) * 100).toFixed(2)}%)</>
                )}
              </p>
            ) : (
              <span>-</span>
            )}
          </div>
          <button
            onClick={() => router.push(`/dao/${params.id}/create`)}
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
            {loading ? (
              <p className="text-center text-gray-500 mt-4">Loading Proposals...</p>
            ) : proposals.length === 0 ? (
              <p className="text-center text-gray-500 mt-4">No proposals found.</p>
            ) : (
              proposals.map((proposal) => {
                // Map IProposal to ProposalCard expected props
                const votesFor = proposal.choices.find(c => c.label.toLowerCase() === 'yes')?._count.votes ?? 0;
                const votesAgainst = proposal.choices.find(c => c.label.toLowerCase() === 'no')?._count.votes ?? 0;
                const now = new Date();
                const endedAt = new Date(proposal.endedAt);
                let status = 'Ongoing';
                if (endedAt <= now) {
                  if (votesFor > votesAgainst) status = 'Approved';
                  else status = 'Rejected';
                }
                return (
                  <ProposalCard
                    key={proposal.id}
                    proposal={{
                      id: proposal.id,
                      author: proposal.user?.username || '',
                      title: proposal.title,
                      status,
                      endDate: proposal.endedAt,
                      votesFor,
                      votesAgainst,
                    }}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyPage;
