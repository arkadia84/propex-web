"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { Input } from '@/app/_components/Input';
import { InputNumber } from '@/app/_components/InputNumber';
import { QuillTextEditor } from '@/app/_components/quill/QuillTextEditor';
import { Label } from '@/app/_components/Label';
import { IoIosArrowUp, IoIosArrowDown } from 'react-icons/io';
import ModalConfirmProposal from '@/app/_components/dao/ModalConfirmProposal';
import ModalNotif from '@/app/_components/dao/ModalNotif';
import { IModalNotif } from '@/app/_types/modalNotif';
import { FaArrowLeft } from 'react-icons/fa';
import { useRouter, useParams } from 'next/navigation';
import { createProposal } from '@/app/_services/proposal';
import { IRequestProposal } from '@/app/_types/proposal';
import { useGlobalContext } from '@/app/_providers/GlobalContextProvider';
import { getDetailProperty } from '@/app/_services/property';
import { DataProperty } from '@/app/_types/property';
import Image from 'next/image';
import { getListPortfolio } from '@/app/_services/portfolio';
import { PortfolioItem } from '@/app/_types/portfolio';
import { formatNumber, parseFormattedNumber, toTitleCaseLocation } from '@/app/_helpers';
import { hasQuillContent } from '@/app/_utils/quillUtils';

