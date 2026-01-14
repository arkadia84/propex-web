"use client";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import {
  MdKeyboardDoubleArrowDown,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import PropertyCard from "./PropertyCard";
import IconFire from "@/app/_assets/svg/IconFire";
import IconSellingFast from "@/app/_assets/svg/IconSellingFast";
import dynamic from "next/dynamic";
import FilterTabs from "./FilterTabs2";
import FilterModal from "./FilterModal";

const PropertyMap = dynamic(() => import("./PropertyMap"), { ssr: false });

interface PropertyStatus {
  title: string;
  icon?: React.ReactNode;
}

interface Property {
  id: number;
  title: string;
  location: string;
  ownership: string;
  pricePerToken: number;
  value: number;
  soldPercentage: number;
  minToken: number;
  status: PropertyStatus;
  image: string[];
  avatars: string[];
  extraBuyers: number;
  coordinates?: number[]; // [longitude, latitude]
  soldAmount: number;
  totalTokens: number;
  type: "resort" | "house" | "apartment";
}

export default function SectionMap() {
  const t = useTranslations("section_map");
  // const [_blurOpacity, setBlurOpacity] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<
    number | undefined
  >(undefined);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const properties: Property[] = [
    {
      id: 1,
      title: "Blue Lotus Villa",
      location: "Canggu, Indonesia",
      ownership: t("leasehold"),
      pricePerToken: 60,
      value: 30000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: t("hot_deal"),
        icon: <IconFire />,
      },
      image: [
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort4.png",
      ],
      avatars: [
        "/images/buyer1.png",
        "/images/buyer2.png",
        "/images/buyer3.png",
      ],
      extraBuyers: 250,
      coordinates: [115.1731, -8.8182],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
    {
      id: 2,
      title: "Summer Breeze Resort",
      location: "Canggu, Indonesia",
      ownership: t("freehold"),
      pricePerToken: 60,
      value: 30000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: t("selling_fast"),
        icon: <IconSellingFast />,
      },
      image: [
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png",
      ],
      avatars: ["/images/buyer1.png"],
      extraBuyers: 1,
      coordinates: [115.1567, -8.7913],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
    {
      id: 3,
      title: "Villa Ombak Biru",
      location: "Canggu, Indonesia",
      ownership: t("leasehold"),
      pricePerToken: 60,
      value: 200000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: "",
      },
      image: [
        "/images/villa-ombak-biru.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png",
      ],
      avatars: [
        "/images/buyer1.png",
        "/images/buyer2.png",
        "/images/buyer3.png",
      ],
      extraBuyers: 250,
      coordinates: [115.1318, -8.6478],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
    {
      id: 4,
      title: "Villa Ombak Biru",
      location: "Canggu, Indonesia",
      ownership: t("leasehold"),
      pricePerToken: 60,
      value: 40000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: "",
      },
      image: [
        "/images/summer-breeze-resort2.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png",
      ],
      avatars: [
        "/images/buyer1.png",
        "/images/buyer2.png",
        "/images/buyer3.png",
      ],
      extraBuyers: 250,
      coordinates: [115.2625, -8.6953],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
    {
      id: 5,
      title: "Villa Ombak Biru",
      location: "Canggu, Indonesia",
      ownership: t("leasehold"),
      pricePerToken: 60,
      value: 35000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: "",
      },
      image: [
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort4.png",
      ],
      avatars: [
        "/images/buyer1.png",
        "/images/buyer2.png",
        "/images/buyer3.png",
      ],
      extraBuyers: 250,
      coordinates: [115.092, -8.5859],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
    {
      id: 6,
      title: "Villa Ombak Biru",
      location: "Canggu, Indonesia",
      ownership: t("leasehold"),
      pricePerToken: 60,
      value: 60000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: "",
      },
      image: [
        "/images/summer-breeze-resort4.png",
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png",
      ],
      avatars: [
        "/images/buyer1.png",
        "/images/buyer2.png",
        "/images/buyer3.png",
      ],
      extraBuyers: 250,
      coordinates: [115.1265, -8.5083],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort",
    },
  ];

  const toggleMobileExpand = () => {
    setIsMobileExpanded(!isMobileExpanded);
  };

  return (
    <div className="relative w-full">
      {/* Mobile View */}
      <div className="md:hidden relative h-screen flex flex-col">
        {/* Map */}
        <div
          className={`relative transition-all duration-300 ease-in-out ${isMobileExpanded ? "h-[30vh]" : "h-[70vh]"}`}
        >
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={false}
          />
        </div>

        {/* Bottom Sheet */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-[32px] transition-all duration-300 ease-in-out ${isMobileExpanded ? "h-[70vh]" : "h-[40vh]"}`}
        >
          <div className="relative flex flex-col h-full">
            {/* Handle */}
            <button
              onClick={toggleMobileExpand}
              className="absolute -top-5 right-5 z-20 rounded-full bg-[#F6FFDC] p-3 cursor-pointer"
            >
              {isMobileExpanded ? (
                <MdKeyboardDoubleArrowDown size={24} />
              ) : (
                <MdKeyboardDoubleArrowUp size={24} />
              )}
            </button>

            {/* Content */}
            <div className="px-4 flex-1 overflow-y-auto">
              <div className="mb-4 mt-4">
                <p className="text-xs font-semibold text-[#222222]">
                  {t("showing_properties", { count: properties.length })}
                </p>
              </div>

              <FilterTabs setIsModalOpen={setIsModalOpen} isMinimized={false} />

              <div className="mt-4 space-y-4">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop View */}
      <div
        className={`bg-white rounded-2xl p-3 grid ${isMinimized ? "grid-cols-1 md:grid-cols-[272px_auto]" : "grid-cols-1 max-sm:grid-cols-1 max-lg:grid-cols-[522px_auto] lg:grid-cols-[784px_auto]"} gap-4 bg-[#D9E0EC33] max-md:hidden`}
      >
        {/* Left Section */}
        <div className="mt-6 mb-4 w-full relative px-4">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className={`absolute top-0 ${isMinimized ? "-right-[15%]" : "-right-[5%]"} z-20 rounded-full bg-[#F6FFDC] p-3 cursor-pointer`}
          >
            {isMinimized ? (
              <MdKeyboardDoubleArrowRight size={24} />
            ) : (
              <MdKeyboardDoubleArrowLeft size={24} />
            )}
          </button>

          {/* Filter Tabs */}
          <div className="mb-4 w-full">
            <FilterTabs
              setIsModalOpen={setIsModalOpen}
              isMinimized={isMinimized}
            />
          </div>

          {/* Grid Card */}
          <div
            className={`relative justify-items-center grid grid-cols-1 ${isMinimized ? "grid-cols-1 lg:max-h-screen lg:overflow-y-auto" : "lg:grid-cols-3"} gap-x-4 gap-y-4 z-0`}
          >
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {/* <Image
            src="/images/blur-effect.png"
            alt='blur-effect'
            width={0}
            height={100}
            className={`fixed bottom-0 left-0 ${isMinimized ? "max-lg:w-[272px] lg:w-[272px]" : "max-lg:w-[522px] lg:w-[784px]"} h-auto object-cover z-10 transition-opacity duration-300 pointer-events-none`}
            style={{ opacity: blurOpacity }}
          /> */}
        </div>

        {/* Right Section */}
        <div className="w-full h-full">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={isMinimized}
          />
        </div>
      </div>

      <FilterModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
