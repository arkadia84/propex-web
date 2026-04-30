"use client";
import { ArrowLeftIcon, BathIcon, BedIcon, ChevronDownIcon, CopyIcon, ExternalLinkIcon, GlobeIcon, InfoIcon, PenIcon, PieChartIcon, SizeIcon, Wallet2Icon, WalletIcon, ClockIcon, WaitlistIcon, ComingSoonIcon } from "@/app/_components/Icons";
import ModalOwnershipModel from "@/app/_components/property-owner/payment/ModalOwnershipModel";
import ModalNotifFractionalize from "@/app/_components/property-owner/payment/ModalNotif";
import ImageGallery from "@/app/_components/property/ImageGallery";
import ModalBuyToken from "@/app/_components/property/ModalBuyToken";
import ModalNotif from "@/app/_components/property/ModalNotif";
import ModalProceedPayment from "@/app/_components/property/ModalProceedPayment";
import SectionContacts from "@/app/_components/property/SectionContacts";
import SectionDocuments from "@/app/_components/property/SectionDocuments";
// import SectionFaq from "@/app/_components/property/SectionFaq";
import PropertyExtraContent from "@/app/_components/property/SectionLinks";
import SectionPerks from "@/app/_components/property/SectionPerks";
import SectionPropertyPerformance from "@/app/_components/property/SectionPropertyPerformance";
import { QuillReadOnlyRenderer } from "@/app/_components/quill/QuillReadOnlyRenderer";
import {
  formatNumber,
  getPropertyType,
  parseFormattedNumber,
  toTitleCaseLocation,
} from "@/app/_helpers";
import { useClickOutside } from "@/app/_hooks/useClickOutside";
import { useUser } from "@/app/_providers/UserProvider";
import {
  createFractionalizeExecuteV2 as createFractionalizeExecute,
  createFractionalizeInquiry,
  duplicatePropertyOwnerListing,
  getPropertyOwnerById,
  upadePropertyStatus,
} from "@/app/_services/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import {
  DataProperty,
  FractionalizeType,
  IDataBuyToken,
  IRequestCreateFractionalizeInquiry,
  LeaseType,
  OfferType,
  PropertyStatus,
} from "@/app/_types/property";
import { quillContentToText } from "@/app/_utils/quillDeltaParser";
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import ModalConfirmation from "@/app/_components/property-owner/listings/ModalConfirmation";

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
  { key: "performance", label: "Performance" },
];

const RENT_ONLY_TAB_LIST = [
  { key: "about", label: "About" },
  { key: "location", label: "Location" },
  { key: "contacts", label: "Contacts" },
  { key: "documents", label: "Documents" },
];

const getStatusBadge = (status: number) => {
  switch (status) {
    case PropertyStatus.PENDING:
      return (
        <div className="rounded- inline-block rounded bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
          PENDING
        </div>
      );
    case PropertyStatus.APPROVED:
      return (
        <div className="inline-block rounded bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
          APPROVED
        </div>
      );
    case PropertyStatus.REJECTED:
      return (
        <div className="inline-block rounded bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
          REJECTED
        </div>
      );
    case PropertyStatus.PAID:
      return (
        <div className="inline-block rounded bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
          ACTIVE UNLISTED
        </div>
      );
    case PropertyStatus.PUBLISHED:
      return (
        <div className="inline-block rounded bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
          ACTIVE LISTED
        </div>
      );
    case PropertyStatus.REFUNDED:
      return (
        <div className="inline-block rounded bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
          REFUNDED
        </div>
      );
    default:
      return null;
  }
};