export default function CreateDaoProposalPage() {
  const router = useRouter();
  const params = useParams();

  const { state } = useGlobalContext();

  const [propertyInfo, setPropertyInfo] = useState<DataProperty | null>(null);
  const [loading, setLoading] = useState(true);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioItem | null>(null);
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await getDetailProperty(params.id as string);
        const resPortfolio = await getListPortfolio();
        const item = resPortfolio.data.data.find((p: PortfolioItem) => p.propertyId === res.data.id);
        setPropertyInfo(res.data);
        setPortfolioItem(item || null);
      } catch (error) {
        console.error('Failed to fetch property:', error);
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
    title: '',
    votingPeriod: '',
    threshold: '',
    description: JSON.stringify({ ops: [{ insert: '\n' }] }),
    supportLabel: 'Yes, I support this',
    rejectLabel: `No, I don't support this`,
    abstainLabel: '',
  });
  const [errors, setErrors] = useState({
    title: '',
    votingPeriod: '',
    threshold: '',
    description: '',
    supportLabel: '',
    rejectLabel: '',
    abstainLabel: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifData, setNotifData] = useState({
    type: "success",
    title: "",
    description: ""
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
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleDescriptionChange = useCallback((value: string) => {
    setForm(prev => ({ ...prev, description: value }));
    setErrors(prev => ({ ...prev, description: '' }));
  }, []);

  const handleNumberChange = (name: string, value: string) => {
    setForm({ ...form, [name]: value });
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {
      title: !form.title ? 'Proposal title is required' : '',
      votingPeriod: !form.votingPeriod || Number(form.votingPeriod) <= 0 ? 'Voting period must be greater than 0' : '',
      threshold: !form.threshold || Number(form.threshold) <= 0 ? 'Threshold must be greater than 0' : '',
      description: !hasQuillContent(form.description) ? 'Description is required' : '',
      supportLabel: !form.supportLabel ? 'Support label is required' : '',
      rejectLabel: !form.rejectLabel ? 'Reject label is required' : '',
      abstainLabel: showAbstainChoice && !form.abstainLabel ? 'Abstain label is required' : '',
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
        abstainLabel: showAbstainChoice ? form.abstainLabel : '',
      };

      await createProposal(proposalData);

      setNotifData({
        type: "success",
        title: "Proposal Submission Success",
        description: "Your proposal has been submitted successfully."
      });
      setProposalData({
        image: propertyInfo?.medias?.[0]?.url || "/images/summer-breeze-resort.png",
        title: form.title || 'Proposal Title',
        submitter: state.user?.name || '',
        votingPeriod: form.votingPeriod ? `${form?.votingPeriod || 0}` : '-',
        threshold: form.threshold ? `${form?.threshold || 0}` : '-',
      });
      setShowNotifModal(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Failed to create proposal:', error);
      setNotifData({
        type: "error",
        title: "Proposal Submission Failed",
        description: error?.response?.data?.message + ", Please contact us for guidance." || error?.message + ", Please contact us for guidance." || "Something went wrong, Please contact us for guidance."
      });
      setShowNotifModal(true);
    }
  };

  return (
    <div className="container mx-auto py-8 flex flex-col lg:flex-row gap-8 max-md:gap-0">
      <div className="flex-1 w-full">
        <button
          onClick={() => router.back()}
          className="max-md:ml-4 flex items-center text-black mb-4 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
        >
          <FaArrowLeft />
          <span className="ml-2.25 font-semibold">Back</span>
        </button>
        {/* Card Property Info */}
        {loading ? (
          <div className="bg-white rounded-xl shadow p-4 mb-6">
            <div className="animate-pulse">
              <div className="flex gap-4 items-center mb-4">
                <div className="w-24 h-20 bg-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        ) : propertyInfo ? (
          <div className="bg-white rounded-xl shadow p-4 mb-6">
            <div className="flex max-md:flex-col gap-4 items-center mb-4">
              <Image
                src={propertyInfo.medias?.[0]?.url || '/images/villa.jpg'}
                alt="property"
                className="max-md:w-full max-md:h-auto w-24 h-20 object-cover rounded-lg"
                width={96}
                height={80}
              />
              <div className='max-md:w-full'>
                <div className="font-semibold text-lg">{propertyInfo.name}</div>
                <div className="text-xs text-gray-500 mb-4">
                  {toTitleCaseLocation(propertyInfo.city?.name)}, {toTitleCaseLocation(propertyInfo.country?.name)} | {propertyInfo.leaseType === 1 ? 'Freehold' : 'Leasehold'}
                </div>
                <div className="flex justify-between max-md:justify-start text-xs text-gray-700 bg-[#F7F9FB] gap-3 py-2 px-3 rounded-lg">
                  <div className="border-r border-[#D9DFDF] pr-3">
                    <div className="font-bold">Value</div>
                    <div>${formatNumber(propertyInfo.value)}</div>
                  </div>
                  <div className='border-r border-[#D9DFDF] pr-3'>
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
          <div className="bg-white rounded-xl shadow p-4 mb-6">
            <div className="text-center text-gray-500">Property not found</div>
          </div>
        )}
        {/* Proposal Form */}
        <form className="bg-white rounded-xl shadow p-6" onSubmit={handleSubmit}>
          <h2 className="text-xl font-semibold mb-4">New Proposal</h2>
          {/* Proposal Title */}
          <div className={`border rounded-lg px-4 py-2 mb-4 bg-white ${errors.title ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
            <Label className="text-[#6D6D6D] text-xs" htmlFor="title">Proposal Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Input Proposal Title"
              value={form.title}
              onChange={handleInputChange}
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
            />
          </div>
          {errors.title && <p className="text-sm text-red-500 mt-1 mb-2">{errors.title}</p>}
          {/* Voting Period & Threshold */}
          <div className="mb-4 flex flex-col gap-4">
            {/* Voting Period */}
            <div className={`border rounded-lg px-4 py-2 bg-white flex items-center gap-4 ${errors.votingPeriod ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
              <div className="w-full flex-1">
                <Label className="text-[#6D6D6D] text-xs" htmlFor="votingPeriod">Voting Period (Days)</Label>
                <InputNumber
                  id="votingPeriod"
                  name="votingPeriod"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.votingPeriod || 0)))}
                  onChange={e => handleNumberChange('votingPeriod', e.target.value)}
                  min={1}
                  className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                />
              </div>
              <div className="flex flex-col justify-center gap-[3px]">
                <button
                  type="button"
                  className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                  onClick={() => handleNumberChange('votingPeriod', String(Number(form.votingPeriod || 0) + 1))}
                >
                  <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
                </button>
                <button
                  type="button"
                  className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                  onClick={() => handleNumberChange('votingPeriod', String(Math.max(1, Number(form.votingPeriod || 1) - 1)))}
                >
                  <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
                </button>
              </div>
            </div>
            {errors.votingPeriod && <p className="text-sm text-red-500 mt-1 mb-2">{errors.votingPeriod}</p>}
            {/* Threshold */}
            <div className={`border rounded-lg px-4 py-2 bg-white flex items-center gap-4 ${errors.threshold ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
              <div className="w-full flex-1">
                <Label className="text-[#6D6D6D] text-xs" htmlFor="threshold">Threshold (Token)</Label>
                <InputNumber
                  id="threshold"
                  name="threshold"
                  placeholder="0"
                  value={formatNumber(parseFormattedNumber(String(form.threshold || 0)))}
                  onChange={e => handleNumberChange('threshold', e.target.value)}
                  min={1}
                  className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                />
              </div>
              <div className="flex flex-col justify-center gap-[3px]">
                <button
                  type="button"
                  className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                  onClick={() => handleNumberChange('threshold', String(Number(form.threshold || 0) + 1))}
                >
                  <IoIosArrowUp className="w-4 h-4 text-[#6D6D6D]" />
                </button>
                <button
                  type="button"
                  className="w-full bg-[#F7F9FB] cursor-pointer px-[14px] py-[1.75px]"
                  onClick={() => handleNumberChange('threshold', String(Math.max(1, Number(form.threshold || 1) - 1)))}
                >
                  <IoIosArrowDown className="w-4 h-4 text-[#6D6D6D]" />
                </button>
              </div>
            </div>
            {errors.threshold && <p className="text-sm text-red-500 mt-1 mb-2">{errors.threshold}</p>}
          </div>
          {/* Proposal Description */}
          <div className={`border rounded-lg px-4 py-2 mb-4 bg-white ${errors.description ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
            <Label className="text-[#6D6D6D] text-xs" htmlFor="description">Description</Label>
            <QuillTextEditor
              value={form.description}
              onChange={handleDescriptionChange}
              placeholder="Input Proposal Description"
              className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
              error={!!errors.description}
            />
          </div>
          {errors.description && <p className="text-sm text-red-500 mt-1 mb-2">{errors.description}</p>}
          {/* Proposal Choices */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <Label className="text-[#222] text-lg font-semibold" htmlFor="choices">Voting Choices</Label>
            </div>
            <div className="flex flex-col gap-4">
              {/* Support Choice */}
              <div className="bg-[#F2F2F280] rounded-xl p-3 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-xs text-[#222]">Choice 1 - Support</span>
                </div>
                <div className={`border rounded-lg px-4 py-2 mb-4 bg-white ${errors.supportLabel ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
                  <Label className="text-[#6D6D6D] text-xs mb-1" htmlFor="supportLabel">Support Label</Label>
                  <Input
                    id="supportLabel"
                    name="supportLabel"
                    placeholder="Input support label"
                    value={form.supportLabel}
                    onChange={handleInputChange}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  />
                </div>
              </div>
              {errors.supportLabel && <p className="text-sm text-red-500 mt-1 mb-2">{errors.supportLabel}</p>}
              
              {/* Reject Choice */}
              <div className="bg-[#F2F2F280] rounded-xl p-3 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-xs text-[#222]">Choice 2 - Reject</span>
                </div>
                <div className={`border rounded-lg px-4 py-2 mb-4 bg-white ${errors.rejectLabel ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
                  <Label className="text-[#6D6D6D] text-xs mb-1" htmlFor="rejectLabel">Reject Label</Label>
                  <Input
                    id="rejectLabel"
                    name="rejectLabel"
                    placeholder="Input reject label"
                    value={form.rejectLabel}
                    onChange={handleInputChange}
                    className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                  />
                </div>
              </div>
              {errors.rejectLabel && <p className="text-sm text-red-500 mt-1 mb-2">{errors.rejectLabel}</p>}
              
              {/* Abstain Choice - Hidden initially */}
              {showAbstainChoice && (
                <>
                  <div className="bg-[#F2F2F280] rounded-xl p-3 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-xs text-[#222]">Choice 3 - Abstain</span>
                    </div>
                    <div className={`border rounded-lg px-4 py-2 mb-4 bg-white ${errors.abstainLabel ? 'border-red-500' : 'border-[#D9DFDF]'}`}> 
                      <Label className="text-[#6D6D6D] text-xs mb-1" htmlFor="abstainLabel">Abstain Label</Label>
                      <Input
                        id="abstainLabel"
                        name="abstainLabel"
                        placeholder="Input abstain label"
                        value={form.abstainLabel}
                        onChange={handleInputChange}
                        className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                      />
                    </div>
                  </div>
                  {errors.abstainLabel && <p className="text-sm text-red-500 mt-1 mb-2">{errors.abstainLabel}</p>}
                </>
              )}
            </div>
            
            {/* Add Choice Button - Only show if abstain choice is not visible */}
            {!showAbstainChoice && (
              <button
                type="button"
                className="mt-4 flex items-center justify-center gap-2 border border-[#00272C] text-[#00272C] px-4 py-2 rounded-xl font-semibold w-full hover:bg-[#F7F9FB] transition cursor-pointer"
                onClick={() => setShowAbstainChoice(true)}
              >
                <span className="text-xl font-bold">+</span> Add Choice
              </button>
            )}
          </div>
        </form>
      </div>
      {/* Right: Summary & Submit */}
      <div className="lg:w-1/3 w-full mt-6 lg:mt-0 max-md:mb-8">
        <div className="bg-white rounded-xl shadow p-6 sticky top-8">
          <div className="mb-4">
            <div className="text-sm text-gray-500">Ownership Token</div>
            <div className="text-2xl font-bold mb-2">{portfolioItem?.amount || 0} Ownership Token</div>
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
          <button
            className="w-full bg-[#00272C] text-white py-3 rounded-xl font-semibold mt-4 cursor-pointer"
            onClick={handleSubmit}
          >
            Submit Proposal
          </button>
        </div>
      </div>

      <ModalConfirmProposal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleConfirmSubmit}
        image={propertyInfo?.medias?.[0]?.url || "/images/summer-breeze-resort.png"}
        title={form.title || 'Proposal Title'}
        submitter={state.user?.name || ''}
        votingPeriod={form.votingPeriod ? `${formatNumber(parseFormattedNumber(String(form.votingPeriod || 0)))} Days` : '-'}
        threshold={form.threshold ? `${formatNumber(parseFormattedNumber(String(form.threshold || 0)))} Token` : '-'}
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
