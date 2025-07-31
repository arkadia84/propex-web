"use client"
import React, { useEffect, useMemo, useRef } from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import { FaBed, FaBath } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaCheck, FaGlobe } from "react-icons/fa6";
import { FiExternalLink } from "react-icons/fi";
import { IoIosArrowDown } from 'react-icons/io';
import dynamic from 'next/dynamic';
import SectionPerks from '@/app/_components/property/SectionPerks';
import SectionContacts from '@/app/_components/property/SectionContacts';
import SectionDocuments from '@/app/_components/property/SectionDocuments';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import Link from 'next/link';
import { formatNumber, getPropertyType, updateValuePrice } from '@/app/_helpers';
import { QuillReadOnlyRenderer } from '@/app/_components/quill/QuillReadOnlyRenderer';
import { quillContentToText } from '@/app/_utils/quillDeltaParser';

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), { ssr: false })

interface SectionReviewProps {
  handleSubmit: () => void;
  onPrev: () => void;
  form: PropertyOwnerListingForm;
  disabledProps?: boolean;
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
  disabledProps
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
    if (!form?.description) return '';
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
      const filtered = form.perks.filter((perk) => perk.description !== "" && perk.maxToken !== 0 && perk.minToken !== 0);
      return filtered;
    }
    return [];
  }, [form?.perks]);

  return (
    <div className="min-h-screen">
      <div className="bg-[#FFFFFF33] rounded-lg">
        {/* Image Gallery */}
        <ImageGallery photos={form.photos} />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 mt-6">
          {/* Left/Main Content */}
          <div className="flex-1">
            {/* Title & Info */}
            <h1 className="text-2xl font-bold mb-1">{form?.propertyName}</h1>
            <div className="text-[#6D6D6D] text-sm mb-3">
              {/* {form?.propertyType} in {form?.location?.city}, {form?.location?.country} | {form?.leaseType === "freehold" ? "Freehold" : "Leasehold"} */}
              {getPropertyType(form?.propertyType)} in {form?.city}, {form?.country} | {form?.leaseType === "freehold" ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="flex justify-between items-end flex-wrap gap-2 mb-6">
              <div className='flex gap-2'>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBed className="text-[#00272C]" /> {formatNumber(form?.bedroom)} Bedroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBath className="text-[#00272C]" /> {formatNumber(form?.bathroom)} Bathroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <PiRuler className="text-[#00272C]" /> {formatNumber(form?.area)} m²
                </span>
              </div>
              {
                form?.airbnbLink && (
                  <Link href={form?.airbnbLink} target='_blank' className="flex items-center gap-2 px-4 py-[9px] rounded-xl text-sm border border-[#D9DFDF] font-openSans font-semibold">
                    <FaGlobe /> Website Link <FiExternalLink />
                  </Link>
                )
              }
            </div>
            {/* Tabs */}
            <div className="flex gap-6 border-b border-[#E7E7E7] mb-6 text-sm font-semibold w-full max-w-full overflow-x-auto">
              {TAB_LIST.map((tab) => (
                <button
                  key={tab.key}
                  className={
                    activeTab === tab.key
                      ? "pb-2 border-b-2 border-[#00272C] text-[#00272C]"
                      : "pb-2 text-[#6D6D6D]"
                  }
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {/* About Section */}
            <div ref={aboutRef} className="mb-6 border-b border-[#D9DFDF] pb-6">
              <h2 className="font-semibold mb-4 text-lg">About the property</h2>
              <div className={`${!showFullDescription && needsViewMore ? 'max-h-[120px] overflow-hidden' : ''}`}>
                <QuillReadOnlyRenderer
                  value={form?.description || ''}
                  className="text-sm text-[#222] mb-4"
                />
              </div>
              {needsViewMore && (
                <button
                  className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#00272C]"
                  onClick={() => setShowFullDescription((prev) => !prev)}
                >
                  {showFullDescription ? 'View less' : 'View more'} <IoIosArrowDown style={{ transform: showFullDescription ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
              )}
            </div>
            {/* Location Section */}
            <div ref={locationRef} className="mb-4">
              <h2 className="font-semibold mb-4 text-lg">Location</h2>
              <div className="rounded-xl overflow-hidden border border-[#E7E7E7] w-full h-[240px] mb-4">
                <MapBoxLocation lng={form?.location?.lng} lat={form?.location?.lat} />
              </div>
              <div className="text-sm text-[#6D6D6D]">
                {form?.address}
              </div>
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            {listPerks.length > 0 ? (
              <div ref={perksRef} className="scroll-mt-32">
                <SectionPerks
                  perks={form?.perks || []}
                />
              </div>
            ) : null}

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={contactsRef} className="scroll-mt-32">
              <SectionContacts
                realtorContact={form?.realtor || ""}
                notaryContact={form?.notary || ""}
                propertyManagerContact={form?.propertyManager || ""}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div ref={documentsRef} className="scroll-mt-32">
              <SectionDocuments
                documents={form.documents}
              />
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <div className='bg-[#F7F9FB] w-full p-3 rounded-lg flex flex-col gap-3'>
              <div className='flex justify-between items-center'>
                <p className='text-xs'>Value</p>
                <p className='text-sm font-semibold'>{updateValuePrice(form?.totalAmountNeeded)}</p>
              </div>
              <div className='flex justify-between items-center'>
                <p className='text-xs'>Fundraising Duration</p>
                <p className='text-sm font-semibold'>{formatNumber(form?.financingDuration)} Days</p>
              </div>
            </div>

            <hr className="my-6 border-[#D9DFDF]" />
            <div className="flex justify-between mt-8">
              <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={onPrev}>
                Previous
              </button>
              {
                !!!disabledProps && (
                  <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold flex items-center gap-2 cursor-pointer max-md:text-xs" onClick={handleSubmit}>
                    <FaCheck /> Submit Listing
                  </button>
                )
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionReview;
