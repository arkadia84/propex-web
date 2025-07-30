"use client";
import React, { useEffect, useState, useRef } from "react";
import ImageGallery from "@/app/_components/property/ImageGallery";
import { FaBed, FaBath, FaGlobe } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaArrowLeft } from "react-icons/fa6";
import { FiExternalLink, FiUsers } from "react-icons/fi";
import { useParams, useRouter } from "next/navigation";
import { IoIosArrowDown } from "react-icons/io";
import { AiOutlineTag } from "react-icons/ai";
import Image from "next/image";
import dynamic from "next/dynamic";
import SectionPerks from "@/app/_components/property/SectionPerks";
import SectionContacts from "@/app/_components/property/SectionContacts";
import SectionDocuments from "@/app/_components/property/SectionDocuments";
import PropertyExtraContent from "@/app/_components/property/SectionLinks";
import SectionRecommendation from "@/app/_components/property/SectionRecommendation";
import SectionFaq from "@/app/_components/property/SectionFaq";
import ModalBuyToken from "@/app/_components/property/ModalBuyToken";
import { getDetailProperty } from "@/app/_services/property";
import { DataProperty, IDataBuyToken, LeaseType } from "@/app/_types/property";
import ModalProceedPayment from "@/app/_components/property/ModalProceedPayment";
import ModalNotif from "@/app/_components/property/ModalNotif";
import { IModalNotif } from "@/app/_types/modalNotif";
import Link from "next/link";
import { formatNumber, getPropertyType, parseFormattedNumber, safePercent, toTitleCaseLocation } from "@/app/_helpers";
import { useGlobalContext } from '@/app/_providers/GlobalContextProvider';
import ModalTermsAndConditions from "@/app/_components/register/ModalTermsAndConditions";

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), {
  ssr: false,
});

const TAB_LIST = [
  { key: "about", label: "About" },
  { key: "location", label: "Location" },
  { key: "contacts", label: "Contacts" },
  { key: "documents", label: "Documents" },
  { key: "links", label: "Links" },
  { key: "perks", label: "Perks" },
  { key: "recommendation", label: "Recommendation" },
];

