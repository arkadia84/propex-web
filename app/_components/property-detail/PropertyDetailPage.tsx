"use client";
import {
  ArrowLeftIcon,
  BathIcon,
  BedIcon,
  CheckIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  GlobeIcon,
  InfoIcon,
  Link2Icon,
  SizeIcon,
  TagIcon,
  UsersIcon,
} from "@/app/_components/Icons";
import ImageGallery from "@/app/_components/property/ImageGallery";
import ModalAddFunds from "@/app/_components/property/ModalAddFunds";
import ModalBuyToken from "@/app/_components/property/ModalBuyToken";
import ModalNotif from "@/app/_components/property/ModalNotif";
import ModalProceedPayment from "@/app/_components/property/ModalProceedPayment";
import RentPropertyDialog from "@/app/_components/home/RentPropertyDialog";
import SectionContacts from "@/app/_components/property/SectionContacts";
import SectionDocuments from "@/app/_components/property/SectionDocuments";
import ResaleMarket from "@/app/_components/resale/ResaleMarket";
// import SectionFaq from "@/app/_components/property/SectionFaq";
import PropertyExtraContent from "@/app/_components/property/SectionLinks";
import SectionPerks from "@/app/_components/property/SectionPerks";
import SectionPropertyPerformance from "@/app/_components/property/SectionPropertyPerformance";
import SectionRecommendation from "@/app/_components/property/SectionRecommendation";
import SectionTimeline from "@/app/_components/property/SectionTimeline";
import { QuillReadOnlyRenderer } from "@/app/_components/quill/QuillReadOnlyRenderer";
import KYCDialog from "@/app/_components/register/KYCDialogV2";
import Modal from "@/app/_components/ui/Modal";
import { Pil } from "@/app/_components/ui/Pil";
import {
  formatNumber,
  getPropertyType,
  parseFormattedNumber,
  safePercent,
  toTitleCaseLocation,
} from "@/app/_helpers";
import { useClickOutside } from "@/app/_hooks/useClickOutside";
import { calculateFinancingDuration, getInitials } from "@/app/_libs/utils";
import { useAuthDialog } from "@/app/_providers/AuthDialogProvider";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { useUser } from "@/app/_providers/UserProvider";
import {
  checkWaitlist,
  joinWaitlist,
  leaveWaitlist,
} from "@/app/_services/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import {
  DataProperty,
  IDataBuyToken,
  IRequestWaitlist,
  LeaseType,
  OfferType,
  PropertyStatus as PropertyStatusType,
} from "@/app/_types/property";
import { quillContentToText } from "@/app/_utils/quillDeltaParser";
import {
  EXAMPLE_PROJECT,
  getExampleDocuments,
  getExampleSeriesName,
  isExampleUnit,
  toLocalDemoPhoto,
} from "@/app/_data/exampleProject";
import checkAnimation from "@/public/lottie/check-animation.json";
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";

type PropertyDetailPageProps = {
  property: DataProperty;
  propertyId: string;
};

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), {
  ssr: false,
});

