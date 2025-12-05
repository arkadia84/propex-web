"use client";
import React, { useEffect, useState } from "react";
import ImageGallery from "@/app/_components/property/ImageGallery";
import ProposalCard from "@/app/_components/property/ProposalCard";
import { FaArrowLeft } from "react-icons/fa6";
import { FiPlusCircle, FiSearch } from "react-icons/fi";
import { useRouter, useParams } from "next/navigation";
import { getListProposal } from "@/app/_services/proposal";
import { IProposal } from "@/app/_types/proposal";
import { getListPortfolio } from "@/app/_services/portfolio";
import { PortfolioItem } from "@/app/_types/portfolio";
import { getDetailProperty } from "@/app/_services/property";
import { DataProperty } from "@/app/_types/property";
import Image from "next/image";
import { safePercent } from "@/app/_helpers";
import { motion } from "framer-motion";

// Temporary fix: extend PortfolioItem type if needed
type PortfolioItemWithMedia = PortfolioItem & {
  medias?: { url: string }[];
  name?: string;
  tokenPrice?: number;
  tokenPurchased?: number;
  tokenTotal?: number;
};

function useDebounce<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const PropertyPage = () => {
  const router = useRouter();
  const params = useParams();
  const [proposals, setProposals] = useState<IProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioItemWithMedia | null>(null);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [propertyInfo, setPropertyInfo] = useState<DataProperty | null>(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoadingProperty(true);
      try {
        const res = await getDetailProperty(params.id as string);
        setPropertyInfo(res.data);
      } catch (error) {
        console.error("Failed to fetch property:", error);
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
        const propertyId =
          typeof params.id === "string"
            ? Number(params.id)
            : Array.isArray(params.id)
              ? Number(params.id[0])
              : undefined;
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
        const propertyId =
          typeof params.id === "string"
            ? Number(params.id)
            : Array.isArray(params.id)
              ? Number(params.id[0])
              : undefined;
        let paramsApi: Record<string, unknown> = {};
        if (debouncedSearch.trim()) {
          paramsApi = {
            filterKeys: "propertyId,title",
            filterOperators: "=,like",
            filterValues: `${propertyId},%${debouncedSearch.trim()}%`,
          };
        } else {
          paramsApi = { propertyId };
        }
        const res = await getListProposal(paramsApi);
        const filtered = res.data.data.filter(
          (proposal: IProposal) => proposal.propertyId === propertyId
        );
        setProposals(filtered);
      } catch {
        setProposals([]);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchProposals();
  }, [params.id, debouncedSearch]);

  const ownershipPercentage = propertyInfo
    ? safePercent(Number(portfolioItem?.amount || 0), propertyInfo.tokenTotal)
    : "0.00";

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1120px] rounded-lg bg-[#FFFFFF33] p-6">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="mb-4 flex cursor-pointer items-center rounded-xl border border-[#D9DFDF] px-[15px] py-[6.5px] text-sm text-black hover:bg-gray-100"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        {/* Image Gallery */}
        {loadingProperty ? (
          <div className="flex h-[320px] items-center justify-center">Loading images...</div>
        ) : (
          <ImageGallery photos={propertyInfo?.medias?.map((m: { url: string }) => m.url) || []} />
        )}

        {/* Property Info */}
        <div className="mt-6 flex flex-col gap-1">
          {loadingProperty ? (
            <div className="h-8 w-32 animate-pulse rounded bg-gray-200" />
          ) : (
            <h1 className="font-openSans text-2xl font-semibold">{propertyInfo?.name || ""}</h1>
          )}
          <p className="font-openSans text-[#6D6D6D]">
            Add new proposal and vote for the improvement of {propertyInfo?.name || ""}
          </p>
        </div>

        <div className="mt-8 flex w-full items-center gap-6 max-md:flex-col max-md:items-start">
          <div className="flex w-full items-center justify-between rounded-xl bg-gray-100 px-4 py-3">
            <p className="text-sm text-[#222222]">You Own</p>
            {loadingPortfolio ? (
              <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
            ) : portfolioItem ? (
              <p>
                <span className="font-openSans font-semibold">{portfolioItem.amount} Tokens</span>
                {typeof portfolioItem.property.tokenPurchased === "number" &&
                  typeof portfolioItem.property.tokenTotal === "number" &&
                  portfolioItem.property.tokenTotal > 0 && <> ({ownershipPercentage}%)</>}
              </p>
            ) : (
              <span>-</span>
            )}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push(`/dao/${params.id}/create`)}
            className="font-openSans flex cursor-pointer items-center gap-2.25 rounded-xl bg-[#00272C] px-6 py-[14px] text-sm font-semibold whitespace-nowrap text-white hover:bg-[#003740] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!portfolioItem?.amount}
          >
            <FiPlusCircle size={20} />
            Add Proposal
          </motion.button>
        </div>

        {/* Proposals Section */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-openSans mb-4 w-full text-xl font-semibold">All Proposals</h2>
            {/* Search Bar */}
            <div className="relative w-full max-w-md">
              <FiSearch
                size={20}
                className="absolute top-1/2 left-[15px] -translate-y-1/2 transform text-[#A1A7C4]"
              />
              <input
                type="text"
                placeholder="Search Proposal"
                className="w-full rounded-xl border border-[#D9E1EC] py-[10px] pr-[15px] pl-[40px] text-sm placeholder:text-[#A1A7C4]"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Proposal List */}
          <div className="mt-8">
            {loading ? (
              <p className="mt-4 text-center text-gray-500">Loading Proposals...</p>
            ) : proposals.length === 0 ? (
              <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-lg bg-gray-50 py-16">
                <div className="mb-6">
                  <Image
                    src="/images/icon-empty.png"
                    alt="No listings"
                    width={189}
                    height={221}
                    className="pointer-events-none h-[221px] w-[189px]"
                  />
                </div>
                <h3 className="mb-1 text-2xl font-semibold max-md:text-xl">
                  There are currently no Proposal
                </h3>
                <p className="mb-6 text-base text-gray-500">
                  You can view or add your own proposal
                </p>
              </div>
            ) : (
              proposals.map((proposal) => {
                // Map IProposal to ProposalCard expected props
                const votesFor = proposal.totalSupport ?? 0;
                const votesAgainst = proposal.totalReject ?? 0;
                const votesAbstain = proposal.totalAbstain ?? 0;
                const now = new Date();
                const endedAt = new Date(proposal.endedAt);
                let status = "Ongoing";
                if (endedAt <= now) {
                  if (votesFor > votesAgainst) status = "Approved";
                  else status = "Rejected";
                }
                return (
                  <ProposalCard
                    key={proposal.id}
                    proposal={{
                      id: proposal.id,
                      author: proposal.user?.username || "",
                      title: proposal.title,
                      status,
                      endDate: proposal.endedAt,
                      votesFor,
                      votesAgainst,
                      votesAbstain,
                      supportLabel: proposal.supportLabel || "",
                      rejectLabel: proposal.rejectLabel || "",
                      abstainLabel: proposal.abstainLabel || "",
                      user: {
                        name: proposal.user?.name || "",
                        username: proposal.user?.username || "",
                      },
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