const PropertyPage = () => {
  const router = useRouter();
  const { id } = useParams();
  const { state } = useGlobalContext();

  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false);
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false);
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [property, setProperty] = useState<DataProperty | undefined>();
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>({
    tokenCount: 0,
    price: 0,
    shares: 0
  });
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token",
  });
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("about");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [visibleModalTermsAndConditions, setVisibleModalTermsAndConditions] = useState(false);

  // Section refs
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const paragraphRef = useRef<HTMLDivElement | null>(null);
  const locationRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const documentsRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const perksRef = useRef<HTMLDivElement | null>(null);
  const recommendationRef = useRef<HTMLDivElement | null>(null);

  // Map tab key to ref
  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    about: aboutRef,
    location: locationRef,
    contacts: contactsRef,
    documents: documentsRef,
    links: linksRef,
    perks: perksRef,
    recommendation: recommendationRef,
  };

  // Scroll to section on tab click
  const handleTabClick = (key: string) => {
    setActiveTab(key);
    const ref = sectionRefs[key];
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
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
      const visible = offsets.filter((o) => o.top < 120);
      if (visible.length > 0) {
        setActiveTab(visible[visible.length - 1].key);
      } else {
        setActiveTab(TAB_LIST[0].key);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    getDetailProperty(id as string)
      .then((res) => {
        setProperty(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, [id]);

  useEffect(() => {
    const el = paragraphRef.current;
    if (el) {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      const maxLines = 2;
      const maxHeight = lineHeight * maxLines;
      if (el.scrollHeight > maxHeight) {
        setIsOverflowing(true);
      }
    }
  }, [property?.description]);

  useEffect(() => {
    if (!property) return;
  }, [dataBuyToken])
  

  if (!state.user) return null;

  if (!isMounted) return null;

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1120px] rounded-lg bg-[#FFFFFF33] p-6">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="mb-4 flex cursor-pointer items-center rounded-xl border border-[#D9DFDF] px-[15px] py-[6.5px] text-sm text-black"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        {/* Image Gallery */}
        <ImageGallery photos={(property?.medias ?? []).map((media) => media.url)} />

        <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-8 md:flex-row">
          {/* Left/Main Content */}
          <div className="max-w-[614px] flex-1">
            {/* Title & Info */}
            <h1 className="mb-1 text-2xl font-bold">{property?.name}</h1>
            <div className="mb-3 text-sm text-[#6D6D6D]">
              {getPropertyType(property?.type || 0)} in {toTitleCaseLocation(property?.city?.name || '')}, {toTitleCaseLocation(property?.country?.name || '')} |{" "}
              {property?.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div className="flex gap-2">
                <span className="flex h-8 items-center gap-2 rounded-lg bg-[#F5F5F4] px-3 py-1 text-xs">
                  <FaBed className="text-[#00272C]" /> {formatNumber(parseFormattedNumber(String(property?.bedroomCount || 0)))} Bedroom
                </span>
                <span className="flex h-8 items-center gap-2 rounded-lg bg-[#F5F5F4] px-3 py-1 text-xs">
                  <FaBath className="text-[#00272C]" /> {formatNumber(parseFormattedNumber(String(property?.bathroomCount || 0)))} Bathroom
                </span>
                <span className="flex h-8 items-center gap-2 rounded-lg bg-[#F5F5F4] px-3 py-1 text-xs">
                  <PiRuler className="text-[#00272C]" /> {formatNumber(parseFormattedNumber(String(property?.landArea || 0)))} m²
                </span>
              </div>
              <div className="flex gap-2">
              {
                property?.airbnbListingLink ? (
                  <>
                    <Link
                      href={property?.airbnbListingLink || ""}
                      target="_blank"
                      className="font-openSans flex items-center gap-2 rounded-xl border border-[#D9DFDF] px-4 py-[9px] text-sm font-semibold"
                    >
                      <FaGlobe /> Website Link <FiExternalLink />
                    </Link>
                  </>
                ) : null
              }
              <Link
                href={"/dao/" + (id as string)}
                className="font-openSans flex items-center gap-2 rounded-xl border border-[#D9DFDF] px-4 py-[9px] text-sm font-semibold"
              >
                View DAO
              </Link>
              </div>
            </div>
            {/* Tabs */}
            <div className="mb-6 flex w-full max-w-full gap-6 overflow-x-auto border-b border-[#E7E7E7] text-sm font-semibold">
              {TAB_LIST.map((tab) => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "cursor-pointer border-b-2 border-[#00272C] pb-2 text-[#00272C]"
                      : "cursor-pointer pb-2 text-[#6D6D6D]"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* About Section */}
            <div ref={aboutRef} className="mb-6 scroll-mt-32 border-b border-[#D9DFDF] pb-6">
              <h2 className="mb-4 text-lg font-semibold">About the property</h2>
              <p
                ref={paragraphRef}
                className={`mb-4 text-sm text-[#222] ${!showFullDescription ? 'line-clamp-3' : ''}`}
                style={
                  !showFullDescription
                    ? {
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }
                    : {}
                }
              >
                {property?.description}
              </p>

              {isOverflowing && (
                <button
                  className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#00272C]"
                  onClick={() => setShowFullDescription((prev) => !prev)}
                >
                  {showFullDescription ? 'View less' : 'View more'}
                  <IoIosArrowDown
                    style={{
                      transform: showFullDescription ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s',
                    }}
                  />
                </button>
              )}
            </div>
            {/* Purchase card mobile */}
            <div className="w-full mb-6 flex-shrink-0 lg:hidden border-b border-[#D9DFDF] pb-6">
              <div className="relative rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
                <div className="mb-2 text-sm text-[#6D6D6D]">Ownership Token Price</div>
                <div className="mb-4 flex items-center gap-2">
                  <Image
                    src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                    alt="USDC"
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                  <span className="text-2xl font-bold">{formatNumber(property?.tokenPrice || 0)} USDC</span>
                </div>
                <div className="mb-4 flex justify-between text-xs text-[#6D6D6D]">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      <span>Value</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-[#222]">
                      <AiOutlineTag size={14} />${formatNumber(property?.value || 0)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      <span>Members</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-[#222]">
                      <FiUsers />
                      {property?.totalInvestors}
                    </div>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="mb-2 flex justify-between text-xs text-[#6D6D6D]">
                    <span>Total Raised</span>
                    <span>
                      {safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E7E7E7]">
                    <div
                      className="h-2 rounded-full bg-[#00272C]"
                      style={{
                        width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="mb-4 flex flex-col gap-3 rounded-lg bg-[#F7F9FB] p-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#222222]">Remaining</span>
                    <span className="font-semibold text-[#222]">
                      {property?.tokenPurchased}/{property?.tokenTotal} Token
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#222222]">Min. Purchase</span>
                    <span className="font-semibold text-[#222]">{property?.minPurchase} Token</span>
                  </div>
                </div>
                <div className="mb-4 rounded-lg bg-[#F7F9FB] p-3 text-center text-xs text-[#222222]">
                  Co-own this property and enjoy access rights like personal stays or voting on
                  usage
                </div>
                <button
                  onClick={() => {
                    if (property?.tokenPurchased !== property?.tokenTotal) {
                      setVisibleModalBuyToken(true)
                    }
                  }}
                  disabled={property?.tokenPurchased === property?.tokenTotal}
                  className="w-full cursor-pointer rounded-lg bg-[#00272C] py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {property?.tokenPurchased === property?.tokenTotal ? "Sold Out" : "Purchase"}
                </button>
              </div>
            </div>
            {/* Location Section */}
            <div ref={locationRef} className="mb-4 scroll-mt-32">
              <h2 className="mb-4 text-lg font-semibold">Location</h2>
              <div className="mb-4 h-[240px] w-full overflow-hidden rounded-xl border border-[#E7E7E7]">
                <MapBoxLocation lng={property?.longitude || 0} lat={property?.latitude || 0} />
              </div>
              <div className="text-sm text-[#6D6D6D]">{property?.address}</div>
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={perksRef} className="scroll-mt-32">
              <SectionPerks perks={property?.perks || []} />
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
              <SectionDocuments documents={property?.documents || []} />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={linksRef} className="scroll-mt-32">
              <PropertyExtraContent
                links={property?.links?.filter((link) => link.url) || []}
                marketDatas={property?.marketDatas || []}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={recommendationRef} className="scroll-mt-32">
              <SectionRecommendation propertyId={id as string} />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionFaq />
          </div>
          {/* Right/Sidebar */}
          <div className="w-full flex-shrink-0 max-lg:hidden md:w-[340px]">
            <div className="sticky top-8 z-10 relative rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
              <div className="mb-2 text-sm text-[#6D6D6D]">Ownership Token Price</div>
              <div className="mb-4 flex items-center gap-2">
                <Image
                  src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                  alt="USDC"
                  width={24}
                  height={24}
                  className="object-contain"
                />
                <span className="text-2xl font-bold">{formatNumber(property?.tokenPrice || 0)} USDC</span>
              </div>
              <div className="mb-4 flex justify-between text-xs text-[#6D6D6D]">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <span>Value</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-[#222]">
                    <AiOutlineTag size={14} />${formatNumber(property?.value || 0)}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <span>Members</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-[#222]">
                    <FiUsers />
                    {property?.totalInvestors}
                  </div>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="mb-2 flex justify-between text-xs text-[#6D6D6D]">
                  <span>Total Raised</span>
                  <span>
                    {safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E7E7E7]">
                  <div
                    className="h-2 rounded-full bg-[#00272C]"
                    style={{
                      width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div className="mb-4 flex flex-col gap-3 rounded-lg bg-[#F7F9FB] p-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#222222]">Remaining</span>
                  <span className="font-semibold text-[#222]">
                    {formatNumber(parseFormattedNumber(String(property?.tokenPurchased || 0)))}/{formatNumber(parseFormattedNumber(String(property?.tokenTotal || 0)))} Token
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#222222]">Min. Purchase</span>
                  <span className="font-semibold text-[#222]">{formatNumber(parseFormattedNumber(String(property?.minPurchase || 0)))} Token</span>
                </div>
              </div>
              <div className="mb-4 rounded-lg bg-[#F7F9FB] p-3 text-center text-xs text-[#222222]">
                Co-own this property and enjoy access rights like personal stays or voting on usage
              </div>
              <button
                onClick={() => {
                  if (property?.tokenPurchased !== property?.tokenTotal) {
                    setVisibleModalBuyToken(true)
                  }
                }}
                disabled={property?.tokenPurchased === property?.tokenTotal}
                className="w-full cursor-pointer rounded-lg bg-[#00272C] py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {property?.tokenPurchased === property?.tokenTotal ? "Sold Out" : "Purchase"}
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
        dataBuyToken={dataBuyToken}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        balance={Number(state?.user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0)}
      />
      <ModalBuyToken
        visible={visibleModalBuyToken}
        setVisible={setVisibleModalBuyToken}
        property={property as DataProperty}
        setDataBuyToken={setDataBuyToken}
        setVisibleModalProceedPayment={setVisibleModalProceedPayment}
        isInvestor={true}
        setVisibleModalTermsAndConditions={setVisibleModalTermsAndConditions}
      />
      <ModalProceedPayment
        visible={visibleModalProceedPayment}
        setVisible={setVisibleModalProceedPayment}
        property={property as DataProperty}
        dataBuyToken={dataBuyToken}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        balance={Number(state?.user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0)}
      />
      <ModalTermsAndConditions
        title="Terms and Conditions"
        isOpen={visibleModalTermsAndConditions}
        onClose={() => setVisibleModalTermsAndConditions(false)}
        email={state?.user?.email || ""}
        name={state?.user?.name || ""}
        userType="Buyer"
        setIsModalAccountCreatedOpen={setVisibleModalTermsAndConditions}
        showFooter={false}
        showProfile={false}
      />
    </div>
  );
};

export default PropertyPage;
