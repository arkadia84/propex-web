"use client"
import React, { useEffect, useState, useRef } from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import { FaBed, FaBath } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaAirbnb, FaArrowLeft } from "react-icons/fa6";
import { FiExternalLink, FiUsers } from "react-icons/fi";
import { useParams, useRouter } from 'next/navigation';
import { IoIosArrowDown } from 'react-icons/io';
import { AiOutlineTag } from 'react-icons/ai';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import SectionPerks from '@/app/_components/property/SectionPerks';
import SectionContacts from '@/app/_components/property/SectionContacts';
import SectionDocuments from '@/app/_components/property/SectionDocuments';
import PropertyExtraContent from '@/app/_components/property/SectionLinks';
import SectionRecommendation from '@/app/_components/property/SectionRecommendation';
import SectionFaq from '@/app/_components/property/SectionFaq';
import ModalBuyToken from '@/app/_components/property/ModalBuyToken';
import { getDetailProperty } from '@/app/_services/property';
import { DataProperty, IDataBuyToken, LeaseType, Media } from '@/app/_types/property';
import ModalProceedPayment from '@/app/_components/property/ModalProceedPayment';
import ModalNotif from '@/app/_components/property/ModalNotif';
import { IModalNotif } from '@/app/_types/modalNotif';

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), { ssr: false })

const TAB_LIST = [
  { key: 'about', label: 'About' },
  { key: 'location', label: 'Location' },
  { key: 'contacts', label: 'Contacts' },
  { key: 'documents', label: 'Documents' },
  { key: 'links', label: 'Links' },
  { key: 'financials', label: 'Financials' },
  { key: 'recommendation', label: 'Recommendation' },
];

