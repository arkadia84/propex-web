"use client"
import React from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import { FaBed, FaBath } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaAirbnb, FaCheck } from "react-icons/fa6";
import { FiExternalLink } from "react-icons/fi";
import { IoIosArrowDown } from 'react-icons/io';
import dynamic from 'next/dynamic';
import SectionPerks from '@/app/_components/property/SectionPerks';
import SectionContacts from '@/app/_components/property/SectionContacts';
import SectionDocuments from '@/app/_components/property/SectionDocuments';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
import Link from 'next/link';
import { updateValuePrice } from '@/app/_helpers';

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), { ssr: false })

interface SectionReviewProps {
  handleSubmit: () => void;
  onPrev: () => void;
  form: PropertyOwnerListingForm;
}

const SectionReview = ({
  handleSubmit,
  onPrev,
  form
}: SectionReviewProps) => {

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
              {form?.propertyType} in {form?.city}, {form?.country} | {form?.leaseType === "freehold" ? "Freehold" : "Leasehold"}
            </div>
            {/* Property Info Badges */}
            <div className="flex justify-between items-end flex-wrap gap-2 mb-6">
              <div className='flex gap-2'>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBed className="text-[#00272C]" /> {form?.bedroom} Bedroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBath className="text-[#00272C]" /> {form?.bathroom} Bathroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <PiRuler className="text-[#00272C]" /> {form?.area} m²
                </span>
              </div>
              {
                form?.airbnbLink && (
                  <Link href={form?.airbnbLink} target='_blank' className="flex items-center gap-2 px-4 py-[9px] rounded-xl text-sm border border-[#D9DFDF] font-openSans font-semibold">
                    <FaAirbnb className="text-[#FF5A5F]" /> Airbnb Listing <FiExternalLink />
                  </Link>
                )
              }
            </div>
            {/* Tabs */}
            <div className="flex gap-6 border-b border-[#E7E7E7] mb-6 text-sm font-semibold w-full max-w-full overflow-x-auto">
              <button className="pb-2 border-b-2 border-[#00272C] text-[#00272C]">About</button>
              <button className="pb-2 text-[#6D6D6D]">Location</button>
              <button className="pb-2 text-[#6D6D6D]">Contacts</button>
              <button className="pb-2 text-[#6D6D6D]">Documents</button>
              <button className="pb-2 text-[#6D6D6D]">Links</button>
              <button className="pb-2 text-[#6D6D6D]">Financials</button>
              <button className="pb-2 text-[#6D6D6D]">Recommendation</button>
            </div>
            {/* About Section */}
            <div className="mb-6 border-b border-[#D9DFDF] pb-6">
              <h2 className="font-semibold mb-4 text-lg">About the property</h2>
              <p className="text-[#222] text-sm mb-4">
                {form?.description}
              </p>
              <button className="text-[#00272C] font-semibold mt-4 text-sm flex gap-2 items-center cursor-pointer">
                View more <IoIosArrowDown />
              </button>
            </div>
            {/* Location Section */}
            <div className="mb-4">
              <h2 className="font-semibold mb-4 text-lg">Location</h2>
              <div className="rounded-xl overflow-hidden border border-[#E7E7E7] w-full h-[240px] mb-4">
                <MapBoxLocation lng={form?.location?.lng} lat={form?.location?.lat} />
              </div>
              <div className="text-sm text-[#6D6D6D]">
                {form?.address}
              </div>
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionPerks
              perks={form?.perks || []}
            />

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionContacts
              realtorContact={form?.realtor || ""}
              notaryContact={form?.notary || ""}
              propertyManagerContact={form?.propertyManager || ""}
            />

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionDocuments
              documents={form.documents}
            />

            <hr className="my-6 border-[#E7E7E7]" />

            <div className='bg-[#F7F9FB] w-full p-3 rounded-lg flex flex-col gap-3'>
              <div className='flex justify-between items-center'>
                <p className='text-xs'>Value</p>
                <p className='text-sm font-semibold'>{updateValuePrice(form?.totalAmountNeeded)}</p>
              </div>
              <div className='flex justify-between items-center'>
                <p className='text-xs'>Fundraising Duration</p>
                <p className='text-sm font-semibold'>{form?.financingDuration} Days</p>
              </div>
            </div>

            <hr className="my-6 border-[#D9DFDF]" />
            <div className="flex justify-between mt-8">
              <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer" onClick={onPrev}>
                Previous
              </button>
              <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold flex items-center gap-2 cursor-pointer" onClick={handleSubmit}>
                <FaCheck /> Submit Listing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionReview;