const Lottie = dynamic(() => import("lottie-react"), {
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
  { key: "recommendation", label: "Recommendation" },
];

const RENT_ONLY_TAB_LIST = [
  { key: "about", label: "About" },
  { key: "location", label: "Location" },
  { key: "contacts", label: "Contacts" },
  { key: "documents", label: "Documents" },
  { key: "recommendation", label: "Recommendation" },
];

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "62881037958692";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://dev.propex.app";

const PropertyDetailPage = ({ property, propertyId }: PropertyDetailPageProps) => {
  const id = propertyId;
  const searchParams = useSearchParams();
  const { user, setTmpPath } = useUser();
  const { openAuthDialog } = useAuthDialog();
  const { state: globalState } = useGlobalContext();
  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false);
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false);
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [visibleModalAddFunds, setVisibleModalAddFunds] = useState(false);
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>({
    tokenCount: 0,
    price: 0,
    shares: 0,
  });
  const [isInWaitingList, setIsInWaitingList] = useState(false);
  const [isShareCopied, setIsShareCopied] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token",
  });
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("about");
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [visibleModalWaitlistSuccess, setVisibleModalWaitlistSuccess] = useState(false);
  const [visibleRentDialog, setVisibleRentDialog] = useState(false);
  const [showWaitlistAnimation, setShowWaitlistAnimation] = useState(false);
  const [waitlistAnimationKey, setWaitlistAnimationKey] = useState(0);
  const [visibleKYCDialog, setVisibleKYCDialog] = useState(false);
  const [currentImage, setCurrentImage] = useState(1);
  const isForRentOnly = property.offerType === OfferType.RENT

  // Section refs
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const locationRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const documentsRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const perksRef = useRef<HTMLDivElement | null>(null);
  const recommendationRef = useRef<HTMLDivElement | null>(null);
  const performanceRef = useRef<HTMLDivElement | null>(null);

  // Map tab key to ref
  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    about: aboutRef,
    location: locationRef,
    contacts: contactsRef,
    documents: documentsRef,
    links: linksRef,
    perks: perksRef,
    performance: performanceRef,
    recommendation: recommendationRef,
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

  // Handle Join Waitlist
  const handleWaitlist = () => {
    if (!user) {
      setTmpPath(`/property/${id}`);
      openAuthDialog();
      return;
    }

    if (!property?.isComingSoon) {
      return;
    }

    const data: IRequestWaitlist = {
      id: property.id,
    };
    if (isInWaitingList) {
      leaveWaitlist(data)
        .then((res) => {
          toast.success("You have successfully left the waitlist");
          setIsInWaitingList(res.data);
          setShowWaitlistAnimation(false);
        })
        .catch((err) => { });
    } else {
      joinWaitlist(data)
        .then((res) => {
          setIsInWaitingList(res.data);
          if (res.data) {
            setWaitlistAnimationKey((prev) => prev + 1);
            setShowWaitlistAnimation(true);
            setVisibleModalWaitlistSuccess(true);
          }
        })
        .catch((err) => { });
    }
  };

  const handleContactUs = () => {
    const message = `
    I have a question about the property: ${property?.name}
    Property Link: ${APP_URL}/property/${id}
    `;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleCloseWaitlistModal = () => {
    setVisibleModalWaitlistSuccess(false);
    setShowWaitlistAnimation(false);
  };

  const handleSuccessVerification = () => {
    setTimeout(() => {
      setVisibleKYCDialog(false);
      setVisibleModalBuyToken(true);
    }, 2500);
  };

  // Capture referral code from URL and persist for registration flow
  useEffect(() => {
    const refCode = searchParams.get("ref");
    if (refCode) {
      localStorage.setItem("referralCode", refCode);
    }
  }, [searchParams]);

  // Include the user's referral code in the share link when they are logged in
  const getShareUrl = () => {
    const baseUrl = `${APP_URL}/property/${id}`;
    if (user?.referralCode) {
      return `${baseUrl}?ref=${user.referralCode}`;
    }
    return baseUrl;
  };

  const handleShareProperty = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success("Property link copied to clipboard");
      setIsShareCopied(true);
      setTimeout(() => setIsShareCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  // Update active tab on scroll
  useEffect(() => {
    const handleScroll = () => {
      const tabs = isForRentOnly ? RENT_ONLY_TAB_LIST : TAB_LIST;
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
    if (isMounted) {
      const windowHash = window.location.hash;
      if (windowHash === "#documents") {
        documentsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [isMounted]);



  useEffect(() => {
    if (!property) return;
  }, [dataBuyToken]);

  useEffect(() => {
    // set waitlist status for first time
    const setWaitinglistStatus = async () => {
      if (user) {
        const data: IRequestWaitlist = {
          id: property?.id as number,
        };
        const res = await checkWaitlist(data);
        setIsInWaitingList(res.data);
      }
    };

    if (property?.isComingSoon) {
      setWaitinglistStatus();
    }
  }, [property?.id, property?.isComingSoon, user]);

  if (!isMounted) return null;

  return (
    <>
      <div className="min-h-screen w-full">
        {/* <PropertyHead property={property} propertyId={id as string} /> */}
        <div className="mx-auto max-w-[1120px] rounded-lg bg-[#FFFFFF33] md:p-6">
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
                  {property?.owner?.profilePicture ? (
                    <Image
                      src={property?.owner?.profilePicture || ""}
                      alt={property?.owner?.name || ""}
                      width={100}
                      height={100}
                      className="absolute z-20 h-8 w-8 min-w-8 rounded-full object-cover shadow-md max-md:top-6 max-md:right-6 md:top-4 md:left-4"
                    />
                  ) : (
                    <span className="bg-background text-primary absolute z-20 flex h-8 w-8 min-w-8 items-center justify-center rounded-full object-cover text-sm font-semibold shadow-md max-md:top-6 max-md:right-6 md:top-4 md:left-4">
                      {getInitials(property?.owner?.name || "")}
                    </span>
                  )}
                </>
              )}
              <ImageGallery
                photos={(property?.medias ?? []).map((m) => toLocalDemoPhoto(m.url))}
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
                  {property?.owner?.profilePicture ? (
                    <Image
                      src={property?.owner?.profilePicture || ""}
                      alt={property?.owner?.name || ""}
                      width={100}
                      height={100}
                      className="absolute top-4 left-4 z-20 h-12 w-12 min-w-12 rounded-full object-cover shadow-md"
                    />
                  ) : (
                    <span className="bg-background absolute top-4 left-4 z-20 flex h-12 w-12 min-w-12 items-center justify-center rounded-full object-cover text-sm font-semibold shadow-md md:hidden">
                      {getInitials(property?.owner?.name || "")}
                    </span>
                  )}
                </>
              )}
              <ImageGallery
                photos={(property?.medias ?? []).map((m) => toLocalDemoPhoto(m.url))}
                useMobileHero={false}
              />
            </div>
          </section>

          <div className="relative z-30 mx-auto -mt-4 grid max-w-6xl grid-cols-1 gap-8 rounded-2xl bg-white p-6 lg:mt-6 lg:max-w-6xl lg:grid-cols-3 lg:bg-[#FFFFFF33] lg:p-0">
            {" "}
            {/* Left/Main Content */}
            <div className="w-full lg:col-span-2">
              {/* Title & Info */}
              {isExampleUnit(property?.customUrl) && (
                <Link
                  href={EXAMPLE_PROJECT.path}
                  className="text-primary mb-2 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  <span aria-hidden>←</span> Part of {EXAMPLE_PROJECT.name} ({EXAMPLE_PROJECT.tag.toLowerCase()})
                </Link>
              )}
              <h1 className="mb-1 text-2xl font-bold">{property?.name}</h1>
              <div className="text-secondary mb-3 text-sm">
                {getPropertyType(property?.type || 0)} in{" "}
                {toTitleCaseLocation(property?.city?.name || "")},{" "}
                {toTitleCaseLocation(property?.country?.name || "")} |{" "}
                {property?.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
              </div>
              {isExampleUnit(property?.customUrl) && (
                <p className="text-secondary -mt-1 mb-3 text-sm">
                  Held by:{" "}
                  <span className="text-foreground font-semibold">
                    {getExampleSeriesName(property?.customUrl)}
                  </span>
                </p>
              )}
              {/* Property Info Badges */}
              <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                    <BedIcon className="text-primary" />{" "}
                    {formatNumber(parseFormattedNumber(String(property?.bedroomCount || 0)))}{" "}
                    Bedroom
                  </span>
                  <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                    <BathIcon className="text-primary" />{" "}
                    {formatNumber(parseFormattedNumber(String(property?.bathroomCount || 0)))}{" "}
                    Bathroom
                  </span>
                  {!!property?.landArea && (
                    <span className="bg-background-100 flex h-8 items-center gap-2 rounded-lg px-3 py-1 text-xs">
                      <SizeIcon className="text-primary" />{" "}
                      {formatNumber(parseFormattedNumber(String(property?.landArea || 0)))} m²
                    </span>
                  )}

                  <span className="font-openSans flex items-center justify-center text-xs leading-[135%] font-bold">
                    <Pil
                      variant={
                        property?.isComingSoon
                          ? "comingSoon"
                          : property?.isSoldOut
                            ? "soldOut"
                            : property?.publishedAt
                              ? calculateFinancingDuration(
                                property?.publishedAt,
                                property?.financingDuration
                              ) >= 7
                                ? "primary"
                                : "danger"
                              : "default"
                      }
                      className="h-8 rounded-lg px-3 py-1 text-xs"
                    >
                      {property?.isComingSoon
                        ? "Coming Soon"
                        : property?.isSoldOut
                          ? "Sold Out"
                          : property?.publishedAt
                            ? calculateFinancingDuration(
                              property?.publishedAt,
                              property?.financingDuration
                            ) <= 1
                              ? "1 Day Left"
                              : `${calculateFinancingDuration(property?.publishedAt, property?.financingDuration)} Days Left`
                            : `${property?.financingDuration} Days Left`}
                    </Pil>
                  </span>
                </div>
                <div className="flex items-center gap-2">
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
                  <button
                    onClick={handleShareProperty}
                    className="font-openSans border-border flex items-center gap-2 rounded-xl border px-4 py-[9px] text-sm font-semibold transition-colors hover:bg-gray-50"
                    title="Copy property link with your referral code"
                  >
                    {isShareCopied ? (
                      <>
                        <CheckIcon className="h-4 w-4 text-green-600" /> Copied!
                      </>
                    ) : (
                      <>
                        <Link2Icon className="h-4 w-4" /> Share
                      </>
                    )}
                  </button>
                </div>
              </div>
              {/* Tabs */}
              <div className="border-border-200 mb-6 flex w-full max-w-full gap-6 overflow-x-auto border-b text-sm font-semibold">
                {isForRentOnly ? RENT_ONLY_TAB_LIST.map((tab) => (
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
              <div
                ref={aboutRef}
                className="border-border relative mb-6 scroll-mt-32 border-b pb-6"
              >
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
                <div className="relative rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
                  {property.offerType !== OfferType.RENT && (
                    <>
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
                          {property?.status === PropertyStatusType.PAID && property?.isComingSoon
                            ? "TBD"
                            : property?.tokenPrice
                              ? formatNumber(property?.tokenPrice)
                              : "0"}{" "}
                          USDC
                        </span>
                      </div>
                      <div className="text-secondary mb-4 flex justify-between text-xs">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <span>Value</span>
                          </div>
                          <div className="text-foreground flex items-center gap-1 text-sm font-semibold">
                            <TagIcon className="size-3.5" />${formatNumber(property?.value || 0)}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <span>Members</span>
                          </div>
                          <div className="text-foreground flex items-center gap-1 text-sm font-semibold">
                            <UsersIcon />
                            {property?.ownerships.length || 0}
                          </div>
                        </div>
                      </div>
                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="text-secondary mb-2 flex justify-between text-xs">
                          <span>Total Raised</span>
                          <span>
                            {safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%
                          </span>
                        </div>
                        <div className="bg-border-200 h-2 w-full overflow-hidden rounded-full">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{
                              width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                      <div className="bg-background-200 mb-4 flex flex-col gap-3 rounded-lg p-3">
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
                          <span className="text-foreground">Remaining</span>
                          <span className="text-foreground font-semibold">
                            {property?.tokenPurchased}/{property?.tokenTotal} Token
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-foreground">Min. Purchase</span>
                          <span className="text-foreground font-semibold">
                            {property?.minPurchase} Token
                          </span>
                        </div>
                      </div>
                      <div className="bg-background-200 text-foreground mb-4 rounded-lg p-3 text-center text-xs">
                        {property?.isComingSoon
                          ? "Join the waitlist today for early access to property co-ownership."
                          : "Co-own this property and enjoy access rights like personal stays or voting on usage"}
                      </div>
                    </>
                  )}

                  {property.offerType === OfferType.SALE || property.offerType === OfferType.SALE_AND_RENT ? (
                    <motion.button
                      onClick={() => {
                        if (!user) {
                          setTmpPath(`/property/${id}`);
                          openAuthDialog();
                        } else if (property?.isComingSoon && !isInWaitingList) {
                          handleWaitlist();
                        } else if (!user.verified) {
                          setVisibleKYCDialog(true);
                        } else {
                          setVisibleModalBuyToken(true);
                        }
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={property?.isSoldOut || (property?.isComingSoon && isInWaitingList)}
                      className="bg-primary mb-4 w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white hover:bg-[#003740] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {property?.isComingSoon ? (
                        <span className="flex items-center justify-center gap-2">
                          {showWaitlistAnimation ? (
                            <>
                              <span className="h-6 w-6">
                                <Lottie
                                  key={waitlistAnimationKey}
                                  animationData={checkAnimation}
                                  loop={false}
                                />
                              </span>
                            </>
                          ) : isInWaitingList ? (
                            "Joined Waitlist"
                          ) : (
                            "Join Waitlist"
                          )}
                        </span>
                      ) : property?.isSoldOut ? (
                        "Sold Out"
                      ) : !user ? (
                        "Login to Purchase"
                      ) : !user.verified ? (
                        "Verify your account"
                      ) : (
                        "Purchase"
                      )}
                    </motion.button>
                  ) : (<></>)}
                  {!property?.isComingSoon && !property?.isSoldOut && (property.offerType === OfferType.RENT || property.offerType === OfferType.SALE_AND_RENT) && (
                    <motion.button
                      onClick={() => {
                        if (!user) {
                          setTmpPath(`/property/${id}`);
                          openAuthDialog();
                        } else {
                          setVisibleRentDialog(true);
                        }
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-secondary mb-4 w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white hover:bg-secondary/90"
                    >
                      {!user ? "Login to Rent" : "Rent Now"}
                    </motion.button>
                  )}
                  <p className="mb-4 text-center text-xs">
                    Need help buying without crypto? Contact us.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleContactUs}
                    className="border-border text-primary hover:bg-border w-full cursor-pointer rounded-lg border py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Contact Us
                  </motion.button>
                </div>
              </div>
              {/* Location Section */}
              <div ref={locationRef} className="mb-4 scroll-mt-32">
                <h2 className="mb-4 text-lg font-semibold">Location</h2>
                <div className="border-border-200 mb-4 h-[240px] w-full overflow-hidden rounded-xl border">
                  <MapBoxLocation lng={property?.longitude || 0} lat={property?.latitude || 0} />
                </div>
                <div className="text-secondary text-sm">{property?.address}</div>
              </div>



              {!isForRentOnly && (
                <>
                  <hr className="border-border-200 my-6" />
                  <div ref={perksRef} className="scroll-mt-32">
                    <SectionPerks perks={property?.perks || []} />
                  </div>
                </>
              )}


              {!isForRentOnly && (
                <>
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

              <hr id="documents" className="border-border-200 my-6" />

              <div ref={documentsRef} className="scroll-mt-32">
                <SectionDocuments
                  documents={
                    isExampleUnit(property?.customUrl)
                      ? [...(property?.documents || []), ...getExampleDocuments(property?.customUrl)]
                      : property?.documents || []
                  }
                />
              </div>

              {user && !isForRentOnly && property?.id && (
                <>
                  <hr className="border-border-200 my-6" />
                  <ResaleMarket propertyId={Number(property.id)} />
                </>
              )}

              {!isForRentOnly && (
                <>
                  <hr className="border-border-200 my-6" />
                  <div ref={linksRef} className="scroll-mt-32">
                    <PropertyExtraContent
                      links={property?.links?.filter((link) => link.url) || []}
                      marketDatas={property?.marketDatas || []}
                    />
                  </div>
                  <hr className="border-border-200 my-6" />
                  <SectionTimeline timeline={property?.timeline} />
                </>
              )}

              {!globalState.isSellerAccessingBuyerPages && (
                <>
                  <hr className="border-border-200 my-6" />

                  <div ref={recommendationRef} className="scroll-mt-32">
                    <SectionRecommendation propertyId={id as string} />
                  </div>
                </>
              )}

            </div>
            {/* Right/Sidebar */}
            <div className="w-full max-lg:hidden">
              <div className="sticky top-8 z-10 rounded-xl border border-[#F2F2F280] bg-white p-6 shadow-md">
                {property.offerType !== OfferType.RENT && (
                  <>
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
                        {property?.status === PropertyStatusType.PAID && property?.isComingSoon
                          ? "TBD"
                          : property?.tokenPrice
                            ? formatNumber(property?.tokenPrice)
                            : "0"}{" "}
                        USDC
                      </span>
                    </div>
                    <div className="text-secondary mb-4 flex justify-between text-xs">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <span>Value</span>
                        </div>
                        <div className="text-foreground flex items-center gap-1 text-sm font-semibold">
                          <TagIcon className="size-3.5" />${formatNumber(property?.value || 0)}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <span>Members</span>
                        </div>
                        <div className="text-foreground flex items-center gap-1 text-sm font-semibold">
                          <UsersIcon />
                          {property?.ownerships.length || 0}
                        </div>
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="text-secondary mb-2 flex justify-between text-xs">
                        <span>Total Raised</span>
                        <span>
                          {safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%
                        </span>
                      </div>
                      <div className="bg-border-200 h-2 w-full overflow-hidden rounded-full">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{
                            width: `${safePercent(property?.tokenPurchased || 0, property?.tokenTotal || 0)}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                    <div className="bg-background-200 mb-4 flex flex-col gap-3 rounded-lg p-3">
                      <div className="flex justify-between text-xs">
                        <div className="text-foreground flex items-center gap-2">
                          Minimum Raised <InfoMinimumRaised />
                        </div>
                        <span className="text-foreground font-semibold">
                          {property?.status === PropertyStatusType.PAID && property?.isComingSoon
                            ? "TBD"
                            : property?.minimumRaise
                              ? `$${formatNumber(parseFormattedNumber(String(property?.minimumRaise || 0)))}`
                              : "0"}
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
                        <span className="text-foreground">Remaining</span>
                        <span className="text-foreground font-semibold">
                          {formatNumber(parseFormattedNumber(String(property?.tokenPurchased || 0)))}/
                          {formatNumber(parseFormattedNumber(String(property?.tokenTotal || 0)))} Token
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-foreground">Min. Purchase</span>
                        <span className="text-foreground font-semibold">
                          {formatNumber(parseFormattedNumber(String(property?.minPurchase || 0)))} Token
                        </span>
                      </div>
                    </div>
                    <div className="bg-background-200 text-foreground mb-4 rounded-lg p-3 text-center text-xs">
                      {property?.isComingSoon
                        ? "Join the waitlist today for early access to property co-ownership."
                        : "Co-own this property and enjoy access rights like personal stays or voting on usage"}
                    </div>
                  </>
                )}
                {globalState.isSellerAccessingBuyerPages ? (<></>) : (
                  <>
                    {property.offerType === OfferType.SALE || property.offerType === OfferType.SALE_AND_RENT ? (
                      <motion.button
                        onClick={() => {
                          if (!user) {
                            setTmpPath(`/property/${id}`);
                            openAuthDialog();
                          } else if (property?.isComingSoon && !isInWaitingList) {
                            handleWaitlist();
                          } else if (!user.verified) {
                            setVisibleKYCDialog(true);
                          } else {
                            setVisibleModalBuyToken(true);
                          }
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={property?.isSoldOut || (property?.isComingSoon && isInWaitingList)}
                        className="bg-primary mb-4 w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white hover:bg-[#003740] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {property?.isComingSoon ? (
                          <span className="flex items-center justify-center gap-2">
                            {showWaitlistAnimation ? (
                              <>
                                <span className="h-6 w-6">
                                  <Lottie
                                    key={waitlistAnimationKey}
                                    animationData={checkAnimation}
                                    loop={false}
                                  />
                                </span>
                              </>
                            ) : isInWaitingList ? (
                              "Joined Waitlist"
                            ) : (
                              "Join Waitlist"
                            )}
                          </span>
                        ) : property?.isSoldOut ? (
                          "Sold Out"
                        ) : !user ? (
                          "Login to Purchase"
                        ) : !user.verified ? (
                          "Verify your account"
                        ) : (
                          "Purchase"
                        )}
                      </motion.button>
                    ) : (<></>)}
                    {!property?.isComingSoon && !property?.isSoldOut && (property.offerType === OfferType.RENT || property.offerType === OfferType.SALE_AND_RENT) && (
                      <motion.button
                        onClick={() => {
                          if (!user) {
                            setTmpPath(`/property/${id}`);
                            openAuthDialog();
                          } else {
                            setVisibleRentDialog(true);
                          }
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-secondary mb-4 w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white hover:bg-secondary/90"
                      >
                        {!user ? "Login to Rent" : "Rent Now"}
                      </motion.button>
                    )}
                    <p className="mb-4 text-center text-xs">
                      Need help buying without crypto? Contact us.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleContactUs}
                      className="border-border text-primary hover:bg-border w-full cursor-pointer rounded-lg border py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Contact Us
                    </motion.button>
                  </>
                )}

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
          balance={Number(
            user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0
          )}
          onOpenAddFunds={() => {
            setVisibleModalNotif(false);
            setVisibleModalAddFunds(true);
          }}
        />
        <ModalAddFunds
          isOpen={visibleModalAddFunds}
          onClose={() => setVisibleModalAddFunds(false)}
          onShowNotif={() => setVisibleModalNotif(true)}
          address={user?.baseAddress}
        />
        <ModalBuyToken
          visible={visibleModalBuyToken}
          setVisible={setVisibleModalBuyToken}
          propertyId={id as string}
          property={property}
          setDataBuyToken={setDataBuyToken}
          setVisibleModalProceedPayment={setVisibleModalProceedPayment}
          isInvestor={true}
        />
        <ModalProceedPayment
          visible={visibleModalProceedPayment}
          setVisible={setVisibleModalProceedPayment}
          property={property as DataProperty}
          dataBuyToken={dataBuyToken}
          setDataNotif={setDataNotif}
          setVisibleModalNotif={setVisibleModalNotif}
          balance={Number(
            user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0
          )}
        />
        <Modal
          isOpen={visibleModalWaitlistSuccess}
          onClose={handleCloseWaitlistModal}
          title="Waitlist Joined"
        >
          <div className="px-6 py-4">
            <p className="text-foreground text-sm">
              You have successfully joined the waitlist. We&apos;ll inform you if the property
              becomes available.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={handleCloseWaitlistModal}
                className="bg-primary hover:bg-primary/90 rounded-md px-4 py-2 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
        <KYCDialog
          isOpen={visibleKYCDialog}
          onClose={() => setVisibleKYCDialog(false)}
          onSuccessVerification={handleSuccessVerification}
        />
        <RentPropertyDialog
          open={visibleRentDialog}
          onOpenChange={setVisibleRentDialog}
          property={{
            image: property?.medias?.[0]?.url,
            name: property?.name || "Property Name",
            address: property?.address || "Property Address",
            bedroomCount: property?.bedroomCount,
            bathroomCount: property?.bathroomCount,
            url:
              typeof window !== "undefined"
                ? `${window.location.origin}/property/${id}`
                : `${APP_URL}/property/${id}`,
          }}
        />
      </div>
    </>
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
            className="bg-background-100 absolute top-full mt-2 w-[247px] max-w-[247px] rounded-lg border border-[#E4E4E4] px-3 py-2"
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

export default PropertyDetailPage;
