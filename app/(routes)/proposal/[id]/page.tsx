"use client";
import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { FaArrowLeft } from "react-icons/fa";
import { FiUsers } from "react-icons/fi";
import IconAbstain from "@/app/_assets/svg/IconAbstain";
import IconChecked from "@/app/_assets/svg/IconChecked";
import IconCross from "@/app/_assets/svg/IconCross";
import { useRouter, useParams } from "next/navigation";
import { getDetailProposal, createProposalVote } from "@/app/_services/proposal";
import { getDetailProperty } from "@/app/_services/property";
import { IProposalDetail } from "@/app/_types/proposal";
import { DataProperty } from "@/app/_types/property";
import { getListPortfolio } from "@/app/_services/portfolio";
import { PortfolioItem } from "@/app/_types/portfolio";
import ModalConfirmationVote from "@/app/_components/dao/ModalConfirmationVote";
import ModalNotif from "@/app/_components/dao/ModalNotif";
import { QuillReadOnlyRenderer } from "@/app/_components/quill/QuillReadOnlyRenderer";
import {
  formatNumber,
  getPropertyType,
  parseFormattedNumber,
  safePercent,
  toTitleCaseLocation,
} from "@/app/_helpers";
import { motion } from "framer-motion";

const PropertyProposal = () => {
  const router = useRouter();
  const params = useParams();
  const [voteOption, setVoteOption] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [proposal, setProposal] = useState<IProposalDetail | null>(null);
  const [property, setProperty] = useState<DataProperty | null>(null);
  const [loadingProposal, setLoadingProposal] = useState(true);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioItem | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifData, setNotifData] = useState<{
    type: "success" | "error";
    title: string;
    description: string;
  }>({
    type: "success",
    title: "",
    description: "",
  });

  useEffect(() => {
    const fetchProposalAndProperty = async () => {
      setLoadingProposal(true);
      try {
        const res = await getDetailProposal(params.id as string);
        const resPortfolio = await getListPortfolio();
        const propertyId = res.data.propertyId;
        const item = resPortfolio.data.data.find((p: PortfolioItem) => p.propertyId === propertyId);
        setPortfolioItem(item || null);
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
      case "Ongoing":
        return "text-[#222222]";
      case "Approved":
        return "text-[#22C55E]";
      case "Rejected":
        return "text-[#EF4444]";
      default:
        return "text-gray-500";
    }
  };

  // Determine proposal status
  let status = "Ongoing";
  if (proposal) {
    const now = new Date();
    const endedAt = new Date(proposal.endedAt);
    const votesFor = proposal.totalSupport ?? 0;
    const votesAgainst = proposal.totalReject ?? 0;
    if (endedAt <= now) {
      if (votesFor > votesAgainst) status = "Approved";
      else status = "Rejected";
    }
  }

  // Calculate progress bar widths using useMemo
  const { support, reject, abstain } = useMemo(() => {
    return {
      support: proposal?.totalSupport ?? 0,
      reject: proposal?.totalReject ?? 0,
      abstain: proposal?.totalAbstain ?? 0,
    };
  }, [proposal]);

  const { supportWidth, rejectWidth, abstainWidth } = useMemo(() => {
    const total = support + reject + abstain;
    return {
      supportWidth: total > 0 ? (support / total) * 100 : 0,
      rejectWidth: total > 0 ? (reject / total) * 100 : 0,
      abstainWidth: total > 0 ? (abstain / total) * 100 : 0,
    };
  }, [support, reject, abstain]);

  const handleVote = async () => {
    if (!voteOption || !proposal || !portfolioItem?.amount) return;
    setShowConfirmModal(true);
  };

  const handleConfirmVote = async () => {
    if (!voteOption || !proposal || !portfolioItem?.amount) return;
    setSubmittingVote(true);
    try {
      await createProposalVote({
        proposalId: proposal.id,
        choice: voteOption === "support" ? 1 : voteOption === "reject" ? 2 : 3,
      });
      setNotifData({
        type: "success",
        title: "Your vote has been submitted",
        description:
          "Thanks for your participation. You can wait for proposal deadline to see the final result.",
      });
      setShowNotifModal(true);
      setShowConfirmModal(false);
      const res = await getDetailProposal(params.id as string);
      setProposal(res.data);
    } catch (err: unknown) {
      let errorMsg = "Failed to submit vote.";
      if (typeof err === "object" && err !== null) {
        const e = err as { response?: { data?: { message?: string } }; message?: string };
        if (e.response && e.response.data && typeof e.response.data.message === "string") {
          errorMsg = e.response.data.message;
        } else if (e.message && typeof e.message === "string") {
          errorMsg = e.message;
        }
      }
      setNotifData({
        type: "error",
        title: "Vote Failed",
        description: `${errorMsg} Please try again or contact support.`,
      });
      setShowNotifModal(true);
      setShowConfirmModal(false);
    } finally {
      setSubmittingVote(false);
    }
  };

  const ownershipPercentage = property
    ? safePercent(Number(portfolioItem?.amount || 0), property.tokenTotal)
    : "0.00";

  return (
    <div className="min-h-screen bg-[#FFFFFF33]">
      <div className="mx-auto max-w-[1120px] p-6">
        {/* Header dengan Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex cursor-pointer items-center rounded-xl border border-[#D9DFDF] px-[15px] py-[6.5px] text-sm text-black hover:bg-gray-100"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        <div className="mx-auto grid grid-cols-1 gap-4 md:grid-cols-[406px_1fr] lg:grid-cols-[1fr_320px]">
          <div>
            {/* Property Card */}
            <div className="mb-8 rounded-xl border border-[#D9DFDF] p-2">
              <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
                <div className="relative h-[82px] w-[164px] max-md:h-[120px] max-md:w-full">
                  {loadingProperty ? (
                    <div className="h-full w-full animate-pulse rounded-lg bg-gray-200" />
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
                <div className="flex-1 max-md:w-full">
                  <h2 className="font-openSans font-semibold">
                    {loadingProperty ? (
                      <span className="inline-block h-6 w-32 animate-pulse rounded bg-gray-200" />
                    ) : (
                      property?.name || "-"
                    )}
                  </h2>
                  <p className="text-xs text-[#6D6D6D]">
                    {loadingProperty ? (
                      <span className="inline-block h-4 w-24 animate-pulse rounded bg-gray-200" />
                    ) : property ? (
                      `${getPropertyType(property.type)} in ${toTitleCaseLocation(property.city?.name)}, ${property.country?.name} | ${property.leaseType === 1 ? "Freehold" : "Leasehold"}`
                    ) : (
                      "-"
                    )}
                  </p>
                  <div className="mt-4 flex items-center">
                    {/* TODO: Integrate real investors data if available */}
                    <div className="flex -space-x-2">
                      {property?.ownerships?.slice(0, 3).map((owner) => (
                        <Image
                          src={owner.user.profilePicture || "/images/avatar-default.png"}
                          width={24}
                          height={24}
                          alt="Buyer"
                          className="h-6 w-6 rounded-full border-2 border-white"
                          key={owner.user.id}
                        />
                      ))}
                    </div>
                    <span className="font-openSans flex gap-1 rounded-full border border-white bg-[#F6FFDC] px-2 py-1 text-xs font-semibold text-[#222222]">
                      <FiUsers className="mr-1" />
                      {property?.ownerships?.length ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Proposal Details */}
            <div className="mb-8 rounded-xl">
              <div className="mb-4 flex items-center gap-[10px]">
                <p className="text-sm text-[#6D6D6D]">
                  Proposal by{" "}
                  {loadingProposal ? (
                    <span className="inline-block h-4 w-16 animate-pulse rounded bg-gray-200" />
                  ) : (
                    proposal?.user?.name || "-"
                  )}
                </p>
                <div className="h-2 w-2 rounded-full bg-[#D9DFDF]"></div>
                <span className={`text-sm font-bold ${getStatusColor(status)}`}>{status}</span>
              </div>
              <h1 className="font-openSans mb-6 text-2xl font-semibold">
                {loadingProposal ? (
                  <span className="inline-block h-8 w-48 animate-pulse rounded bg-gray-200" />
                ) : (
                  proposal?.title || "-"
                )}
              </h1>
              {/* Proposal Timeline */}
              <div className="mb-8 grid grid-cols-3 gap-4 max-md:grid-cols-2">
                <div className="rounded-lg bg-[#F7F9FB] px-3 py-2">
                  <p className="mb-1 text-xs text-[#6D6D6D]">Threshold</p>
                  <p className="font-openSans text-sm font-semibold text-[#222222] max-md:text-xs">
                    {loadingProposal ? (
                      <span className="inline-block h-4 w-12 animate-pulse rounded bg-gray-200" />
                    ) : (
                      proposal?.treshold + " Token"
                    )}
                  </p>
                </div>
                <div className="rounded-lg bg-[#F7F9FB] px-3 py-2">
                  <p className="mb-1 text-xs text-[#6D6D6D]">Starts</p>
                  <p className="font-openSans text-sm font-semibold text-[#222222] max-md:text-xs">
                    {loadingProposal ? (
                      <span className="inline-block h-4 w-24 animate-pulse rounded bg-gray-200" />
                    ) : proposal ? (
                      new Date(proposal.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
                <div className="rounded-lg bg-[#F7F9FB] px-3 py-2">
                  <p className="mb-1 text-xs text-[#6D6D6D]">Ended</p>
                  <p className="font-openSans text-sm font-semibold text-[#222222] max-md:text-xs">
                    {loadingProposal ? (
                      <span className="inline-block h-4 w-24 animate-pulse rounded bg-gray-200" />
                    ) : proposal ? (
                      new Date(proposal.endedAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
              </div>
              {/* Proposal Content */}
              <div className="space-y-4">
                {loadingProposal ? (
                  <div className="animate-pulse">
                    <div className="mb-2 h-6 w-full rounded bg-gray-200"></div>
                    <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                  </div>
                ) : (
                  <QuillReadOnlyRenderer
                    value={proposal?.description || ""}
                    className="text-sm text-[#222222]"
                  />
                )}
                {/* You can add more sections here if needed, e.g. Initiations, Motivation, etc. */}
              </div>
            </div>
          </div>

          <div className="relative top-0 z-10 h-[373px] rounded-xl px-3 py-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between rounded-lg bg-[#F5F5F4] px-3 py-2">
              <p className="text-sm text-[#6D6D6D]">You Own</p>
              {/* TODO: Integrate real ownership data if available */}
              <p className="font-openSans text-sm font-semibold">
                {" "}
                {portfolioItem?.amount} Token{" "}
                <span className="text-[#6D6D6D]">({ownershipPercentage}%)</span>
              </p>
            </div>
            {/* Cast Vote Section */}
            <div className="mb-4">
              <h3 className="font-openSans mb-4">Cast your Vote</h3>
              <div className="space-y-3">
                {/* Support Option */}
                {proposal?.supportLabel && (
                  <button
                    onClick={() => {
                      setVoteOption("support");
                      setSelectedLabel(proposal.supportLabel);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 ${
                      voteOption === "support" ? "border-2 border-[#222222]" : "border-[#D9DFDF]"
                    }`}
                  >
                    <div className="h-4 w-4">
                      <IconChecked />
                    </div>
                    <span className="text-sm">{proposal.supportLabel}</span>
                  </button>
                )}
                {/* Reject Option */}
                {proposal?.rejectLabel && (
                  <button
                    onClick={() => {
                      setVoteOption("reject");
                      setSelectedLabel(proposal.rejectLabel);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 ${
                      voteOption === "reject" ? "border-2 border-[#222222]" : "border-[#D9DFDF]"
                    }`}
                  >
                    <div className="h-4 w-4">
                      <IconCross />
                    </div>
                    <span className="text-sm">{proposal.rejectLabel}</span>
                  </button>
                )}
                {/* Abstain Option */}
                {proposal?.abstainLabel && proposal.abstainLabel !== "" && (
                  <button
                    onClick={() => {
                      setVoteOption("abstain");
                      setSelectedLabel(proposal.abstainLabel);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 ${
                      voteOption === "abstain" ? "border-2 border-[#222222]" : "border-[#D9DFDF]"
                    }`}
                  >
                    <div className="h-4 w-4">
                      <IconAbstain />
                    </div>
                    <span className="text-sm">{proposal.abstainLabel}</span>
                  </button>
                )}
              </div>
            </div>
            {/* Vote Progress */}
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm text-[#222222]">{support} For</span>
              <span className="text-sm text-[#222222]">{reject} Against</span>
              {proposal?.abstainLabel && (
                <span className="text-sm text-[#737373]">{abstain} Abstain</span>
              )}
            </div>
            {/* Progress Bar */}
            <div className="mb-4 flex h-[6px] w-full overflow-hidden rounded-full bg-gray-200">
              <div className="bg-[#22C55E]" style={{ width: `${supportWidth}%` }}></div>
              <div className="bg-[#EF4444]" style={{ width: `${rejectWidth}%` }}></div>
              {proposal?.abstainLabel && (
                <div className="bg-[#737373]" style={{ width: `${abstainWidth}%` }}></div>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="font-openSans w-full cursor-pointer rounded-lg bg-[#00272C] py-3 font-semibold text-white hover:bg-[#003740] disabled:cursor-not-allowed disabled:opacity-50"
              onClick={handleVote}
              disabled={!voteOption || submittingVote || !portfolioItem?.amount}
            >
              {submittingVote ? "Voting..." : "Vote"}
            </motion.button>
          </div>
        </div>
      </div>
      <ModalConfirmationVote
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onSubmit={handleConfirmVote}
        image={property?.medias?.[0]?.url || "/images/villa-ombak-biru.png"}
        title={proposal?.title || ""}
        submitter={proposal?.user?.name || ""}
        ownedToken={`${formatNumber(parseFormattedNumber(String(portfolioItem?.amount || 0)))} Token`}
        threshold={`${formatNumber(parseFormattedNumber(String(proposal?.treshold || 0)))} Token`}
        selectedLabel={selectedLabel || ""}
        voteOption={voteOption as "support" | "reject" | "abstain"}
      />
      <ModalNotif
        isOpen={showNotifModal}
        onClose={setShowNotifModal}
        data={notifData}
        proposal={{
          image: property?.medias?.[0]?.url || "/images/villa-ombak-biru.png",
          title: proposal?.title || "",
          submitter: proposal?.user?.name || "",
          threshold: `${proposal?.treshold || 0}`,
          ownedToken: `${portfolioItem?.amount || 0}`,
        }}
        propertyId={property?.id || 0}
        yourVote={voteOption || ""}
        voteOption={voteOption as "support" | "reject" | "abstain"}
        selectedLabel={selectedLabel || ""}
      />
    </div>
  );
};

export default PropertyProposal;