function InfoMinimumRaised() {
  const [isOpen, setIsOpen] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);
  useClickOutside(infoRef, () => setIsOpen(false));
  return (
    <div className="relative flex items-center justify-center">
      <button className="text-foreground cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <InfoIcon />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            ref={infoRef}
            className="bg-background-100 absolute top-full z-50 mt-2 w-[247px] max-w-[247px] rounded-lg border border-[#E4E4E4] px-3 py-2"
          >
            <svg
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute bottom-full left-1/2 -mb-px -translate-x-1/2 rotate-180"
            >
              <path
                d="M6.43262 9.25C6.24013 9.5831 5.75987 9.5831 5.56738 9.25L1.23731 1.75C1.04486 1.41667 1.28502 0.999999 1.66992 0.999999L10.3301 1C10.715 1 10.9551 1.41667 10.7627 1.75L6.43262 9.25Z"
                fill="#F5F5F4"
                stroke="#E4E4E4"
              />
            </svg>
            <div className="border-background-100 absolute bottom-full left-1/2 z-10 -mb-px w-[8.5px] -translate-x-1/2 rotate-180 border-b-2" />

            <p className="font-openSans font-regular text-foreground text-center text-[10px] leading-[135%]">
              Minimum Target: is the minimum amount of funds required for the sale to be valid. If
              this amount isn&apos;t met before the deadline, all contributors will be refunded
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const PropertyPage = () => {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useUser();

  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false);
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false);
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [property, setProperty] = useState<DataProperty | undefined>();
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>({
    tokenCount: 0,
    price: 0,
    shares: 0,
  });
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token",
  });
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("about");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [currentImage, setCurrentImage] = useState(1);

  // Section refs
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const locationRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const documentsRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const perksRef = useRef<HTMLDivElement | null>(null);
  const performanceRef = useRef<HTMLDivElement | null>(null);

  // Map tab key to ref
  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    about: aboutRef,
    location: locationRef,
    contacts: contactsRef,
    documents: documentsRef,
    links: linksRef,
    perks: perksRef,
  };

  // Get plain text from Quill content for length checking
  const descriptionText = React.useMemo(() => {
    if (!property?.description) return "";
    return quillContentToText(property.description);
  }, [property?.description]);

  // Check if description needs "View more" button
  const needsViewMore = React.useMemo(() => {
    return descriptionText.length > 150; // Show "View more" if text is longer than 150 characters
  }, [descriptionText]);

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
      const tabs = property?.offerType === OfferType.RENT ? RENT_ONLY_TAB_LIST : TAB_LIST;
      const offsets = tabs.map(({ key }) => {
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
        setActiveTab(tabs[0].key);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    getPropertyOwnerById(id as string)
      .then((res) => {
        setProperty(res.data as unknown as DataProperty);
      })
      .catch((err) => { });
  }, [id]);

  useEffect(() => {
    if (!property) return;
  }, [dataBuyToken]);

  const [isModalFractionalizeOpen, setIsModalFractionalizeOpen] = useState(false);
  const [isLoadingFractionalize, setIsLoadingFractionalize] = useState(false);
  const [modalNotifData, setModalNotifData] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token",
  });
  const [isModalNotifOpen, setIsModalNotifOpen] = useState(false);
  const [isDuplicateConfirmOpen, setIsDuplicateConfirmOpen] = useState(false);

  const { mutate: duplicateProperty, isPending: isDuplicatingProperty } = useMutation({
    mutationFn: (propertyId: string) => duplicatePropertyOwnerListing(propertyId),
    onSuccess: (res) => {
      const duplicatedId = res?.data?.id;
      if (!duplicatedId) {
        toast.error("Duplicate succeeded but property ID was not returned");
        return;
      }
      setIsDuplicateConfirmOpen(false);
      toast.success("Property duplicated successfully");
      router.push(`/property-owner/listings/edit/${duplicatedId}`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to duplicate property");
    },
  });

  const handleOpenFractionalize = async () => {
    setIsModalFractionalizeOpen(true);
  };

  const handleFractionalize = async (type: number) => {
    setIsLoadingFractionalize(true);
    try {
      // setIsModalFractionalizeOpen(false);
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction:
          type === 1
            ? FractionalizeType.FRACTIONALIZE_1
            : type === 10
              ? FractionalizeType.FRACTIONALIZE_10
              : type === 100
                ? FractionalizeType.FRACTIONALIZE_100
                : FractionalizeType.FRACTIONALIZE_1000,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsModalFractionalizeOpen(false);
      setIsLoadingFractionalize(false);
    }
  };

  const handleComingSoon = async (isComingSoon: boolean) => {
    if (!property) return;

    try {
      await upadePropertyStatus(property?.id.toString(), isComingSoon);
      toast.success(
        isComingSoon
          ? "Success set property as coming soon"
          : "Success unset property as coming soon"
      );
      // Refresh property data
      getPropertyOwnerById(id as string)
        .then((res) => {
          setProperty(res.data as unknown as DataProperty);
        })
        .catch((err) => { });
    } catch (error) {
      console.error(error);
      toast.error("Failed to set/unset coming soon property");
    }
  };

  const handleSingleOwnership = async () => {
    setIsLoadingFractionalize(true);
    try {
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction: FractionalizeType.FRACTIONALIZE_1,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsLoadingFractionalize(false);
      setIsModalFractionalizeOpen(false);
    }
  };

  if (!user) return null;

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-white w-full relative">
      {/* Content */}
      <div className="mx-auto max-w-[1120px] rounded-lg bg-[#FFFFFF33] md:p-6 z-0 md:pb-28">
        {/* Header */}
        <div className="hidden pt-6 md:block">
          <BackButton />
        </div>

        {/* Image Gallery */}
        <section>
          {/* MOBILE HERO IMAGE GALLERY */}
          <div className="relative w-full lg:hidden">
            {(property?.owner?.isPartner === true || property?.owner?.isPartner === false) && (
              <>
                <Image
                  src={property?.owner?.profilePicture || ""}
                  alt={property?.owner?.name || ""}
                  width={100}
                  height={100}
                  className="absolute z-20 h-8 w-8 min-w-8 rounded-full object-cover shadow-md max-md:top-6 max-md:right-6 md:top-4 md:left-4"
                />
              </>
            )}
            <ImageGallery
              photos={(property?.medias ?? []).map((m) => m.url)}
              useMobileHero={true}
              onIndexChange={(i) => setCurrentImage(i + 1)}
              BackButtonSlot={<BackButton />}
            />

            {/* INDEX INDICATOR */}
            <div className="absolute right-3 bottom-6 z-20 rounded-full bg-[#00000080] px-3 py-1 text-xs font-semibold text-white">
              {currentImage}/{property?.medias?.length || 0}
            </div>
          </div>

          {/* DESKTOP VERSION  */}
          <div className="relative hidden lg:block">
            {(property?.owner?.isPartner === true || property?.owner?.isPartner === false) && (
              <>
                <Image
                  src={property?.owner?.profilePicture || ""}
                  alt={property?.owner?.name || ""}
                  width={100}
                  height={100}
                  className="absolute top-4 left-4 z-20 h-12 w-12 min-w-12 rounded-full object-cover shadow-md"
                />
              </>
            )}
            <ImageGallery
              photos={(property?.medias ?? []).map((m) => m.url)}
              useMobileHero={false}
            />
          </div>
        </section>

        <div className="relative z-30 mx-auto -mt-4 grid max-w-6xl grid-cols-1 gap-8 rounded-2xl bg-white p-6 lg:mt-6 lg:max-w-6xl lg:grid-cols-3 lg:bg-[#FFFFFF33] lg:p-0">
          {/* Left/Main Content */}
          <div className="w-full lg:col-span-2 mb-12">
            {/* Title & Info */}
            <h1 className="mb-1 text-2xl font-bold">{property?.name}</h1>
            <div className="text-secondary mb-3 text-sm">
              {getPropertyType(property?.type || 0)} in{" "}
              {toTitleCaseLocation(property?.city?.name || "")},{" "}
              {toTitleCaseLocation(property?.country?.name || "")} |{" "}
              {property?.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div className="flex gap-2">
                <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                  <BedIcon className="text-primary" />{" "}
                  {formatNumber(parseFormattedNumber(String(property?.bedroomCount || 0)))} Bedroom
                </span>
                <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                  <BathIcon className="text-primary" />{" "}
                  {formatNumber(parseFormattedNumber(String(property?.bathroomCount || 0)))}{" "}
                  Bathroom
                </span>
                <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                  <SizeIcon className="text-primary" />{" "}
                  {formatNumber(parseFormattedNumber(String(property?.landArea || 0)))} m²
                </span>
              </div>
              <div className="flex gap-2">
                {property?.airbnbListingLink ? (
                  <>
                    <Link
                      href={property?.airbnbListingLink || ""}
                      target="_blank"
                      className="font-openSans border-border flex items-center gap-2 rounded-xl border px-4 py-[9px] text-sm font-semibold"
                    >
                      <GlobeIcon /> Website Link <ExternalLinkIcon />
                    </Link>
                  </>
                ) : null}
              </div>
            </div>
            {/* Tabs */}
            <div className="border-border-200 mb-6 flex w-full max-w-full gap-6 overflow-x-auto border-b text-sm font-semibold">
              {property?.offerType === OfferType.RENT ? RENT_ONLY_TAB_LIST.map((tab) => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "border-foreground text-foreground cursor-pointer border-b-2 pb-2"
                      : "text-secondary cursor-pointer pb-2"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              )) : TAB_LIST.map((tab) => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "border-foreground text-foreground cursor-pointer border-b-2 pb-2"
                      : "text-secondary cursor-pointer pb-2"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* About Section */}
            <div ref={aboutRef} className="border-border relative mb-6 scroll-mt-32 border-b pb-6">
              <h2 className="mb-4 text-lg font-semibold">About the property</h2>
              <motion.div
                initial={false}
                animate={{
                  maxHeight: !showFullDescription && needsViewMore ? "88px" : "2000px",
                }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <QuillReadOnlyRenderer
                  value={property?.description || ""}
                  className="text-foreground mb-4 text-sm"
                />
              </motion.div>
              {needsViewMore && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  className="text-primary absolute right-0 bottom-0 left-0 flex w-full cursor-pointer items-center justify-center gap-2 pt-10 pb-4 text-sm font-semibold"
                  style={{
                    background: !showFullDescription
                      ? `linear-gradient(180deg,rgba(0, 0, 0, 0) 0%, rgba(255, 255, 255, 1) 50%)`
                      : "transparent",
                  }}
                  onClick={() => setShowFullDescription((prev) => !prev)}
                >
                  {showFullDescription ? "View less" : "View more"}
                  <ChevronDownIcon
                    style={{
                      transform: showFullDescription ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s",
                    }}
                  />
                </motion.div>
              )}
            </div>
            {/* Purchase card mobile */}
            <div className="border-border mb-6 w-full flex-shrink-0 border-b pb-6 lg:hidden">
              {property?.status === PropertyStatus.PUBLISHED && (
                <div className="relative rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
                  <div className="text-secondary mb-2 text-sm">Ownership Token Price</div>
                  <div className="mb-4 flex items-center gap-2">
                    <Image
                      src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                      alt="USDC"
                      width={24}
                      height={24}
                      className="object-contain"
                    />
                    <span className="text-2xl font-bold">
                      {formatNumber(property?.tokenPrice || 0)} USDC
                    </span>
                  </div>
                  <div className="bg-background-200 flex flex-col gap-3 rounded-lg p-3">
                    <div className="flex justify-between text-xs">
                      <div className="text-foreground flex items-center gap-2">
                        Minimum Raised <InfoMinimumRaised />
                      </div>
                      <span className="text-foreground font-semibold">
                        ${formatNumber(parseFormattedNumber(String(property?.minimumRaise || 0)))}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-foreground">End Date</span>
                      <span className="text-foreground font-semibold">
                        {property?.publishedAt && property?.financingDuration
                          ? new Date(
                            new Date(property?.publishedAt).getTime() +
                            property?.financingDuration * 24 * 60 * 60 * 1000
                          ).toLocaleDateString("en-GB", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })
                          : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-foreground">Value</span>
                      <span className="text-foreground font-semibold">
                        $ {formatNumber(property?.value || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-foreground">Fundraising Duration</span>
                      <span className="text-foreground font-semibold">
                        {formatNumber(parseFormattedNumber(String(property?.leaseDuration || 0)))}{" "}
                        Days
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {/* Location Section */}
            {property?.longitude && property?.latitude && (
              <>
                <div ref={locationRef} className="mb-4 scroll-mt-32">
                  <h2 className="mb-4 text-lg font-semibold">Location</h2>
                  <div className="border-border-200 mb-4 h-[240px] w-full overflow-hidden rounded-xl border">
                    <MapBoxLocation lng={property?.longitude || 0} lat={property?.latitude || 0} />
                  </div>
                  <div className="text-secondary text-sm">{property?.address}</div>
                </div>
              </>
            )}

            {property?.offerType !== OfferType.RENT && (
              <>
                <hr className="border-border-200 my-6" />

                <div ref={perksRef} className="scroll-mt-32">
                  <SectionPerks perks={property?.perks || []} />
                </div>

                <hr className="border-border-200 my-6" />

                <div ref={performanceRef} className="scroll-mt-32">
                  <SectionPropertyPerformance
                    propertyPerformance={{
                      averageDailyRate: property?.averageDailyRate || 0,
                      occupanceRate: property?.occupanceRate || 0,
                      pastAPY: property?.pastAPY || 0,
                      grossRentalIncome: property?.grossRentalIncome || 0,
                      netOperatingIncome: property?.netOperatingIncome || 0,
                      expensesAnnual: property?.expensesAnnual || 0,
                    }}
                  />
                </div>
              </>
            )}

            <hr className="border-border-200 my-6" />

            <div ref={contactsRef} className="scroll-mt-32">
              <SectionContacts
                realtorContact={property?.realtorContact || ""}
                notaryContact={property?.notaryContact || ""}
                propertyManagerContact={property?.propertyManagerContact || ""}
              />
            </div>

            <hr className="border-border-200 my-6" />

            <div ref={documentsRef} className="scroll-mt-32">
              <SectionDocuments documents={property?.documents || []} />
            </div>

            {property?.offerType !== OfferType.RENT && (
              <>
                <hr className="border-border-200 my-6" />

                <div ref={linksRef} className="scroll-mt-32">
                  <PropertyExtraContent
                    links={property?.links?.filter((link) => link.url) || []}
                    marketDatas={property?.marketDatas || []}
                  />
                </div>
              </>
            )}
          </div>
          {/* Right/Sidebar */}
          <div className="w-full max-lg:hidden">
            {property?.status === PropertyStatus.PUBLISHED && property?.offerType !== OfferType.RENT && (
              <div className="sticky top-8 z-10 rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
                <div className="text-secondary mb-2 flex items-center justify-between text-sm">
                  <span>Ownership Token Price</span>
                </div>
                <div className="mb-4 flex items-center gap-2">
                  <Image
                    src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                    alt="USDC"
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                  <span className="text-2xl font-bold">
                    {formatNumber(property?.tokenPrice || 0)} USDC
                  </span>
                </div>
                <div className="bg-background-200 flex flex-col gap-3 rounded-lg p-3">
                  <div className="flex justify-between text-xs">
                    <div className="text-foreground flex items-center gap-2">
                      Minimum Raised <InfoMinimumRaised />
                    </div>
                    <span className="text-foreground font-semibold">
                      ${formatNumber(parseFormattedNumber(String(property?.minimumRaise || 0)))}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">End Date</span>
                    <span className="text-foreground font-semibold">
                      {property?.publishedAt && property?.financingDuration
                        ? new Date(
                          new Date(property?.publishedAt).getTime() +
                          property?.financingDuration * 24 * 60 * 60 * 1000
                        ).toLocaleDateString("en-GB", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">Value</span>
                    <span className="text-foreground font-semibold">
                      $ {formatNumber(property?.value || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">Fundraising Duration</span>
                    <span className="text-foreground font-semibold">
                      {formatNumber(parseFormattedNumber(String(property?.leaseDuration || 0)))}{" "}
                      Days
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="border-border-200 text-secondary fixed bottom-0 z-50 mx-auto flex w-full justify-between gap-4 border-t bg-white px-6 py-4 text-center text-sm">
        <div className="flex w-full justify-between">
          <div className="flex flex-col gap-2 text-left">
            <span>
              You&apos;re viewing a preview for{" "}
              <span className="font-semibold">{property?.name}</span>
            </span>
            <div className="flex items-start">{getStatusBadge(property?.status || 0)}</div>
          </div>

          <div className="max-md:mt-2 flex items-center gap-2">
            <button
              className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isDuplicatingProperty || !property?.id}
              onClick={(e) => {
                e.stopPropagation();
                setIsDuplicateConfirmOpen(true);
              }}
            >
              <CopyIcon className="h-4 w-4" />
              {isDuplicatingProperty ? "Duplicating..." : "Duplicate Property"}
            </button>
            {property?.isComingSoon && (
              <button
                className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/property-owner/listings/waitlist/${property.id}`);
                }}
              >
                <WaitlistIcon className="h-4 w-4" /> View Waitlist ({property?.totalWaitlist || 0})
              </button>
            )}
            {/* Action Buttons */}
            {(() => {
              switch (property?.status) {
                case PropertyStatus.PENDING:
                  return (
                    <div className="flex space-x-2">
                      <button
                        className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/property-owner/listings/edit/${property.id}`);
                        }}
                      >
                        <PenIcon className="size-4" /> Edit
                      </button>
                    </div>
                  );
                case PropertyStatus.APPROVED:
                  return (
                    <button
                      className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/property-owner/payment/${property.id}`);
                      }}
                    >
                      <Wallet2Icon className="size-4" /> Payment
                    </button>
                  );
                case PropertyStatus.PAID:
                  return (
                    <button
                      className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenFractionalize();
                      }}
                    >
                      <PieChartIcon className="size-4" /> Put on sale
                    </button>
                  );
                case PropertyStatus.PUBLISHED:
                  return (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleComingSoon(!property?.isComingSoon);
                        }}
                        className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                      >
                        <ComingSoonIcon className="h-4 w-4" />
                        {property?.isComingSoon ? "Unset as Coming Soon" : "Set as Coming Soon"}
                      </button>
                      <button
                        className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/property-owner/listings/multisig-wallet/${property.id}`);
                        }}
                      >
                        <WalletIcon className="h-4 w-4" /> Property Wallet
                      </button>
                    </>
                  );
                case PropertyStatus.REJECTED:
                  return (
                    <button
                      className="border-primary flex cursor-pointer items-center gap-[10px] rounded-[10px] border px-6 py-[10px] font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/property-owner/listings/edit/${property.id}`);
                      }}
                    >
                      <PenIcon className="size-4" /> Revise
                    </button>
                  );
                default:
                  return null;
              }
            })()}
          </div>
        </div>
      </div>
      <ModalNotif
        isOpen={visibleModalNotif}
        onClose={setVisibleModalNotif}
        property={property as DataProperty}
        data={dataNotif}
        dataBuyToken={dataBuyToken}
      />
      <ModalBuyToken
        visible={visibleModalBuyToken}
        setVisible={setVisibleModalBuyToken}
        propertyId={id as string}
        property={property}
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

      <ModalOwnershipModel
        isOpen={isModalFractionalizeOpen}
        onClose={() => setIsModalFractionalizeOpen(false)}
        onFractionalize={handleFractionalize}
        onSingleOwnership={handleSingleOwnership}
        price={property?.value || 0}
        address={property?.safeAddress || ""}
        propertyName={property?.name || ""}
        isLoading={isLoadingFractionalize}
      />

      <ModalNotifFractionalize
        isOpen={isModalNotifOpen}
        onClose={() => setIsModalNotifOpen(false)}
        data={modalNotifData}
        onFractionalize={() => setIsModalNotifOpen(false)}
        isFractionalize={true}
        offerType={property?.offerType || OfferType.SALE}
      />
      <ModalConfirmation
        isOpen={isDuplicateConfirmOpen}
        onClose={() => setIsDuplicateConfirmOpen(false)}
        onConfirm={() => {
          if (!property?.id) return;
          duplicateProperty(String(property.id));
        }}
        title="Are you sure you want to duplicate this property?"
        description="This operation will make a copy of this property and needed to be reviewed by the operational team"
        isLoading={isDuplicatingProperty}
      />
    </div>
  );
};

const BackButton = () => {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push("/home")}
      className="border-border mb-4 flex w-fit cursor-pointer items-center rounded-xl border bg-white px-[15px] py-[6.5px] text-sm text-black transition-all duration-300 hover:bg-gray-100"
    >
      <ArrowLeftIcon />
      <span className="ml-2.25">Back</span>
    </button>
  );
};

export default PropertyPage;
