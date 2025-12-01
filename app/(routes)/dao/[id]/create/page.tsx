"use client";
import ModalConfirmProposal from "@/app/_components/dao/ModalConfirmProposal";
import ModalNotif from "@/app/_components/dao/ModalNotif";
import { Input } from "@/app/_components/Input";
import { InputNumber } from "@/app/_components/InputNumber";
import { Label } from "@/app/_components/Label";
import { QuillTextEditor } from "@/app/_components/quill/QuillTextEditor";
import { formatNumber, parseFormattedNumber, toTitleCaseLocation } from "@/app/_helpers";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { getListPortfolio } from "@/app/_services/portfolio";
import { getDetailProperty } from "@/app/_services/property";
import { createProposal } from "@/app/_services/proposal";
import { IModalNotif } from "@/app/_types/modalNotif";
import { PortfolioItem } from "@/app/_types/portfolio";
import { DataProperty } from "@/app/_types/property";
import { IRequestProposal } from "@/app/_types/proposal";
import { hasQuillContent } from "@/app/_utils/quillUtils";
import { motion } from "framer-motion";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { FaArrowLeft } from "react-icons/fa";

export default function CreateDaoProposalPage() {
  const router = useRouter();
  const params = useParams();

  const { state } = useGlobalContext();
  const { data: session } = useSession();
  const user = session?.user;

  const [propertyInfo, setPropertyInfo] = useState<DataProperty | null>(null);
  const [loading, setLoading] = useState(true);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioItem | null>(null);
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await getDetailProperty(params.id as string);
        const resPortfolio = await getListPortfolio();
        const item = resPortfolio.data.data.find(
          (p: PortfolioItem) => p.propertyId === res.data.id
        );
        setPropertyInfo(res.data);
        setPortfolioItem(item || null);
      } catch (error) {
        console.error("Failed to fetch property:", error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProperty();
    }
  }, [params.id]);

  const [showAbstainChoice, setShowAbstainChoice] = useState(false);
  const [form, setForm] = useState({
    title: "",
    votingPeriod: "",
    threshold: "",
    description: JSON.stringify({ ops: [{ insert: "\n" }] }),
    supportLabel: "Yes, I support this",
    rejectLabel: `No, I don't support this`,
    abstainLabel: "",
  });
  const [errors, setErrors] = useState({
    title: "",
    votingPeriod: "",
    threshold: "",
    description: "",
    supportLabel: "",
    rejectLabel: "",
    abstainLabel: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifData, setNotifData] = useState({
    type: "success",
    title: "",
    description: "",
  });
  const [proposalData, setProposalData] = useState<{
    image: string;
    title: string;
    submitter: string;
    votingPeriod: string;
    threshold: string;
  }>({
    image: "",
    title: "",
    submitter: "",
    votingPeriod: "",
    threshold: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleDescriptionChange = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, description: value }));
    setErrors((prev) => ({ ...prev, description: "" }));
  }, []);

  const handleNumberChange = (name: string, value: string) => {
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {
      title: !form.title ? "Proposal title is required" : "",
      votingPeriod:
        !form.votingPeriod || Number(form.votingPeriod) <= 0
          ? "Voting period must be greater than 0"
          : "",
      threshold:
        !form.threshold || Number(form.threshold) <= 0 ? "Threshold must be greater than 0" : "",
      description: !hasQuillContent(form.description) ? "Description is required" : "",
      supportLabel: !form.supportLabel ? "Support label is required" : "",
      rejectLabel: !form.rejectLabel ? "Reject label is required" : "",
      abstainLabel: showAbstainChoice && !form.abstainLabel ? "Abstain label is required" : "",
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;
    setShowModal(true);
  };

  const handleConfirmSubmit = async () => {
    setShowModal(false);
    try {
      const proposalData: IRequestProposal = {
        propertyId: Number(params.id),
        title: form.title,
        description: form.description,
        votingPeriod: Number(form.votingPeriod),
        treshold: Number(form.threshold),
        supportLabel: form.supportLabel,
        rejectLabel: form.rejectLabel,
        abstainLabel: showAbstainChoice ? form.abstainLabel : "",
      };

      await createProposal(proposalData);

      setNotifData({
        type: "success",
        title: "Proposal Submission Success",
        description: "Your proposal has been submitted successfully.",
      });
      setProposalData({
        image: propertyInfo?.medias?.[0]?.url || "/images/summer-breeze-resort.png",
        title: form.title || "Proposal Title",
        submitter: user?.name || "",
        votingPeriod: form.votingPeriod ? `${form?.votingPeriod || 0}` : "-",
        threshold: form.threshold ? `${form?.threshold || 0}` : "-",
      });
      setShowNotifModal(true);
    } catch (error: any) {
      console.error("Failed to create proposal:", error);
      setNotifData({
        type: "error",
        title: "Proposal Submission Failed",
        description:
          error?.response?.data?.message + ", Please contact us for guidance." ||
          error?.message + ", Please contact us for guidance." ||
          "Something went wrong, Please contact us for guidance.",
      });
      setShowNotifModal(true);
    }
  };

  return (
    <div className="container mx-auto flex flex-col gap-8 py-8 max-md:gap-0 lg:flex-row">
      <div className="w-full flex-1">
        <button
          onClick={() => router.back()}
          className="mb-4 flex cursor-pointer items-center rounded-xl border border-[#D9DFDF] px-[15px] py-[6.5px] text-sm text-black hover:bg-gray-100 max-md:ml-4"
        >
          <FaArrowLeft />
          <span className="ml-2.25 font-semibold">Back</span>
        </button>
        {/* Card Property Info */}
        {loading ? (
          <div className="mb-6 rounded-xl bg-white p-4 shadow">
            <div className="animate-pulse">
              <div className="mb-4 flex items-center gap-4">
                <div className="h-20 w-24 rounded-lg bg-gray-200"></div>
                <div className="flex-1">
                  <div className="mb-2 h-6 w-3/4 rounded bg-gray-200"></div>
                  <div className="mb-4 h-4 w-1/2 rounded bg-gray-200"></div>
                  <div className="h-12 rounded bg-gray-200"></div>
                </div>
              </div>
            </div>
          </div>
        ) : propertyInfo ? (
          <div className="mb-6 rounded-xl bg-white p-4 shadow">
            <div className="mb-4 flex items-center gap-4 max-md:flex-col">
              <Image
                src={propertyInfo.medias?.[0]?.url || "/images/villa.jpg"}
                alt="property"
                className="h-20 w-24 rounded-lg object-cover max-md:h-auto max-md:w-full"
                width={96}
                height={80}
              />
              <div className="max-md:w-full">
                <div className="text-lg font-semibold">{propertyInfo.name}</div>
                <div className="mb-4 text-xs text-gray-500">
                  {toTitleCaseLocation(propertyInfo.city?.name)},{" "}
                  {toTitleCaseLocation(propertyInfo.country?.name)} |{" "}
                  {propertyInfo.leaseType === 1 ? "Freehold" : "Leasehold"}
                </div>
                <div className="flex justify-between gap-3 rounded-lg bg-[#F7F9FB] px-3 py-2 text-xs text-gray-700 max-md:justify-start">
                  <div className="border-r border-[#D9DFDF] pr-3">
                    <div className="font-bold">Value</div>
                    <div>${formatNumber(propertyInfo.value)}</div>
                  </div>
                  <div className="border-r border-[#D9DFDF] pr-3">
                    <div className="font-bold">Fractionalization</div>
                    <div>{formatNumber(propertyInfo.tokenTotal)} Token</div>
                  </div>
                  <div>
                    <div className="font-bold">Fundraising Duration</div>
                    <div>{formatNumber(propertyInfo.leaseDuration)} Days</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-xl bg-white p-4 shadow">
            <div className="text-center text-gray-500">Property not found</div>
          </div>
        )}
        {/* Proposal Form */}
        <form className="rounded-xl bg-white p-6 shadow" onSubmit={handleSubmit}>
          <h2 className="mb-4 text-xl font-semibold">New Proposal</h2>
          {/* Proposal Title */}
          <div
            className={`mb-4 rounded-lg border bg-white px-4 py-2 ${errors.title ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label className="text-xs text-[#6D6D6D]" htmlFor="title">
              Proposal Title
            </Label>
            <Input
              id="title"
              name="title"
              placeholder="Input Proposal Title"
              value={form.title}
              onChange={handleInputChange}
              className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
            />
          </div>
          {errors.title && <p className="mt-1 mb-2 text-sm text-red-500">{errors.title}</p>}
          {/* Voting Period & Threshold */}
          <div className="mb-4 flex flex-col gap-4">
            {/* Voting Period */}
            <div
              className={`flex items-center gap-4 rounded-lg border bg-white px-4 py-2 ${errors.votingPeriod ? "border-red-500" : "border-[#D9DFDF]"}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="votingPeriod">
                  Voting Period (Days)
                </Label>
                <InputNumber
                  id="votingPeriod"
                  name="votingPeriod"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.votingPeriod || 0)))}
                  onChange={(e) => handleNumberChange("votingPeriod", e.target.value)}
                  min={1}
                  className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                />
              </div>
            </div>
            {errors.votingPeriod && (
              <p className="mt-1 mb-2 text-sm text-red-500">{errors.votingPeriod}</p>
            )}
            {/* Threshold */}
            <div
              className={`flex items-center gap-4 rounded-lg border bg-white px-4 py-2 ${errors.threshold ? "border-red-500" : "border-[#D9DFDF]"}`}
            >
              <div className="w-full flex-1">
                <Label className="text-xs text-[#6D6D6D]" htmlFor="threshold">
                  Threshold (Token)
                </Label>
                <InputNumber
                  id="threshold"
                  name="threshold"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.threshold || 0)))}
                  onChange={(e) => handleNumberChange("threshold", e.target.value)}
                  min={1}
                  className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                />
              </div>
            </div>
            {errors.threshold && (
              <p className="mt-1 mb-2 text-sm text-red-500">{errors.threshold}</p>
            )}
          </div>
          {/* Proposal Description */}
          <div
            className={`mb-4 rounded-lg border bg-white px-4 py-2 ${errors.description ? "border-red-500" : "border-[#D9DFDF]"}`}
          >
            <Label className="text-xs text-[#6D6D6D]" htmlFor="description">
              Description
            </Label>
            <QuillTextEditor
              value={form.description}
              onChange={handleDescriptionChange}
              placeholder="Input Proposal Description"
              className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
              error={!!errors.description}
            />
          </div>
          {errors.description && (
            <p className="mt-1 mb-2 text-sm text-red-500">{errors.description}</p>
          )}
          {/* Proposal Choices */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <Label className="text-lg font-semibold text-[#222]" htmlFor="choices">
                Voting Choices
              </Label>
            </div>
            <div className="flex flex-col gap-4">
              {/* Support Choice */}
              <div className="flex flex-col gap-2 rounded-xl bg-[#F2F2F280] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#222]">Choice 1 - Support</span>
                </div>
                <div
                  className={`mb-4 rounded-lg border bg-white px-4 py-2 ${errors.supportLabel ? "border-red-500" : "border-[#D9DFDF]"}`}
                >
                  <Label className="mb-1 text-xs text-[#6D6D6D]" htmlFor="supportLabel">
                    Support Label
                  </Label>
                  <Input
                    id="supportLabel"
                    name="supportLabel"
                    placeholder="Input support label"
                    value={form.supportLabel}
                    onChange={handleInputChange}
                    className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  />
                </div>
              </div>
              {errors.supportLabel && (
                <p className="mt-1 mb-2 text-sm text-red-500">{errors.supportLabel}</p>
              )}

              {/* Reject Choice */}
              <div className="flex flex-col gap-2 rounded-xl bg-[#F2F2F280] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#222]">Choice 2 - Reject</span>
                </div>
                <div
                  className={`mb-4 rounded-lg border bg-white px-4 py-2 ${errors.rejectLabel ? "border-red-500" : "border-[#D9DFDF]"}`}
                >
                  <Label className="mb-1 text-xs text-[#6D6D6D]" htmlFor="rejectLabel">
                    Reject Label
                  </Label>
                  <Input
                    id="rejectLabel"
                    name="rejectLabel"
                    placeholder="Input reject label"
                    value={form.rejectLabel}
                    onChange={handleInputChange}
                    className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                  />
                </div>
              </div>
              {errors.rejectLabel && (
                <p className="mt-1 mb-2 text-sm text-red-500">{errors.rejectLabel}</p>
              )}

              {/* Abstain Choice - Hidden initially */}
              {showAbstainChoice && (
                <>
                  <div className="flex flex-col gap-2 rounded-xl bg-[#F2F2F280] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#222]">Choice 3 - Abstain</span>
                    </div>
                    <div
                      className={`mb-4 rounded-lg border bg-white px-4 py-2 ${errors.abstainLabel ? "border-red-500" : "border-[#D9DFDF]"}`}
                    >
                      <Label className="mb-1 text-xs text-[#6D6D6D]" htmlFor="abstainLabel">
                        Abstain Label
                      </Label>
                      <Input
                        id="abstainLabel"
                        name="abstainLabel"
                        placeholder="Input abstain label"
                        value={form.abstainLabel}
                        onChange={handleInputChange}
                        className="h-auto border-none bg-transparent !px-0 !py-0 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                      />
                    </div>
                  </div>
                  {errors.abstainLabel && (
                    <p className="mt-1 mb-2 text-sm text-red-500">{errors.abstainLabel}</p>
                  )}
                </>
              )}
            </div>

            {/* Add Choice Button - Only show if abstain choice is not visible */}
            {!showAbstainChoice && (
              <button
                type="button"
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#00272C] px-4 py-2 font-semibold text-[#00272C] transition hover:bg-[#F7F9FB]"
                onClick={() => setShowAbstainChoice(true)}
              >
                <span className="text-xl font-bold">+</span> Add Choice
              </button>
            )}
          </div>
        </form>
      </div>
      {/* Right: Summary & Submit */}
      <div className="mt-6 w-full max-md:mb-8 lg:mt-0 lg:w-1/3">
        <div className="sticky top-8 rounded-xl bg-white p-6 shadow">
          <div className="mb-4">
            <div className="text-sm text-gray-500">Ownership Token</div>
            <div className="mb-2 text-2xl font-bold">
              {portfolioItem?.amount || 0} Ownership Token
            </div>
            <div className="flex justify-between text-xs text-gray-700">
              <div>
                <div className="font-bold">Voting Period</div>
                <div>{formatNumber(parseFormattedNumber(String(form.votingPeriod || 0)))} Days</div>
              </div>
              <div>
                <div className="font-bold">Threshold</div>
                <div>{formatNumber(parseFormattedNumber(String(form.threshold || 0)))} Token</div>
              </div>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-4 w-full cursor-pointer rounded-xl bg-[#00272C] py-3 font-semibold text-white hover:bg-[#003740]"
            onClick={handleSubmit}
          >
            Submit Proposal
          </motion.button>
        </div>
      </div>

      <ModalConfirmProposal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleConfirmSubmit}
        image={propertyInfo?.medias?.[0]?.url || "/images/summer-breeze-resort.png"}
        title={form.title || "Proposal Title"}
        submitter={user?.name || ""}
        votingPeriod={
          form.votingPeriod
            ? `${formatNumber(parseFormattedNumber(String(form.votingPeriod || 0)))} Days`
            : "-"
        }
        threshold={
          form.threshold
            ? `${formatNumber(parseFormattedNumber(String(form.threshold || 0)))} Token`
            : "-"
        }
      />

      <ModalNotif
        isOpen={showNotifModal}
        onClose={setShowNotifModal}
        data={notifData as IModalNotif}
        proposal={proposalData}
        propertyId={Number(params.id)}
        voteOption={""}
        selectedLabel={""}
      />
    </div>
  );
}