const PropertyPage = () => {
  const router = useRouter()
  const { id } = useParams()

  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false)
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false)
  const [visibleModalNotif, setVisibleModalNotif] = useState(false)
  const [property, setProperty] = useState<DataProperty | undefined>()
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>()
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token"
  })
  const [isMounted, setIsMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('about');

  // Section refs
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const locationRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const documentsRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const financialsRef = useRef<HTMLDivElement | null>(null);
  const recommendationRef = useRef<HTMLDivElement | null>(null);

  // Map tab key to ref
  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    about: aboutRef,
    location: locationRef,
    contacts: contactsRef,
    documents: documentsRef,
    links: linksRef,
    financials: financialsRef,
    recommendation: recommendationRef,
  };

  // Scroll to section on tab click
  const handleTabClick = (key: string) => {
    setActiveTab(key);
    const ref = sectionRefs[key];
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Update active tab on scroll
  useEffect(() => {
    const handleScroll = () => {
      const offsets = TAB_LIST.map(({ key }) => {
        const ref = sectionRefs[key];
        if (ref && ref.current) {
          const rect = ref.current.getBoundingClientRect();
          return { key, top: rect.top };
        }
        return { key, top: Infinity };
      });
      // Find the last section whose top is less than 120px from the top (header height + margin)
      const visible = offsets.filter(o => o.top < 120);
      if (visible.length > 0) {
        setActiveTab(visible[visible.length - 1].key);
      } else {
        setActiveTab(TAB_LIST[0].key);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    getDetailProperty(id as string)
      .then((res) => {
        setProperty(res.data)
      })
      .catch((err) => {
        console.log(err)
      })
  }, [id])

  const extendToFive = (arr: Media[]) => {
    const length = arr.length;

    if (length > 1 && length < 5) {
      const result = [...arr];
      let i = 0;

      while (result.length < 5) {
        result.push(arr[i % length]);
        i++;
      }

      return result;
    }
    return arr;
  };

  if (!isMounted) return null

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
        <ImageGallery
          photos={extendToFive(property?.medias ?? []).map((media) => media.url)} />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 mt-6">
          {/* Left/Main Content */}
          <div className="flex-1 max-w-[614px]">
            {/* Title & Info */}
            <h1 className="text-2xl font-bold mb-1">{property?.name}</h1>
            <div className="text-[#6D6D6D] text-sm mb-3">
              House in {property?.city?.name}, {property?.country?.name} | {property?.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="flex justify-between items-end flex-wrap gap-2 mb-6">
              <div className='flex gap-2'>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBed className="text-[#00272C]" /> {property?.bedroomCount} Bedroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBath className="text-[#00272C]" /> {property?.bathroomCount} Bathroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <PiRuler className="text-[#00272C]" /> {property?.landArea} m²
                </span>
              </div>
              <span className="flex items-center gap-2 px-4 py-[9px] rounded-xl text-sm border border-[#D9DFDF] font-openSans font-semibold">
                <FaAirbnb className="text-[#FF5A5F]" /> Airbnb Listing <FiExternalLink />
              </span>
            </div>
            {/* Tabs */}
            <div className="flex gap-6 border-b border-[#E7E7E7] mb-6 text-sm font-semibold w-full max-w-full overflow-x-auto">
              {TAB_LIST.map(tab => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "pb-2 border-b-2 border-[#00272C] text-[#00272C] cursor-pointer"
                      : "pb-2 text-[#6D6D6D] cursor-pointer"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* About Section */}
            <div ref={aboutRef} className="mb-6 border-b border-[#D9DFDF] pb-6 scroll-mt-32">
              <h2 className="font-semibold mb-4 text-lg">About the property</h2>
              <p className="text-[#222] text-sm mb-4">
                {property?.description}
              </p>
              <button className="text-[#00272C] font-semibold mt-4 text-sm flex gap-2 items-center cursor-pointer">
                View more <IoIosArrowDown />
              </button>
            </div>
            {/* Location Section */}
            <div ref={locationRef} className="mb-4 scroll-mt-32">
              <h2 className="font-semibold mb-4 text-lg">Location</h2>
              <div className="rounded-xl overflow-hidden border border-[#E7E7E7] w-full h-[240px] mb-4">
                <MapBoxLocation lng={115.1731} lat={-8.8182} />
              </div>
              <div className="text-sm text-[#6D6D6D]">
                {property?.address}
              </div>
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={financialsRef} className="scroll-mt-32">
              <SectionPerks
                perks={property?.perks || []}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={contactsRef} className="scroll-mt-32">
              <SectionContacts
                realtorContact={property?.realtorContact || ""}
                notaryContact={property?.notaryContact || ""}
                propertyManagerContact={property?.propertyManagerContact || ""}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={documentsRef} className="scroll-mt-32">
              <SectionDocuments
                documents={property?.documents || []}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={linksRef} className="scroll-mt-32">
              <PropertyExtraContent
                links={property?.Links || []}
                marketDatas={property?.marketDatas || []}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={recommendationRef} className="scroll-mt-32">
              <SectionRecommendation />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionFaq />
          </div>
          {/* Right/Sidebar */}
          <div className="w-full md:w-[340px] flex-shrink-0">
            <div className="bg-white rounded-xl shadow-md p-6 border border-[#F2F2F280] relative">
              <div className="text-sm text-[#6D6D6D] mb-2">Ownership Token Price</div>
              <div className="flex items-center gap-2 mb-4">
                <Image
                  src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                  alt="USDC"
                  width={24}
                  height={24}
                  className="object-contain"
                />
                <span className="text-2xl font-bold">{property?.tokenPrice} USDC</span>
              </div>
              <div className="flex justify-between text-xs text-[#6D6D6D] mb-4">
                <div className='flex flex-col gap-1'>
                  <div className="flex items-center gap-1">
                    <span>Value</span>
                  </div>
                  <div className="font-semibold text-[#222] flex gap-1 items-center text-sm">
                    <AiOutlineTag size={14} />
                    ${property?.value?.toLocaleString()}
                  </div>
                </div>
                <div className='flex flex-col gap-1'>
                  <div className="flex items-center gap-1">
                    <span>Members</span>
                  </div>
                  <div className="font-semibold text-[#222] flex gap-1 items-center text-sm">
                    <FiUsers />
                    {property?.totalInvestors}
                  </div>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-[#6D6D6D] mb-2">
                  <span>Total Raised</span>
                  <span>{((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2)}%</span>
                </div>
                <div className="w-full h-2 bg-[#E7E7E7] rounded-full overflow-hidden">
                  <div className="h-2 bg-[#00272C] rounded-full" style={{ width: `${((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2)}%` }}></div>
                </div>
              </div>
              <div className='flex flex-col gap-3 mb-4 bg-[#F7F9FB] rounded-lg p-3'>
                <div className="flex justify-between text-xs">
                  <span className='text-[#222222]'>Remaining</span>
                  <span className="text-[#222] font-semibold">{property?.tokenPurchased}/{property?.tokenTotal} Token</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className='text-[#222222]'>Min. Purchase</span>
                  <span className="text-[#222] font-semibold">{property?.minPurchase} Token</span>
                </div>
              </div>
              <div className="text-xs text-[#222222] mb-4 bg-[#F7F9FB] rounded-lg p-3 text-center">
                Co-own this property and enjoy access rights like personal stays or voting on usage
              </div>
              <button
                onClick={() => setVisibleModalBuyToken(true)}
                className="w-full bg-[#00272C] text-white py-3 rounded-lg font-semibold text-sm cursor-pointer"
              >
                Buy Token
              </button>
            </div>
          </div>
        </div>
      </div>
      <ModalNotif
        isOpen={visibleModalNotif}
        onClose={setVisibleModalNotif}
        property={property as DataProperty}
        data={dataNotif}
      />
      <ModalBuyToken
        visible={visibleModalBuyToken}
        setVisible={setVisibleModalBuyToken}
        property={property as DataProperty}
        setDataBuyToken={setDataBuyToken}
        setVisibleModalProceedPayment={setVisibleModalProceedPayment}
      />
      <ModalProceedPayment
        visible={visibleModalProceedPayment}
        setVisible={setVisibleModalProceedPayment}
        property={property as DataProperty}
        dataBuyToken={dataBuyToken}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
      />
    </div>
  );
};

export default PropertyPage;
