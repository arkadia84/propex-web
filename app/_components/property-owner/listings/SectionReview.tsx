"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import ImageGallery from "@/app/_components/property/ImageGallery";
import { FaBed, FaBath } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaGlobe } from "react-icons/fa6";
import { FiExternalLink } from "react-icons/fi";
import { IoIosArrowDown } from "react-icons/io";
import dynamic from "next/dynamic";
import SectionPerks from "@/app/_components/property/SectionPerks";
import SectionContacts from "@/app/_components/property/SectionContacts";
import SectionDocuments from "@/app/_components/property/SectionDocuments";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
import Link from "next/link";
import { formatNumber, getPropertyType, updateValuePrice } from "@/app/_helpers";
import { QuillReadOnlyRenderer } from "@/app/_components/quill/QuillReadOnlyRenderer";
import { quillContentToText } from "@/app/_utils/quillDeltaParser";
import { IconInfo } from "@/app/_assets/svg/IconInfo";
import { useClickOutside } from "@/app/_hooks/useClickOutside";
import { AnimatePresence, motion } from "framer-motion";
import { PropertyStatus } from "@/app/_types/property";
import { SubmitButton } from "@/app/_components/property-owner/listings/SubmitButton";

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), {
  ssr: false,
});

interface SectionReviewProps {
  handleSubmit: () => void;
  onPrev: () => void;
  form: PropertyOwnerListingForm;
  disabledProps?: boolean;
  status?: PropertyStatus | null;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

const TAB_LIST = [
  { key: "about", label: "About" },
  { key: "location", label: "Location" },
  { key: "contacts", label: "Contacts" },
  { key: "documents", label: "Documents" },
  { key: "perks", label: "Perks" },
];

const SectionReview = ({
  handleSubmit,
  onPrev,
  form,
  disabledProps,
  status,
  handleSaveAsDraft,
  isLoading,
  isDraft,
}: SectionReviewProps) => {
  // Section refs
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const locationRef = useRef<HTMLDivElement | null>(null);
  const contactsRef = useRef<HTMLDivElement | null>(null);
  const documentsRef = useRef<HTMLDivElement | null>(null);
  const perksRef = useRef<HTMLDivElement | null>(null);

  // Map tab key to ref
  const sectionRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    about: aboutRef,
    location: locationRef,
    contacts: contactsRef,
    documents: documentsRef,
    perks: perksRef,
  };

  const [activeTab, setActiveTab] = React.useState("about");
  const [showFullDescription, setShowFullDescription] = React.useState(false);

  // Get plain text from Quill content for length checking
  const descriptionText = useMemo(() => {
    if (!form?.description) return "";
    return quillContentToText(form.description);
  }, [form?.description]);

  // Check if description needs "View more" button
  const needsViewMore = useMemo(() => {
    return descriptionText.length > 150; // Show "View more" if text is longer than 150 characters
  }, [descriptionText]);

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

  // Scroll to section on tab click
  const handleTabClick = (key: string) => {
    setActiveTab(key);
    const ref = sectionRefs[key];
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const listPerks = useMemo(() => {
    if (form?.perks.length > 0) {
      const filtered = form.perks.filter(
        (perk) => perk.description !== "" && perk.maxToken !== 0 && perk.minToken !== 0
      );
      return filtered;
    }
    return [];
  }, [form?.perks]);

  return (
    <div className="min-h-screen">
      <div className="rounded-lg bg-[#FFFFFF33]">
        {/* Image Gallery */}
        <ImageGallery photos={form.photos} />

        <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-8 md:flex-row">
          {/* Left/Main Content */}
          <div className="flex-1">
            {/* Title & Info */}
            <h1 className="mb-1 text-2xl font-bold">{form?.propertyName}</h1>
            <div className="mb-3 text-sm text-secondary">
              {/* {form?.propertyType} in {form?.location?.city}, {form?.location?.country} | {form?.leaseType === "freehold" ? "Freehold" : "Leasehold"} */}
              {getPropertyType(form?.propertyType)} in {form?.city}, {form?.country} |{" "}
              {form?.leaseType === "freehold" ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div className="flex gap-2">
                <span className="flex h-8 items-center gap-2 rounded-lg bg-background-100 px-3 py-1 text-xs">
                  <FaBed className="text-foreground" /> {formatNumber(form?.bedroom)} Bedroom
                </span>
                <span className="flex h-8 items-center gap-2 rounded-lg bg-background-100 px-3 py-1 text-xs">
                  <FaBath className="text-foreground" /> {formatNumber(form?.bathroom)} Bathroom
                </span>
                <span className="flex h-8 items-center gap-2 rounded-lg bg-background-100 px-3 py-1 text-xs">
                  <PiRuler className="text-foreground" /> {formatNumber(form?.area)} m²
                </span>
              </div>
              {form?.airbnbLink && (
                <Link
                  href={form?.airbnbLink}
                  target="_blank"
                  className="font-openSans flex items-center gap-2 rounded-xl border border-border px-4 py-[9px] text-sm font-semibold"
                >
                  <FaGlobe /> Website Link <FiExternalLink />
                </Link>
              )}
            </div>
            {/* Tabs */}
            <div className="mb-6 flex w-full max-w-full gap-6 overflow-x-auto border-b border-border-200 text-sm font-semibold">
              {TAB_LIST.map((tab) => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "border-b-2 border-foreground pb-2 text-foreground"
                      : "pb-2 text-secondary"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* About Section */}
            <div ref={aboutRef} className="border-border mb-6 scroll-mt-32 border-b pb-6 relative">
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
                    value={form?.description || ""}
                    className="text-foreground mb-4 text-sm"
                  />
                </motion.div>
                {needsViewMore && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.3 }}
                    className="absolute bottom-0 left-0 right-0 text-primary pt-10 pb-4 flex w-full cursor-pointer items-center justify-center gap-2 text-sm font-semibold"
                    style={{
                        background: !showFullDescription ? `linear-gradient(180deg,rgba(0, 0, 0, 0) 0%, rgba(255, 255, 255, 1) 50%)` : "transparent",
                      }}
                    onClick={() => setShowFullDescription((prev) => !prev)}
                  >
                    {showFullDescription ? "View less" : "View more"}
                    <IoIosArrowDown
                      style={{
                        transform: showFullDescription ? "rotate(180deg)" : "none",
                        transition: "transform 0.2s",
                      }}
                    />
                  </motion.div>
                )}
              </div>
            {/* Location Section */}
            <div ref={locationRef} className="mb-4">
              <h2 className="mb-4 text-lg font-semibold">Location</h2>
              <div className="mb-4 h-[240px] w-full overflow-hidden rounded-xl border border-border-200">
                <MapBoxLocation lng={form?.location?.lng} lat={form?.location?.lat} />
              </div>
              <div className="text-sm text-secondary">{form?.address}</div>
            </div>

            <hr className="my-6 border-border-200" />

            {listPerks.length > 0 ? (
              <div ref={perksRef} className="scroll-mt-32">
                <SectionPerks perks={form?.perks || []} />
              </div>
            ) : null}

            <hr className="my-6 border-border-200" />

            <div ref={contactsRef} className="scroll-mt-32">
              <SectionContacts
                realtorContact={form?.realtor || ""}
                notaryContact={form?.notary || ""}
                propertyManagerContact={form?.propertyManager || ""}
              />
            </div>

            <hr className="my-6 border-border-200" />

            <div ref={documentsRef} className="scroll-mt-32">
              <SectionDocuments documents={form.documents} />
            </div>

            <hr className="my-6 border-border-200" />

            <div className="flex w-full flex-col gap-3 rounded-lg bg-background-200 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-xs">Minimum Raised</p> <InfoMinimumRaised />
                </div>
                <p className="text-sm font-semibold">{updateValuePrice(form?.minimumRaise)}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs">End Date</p>
                <p className="text-sm font-semibold">
                  {form.publishedAt
                    ? new Date(
                        new Date(form.publishedAt).getTime() +
                          form.financingDuration * 24 * 60 * 60 * 1000
                      ).toLocaleDateString("en-GB", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A"}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs">Value</p>
                <p className="text-sm font-semibold">{updateValuePrice(form?.totalAmountNeeded)}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs">Fundraising Duration</p>
                <p className="text-sm font-semibold">
                  {formatNumber(form?.financingDuration)} Days
                </p>
              </div>
            </div>

            <hr className="my-6 border-border" />
            <SubmitButton
              isDraft={!!isDraft}
              isLoading={isLoading}
              handleSaveAsDraft={handleSaveAsDraft}
              handleNext={handleSubmit}
              handlePrev={onPrev}
              steps={8}
              disabledProps={disabledProps}
              status={status}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

function InfoMinimumRaised() {
  const [isOpen, setIsOpen] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);
  useClickOutside(infoRef, () => setIsOpen(false));
  return (
    <div className="relative flex items-center justify-center">
      <button
        type="button"
        className="cursor-pointer text-foreground"
        onClick={() => setIsOpen(!isOpen)}
      >
        <IconInfo />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            ref={infoRef}
            className="absolute top-full mt-2 w-[247px] max-w-[247px] rounded-lg border border-[#E4E4E4] bg-background-100 px-3 py-2"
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
            <div className="absolute bottom-full left-1/2 z-10 -mb-px w-[8.5px] -translate-x-1/2 rotate-180 border-b-2 border-background-100" />

            <p className="font-openSans font-regular text-center text-[10px] leading-[135%] text-foreground">
              Minimum Target: is the minimum amount of funds required for the sale to be valid. If
              this amount isn&apos;t met before the deadline, all contributors will be refunded
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SectionReview;
