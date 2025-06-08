"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  MdKeyboardDoubleArrowDown,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import PropertyCard from "../../_components/home/PropertyCard";
import FilterTabs from "../../_components/home/FilterTabs";
import IconSellingFast from "@/app/_assets/svg/IconSellingFast";
import FilterModal from "@/app/_components/home/FilterModal";
import dynamic from "next/dynamic";
import { getProperty } from "../../_services/property";
import { DataProperty, PropertyParams } from "../../_types/property";
import PropertyCardSkeleton from "../../_components/home/PropertyCardSkeleton";

const PropertyMap = dynamic(() => import("@/app/_components/home/PropertyMap"), { ssr: false });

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

export default function HomePage() {
  const [blurOpacity, setBlurOpacity] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | undefined>(undefined);
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [isHidePropList, setIsHidePropList] = useState(false);

  const [params, setParams] = useState<PropertyParams>({
    filterKeys: "",
    filterOperators: "",
    filterValues: "",
    orderBy: "",
    page: 1,
    limit: 25,
  });

  const getData = async (currentParams: PropertyParams) => {
    try {
      setIsLoading(true);
      const response = await getProperty(currentParams);
      const mappedProperties = response.data.data.map((property: DataProperty) => ({
        id: property.id,
        title: property.name,
        location: `${property.city?.name || ""}`,
        ownership: property.leaseDuration
          ? `Leasehold (${property.leaseDuration} Years)`
          : "Freehold",
        pricePerToken: property.tokenPrice,
        value: property.value,
        soldPercentage: Math.round((property.tokenPurchased / property.tokenTotal) * 100),
        minToken: property.minPurchase,
        status: {
          title: property.isHotDeal ? "Hot Deal" : property.isSellingFast ? "Selling Fast" : "",
          icon: property.isHotDeal ? (
            "🔥"
          ) : property.isSellingFast ? (
            <IconSellingFast />
          ) : undefined,
        },
        image: property.medias.map((media) => media.url),
        avatars: property.ownerships.map((o) => o.user.profilePicture || "/images/buyer1.png"),
        extraBuyers: property.totalInvestors,
        coordinates:
          property.latitude && property.longitude
            ? [property.longitude, property.latitude]
            : undefined,
        soldAmount: property.tokenPurchased,
        totalTokens: property.tokenTotal,
        type: (property.type === 1 ? "resort" : property.type === 2 ? "house" : "apartment") as
          | "resort"
          | "house"
          | "apartment",
      })) as Property[];
      setProperties(mappedProperties);
    } catch (error) {
      console.error("Error fetching properties:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getData(params);
  }, [params]);

  useEffect(() => {
    const handleScroll = () => {
      // Mendapatkan posisi scroll saat ini
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

      // Mendapatkan total tinggi scroll
      const scrollHeight = document.documentElement.scrollHeight;

      // Mendapatkan tinggi viewport
      const clientHeight = document.documentElement.clientHeight;

      // Menghitung jarak dari bottom
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

      // Mulai fade out ketika sudah mendekati 200px dari bottom
      const fadeStartDistance = 200;

      if (distanceFromBottom < fadeStartDistance) {
        // Ubah opacity dari 1 ke 0 saat mendekati bottom
        const newOpacity = distanceFromBottom / fadeStartDistance;
        setBlurOpacity(Math.max(0, newOpacity));
      } else {
        setBlurOpacity(1);
      }
    };

    // Menambahkan event listener untuk scroll
    window.addEventListener("scroll", handleScroll);

    // Clean up event listener saat komponen unmount
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleFilterChange = (newParams: PropertyParams) => {
    setParams(newParams);
  };

  const toggleMobileExpand = () => {
    setIsMobileExpanded(!isMobileExpanded);
  };

  return (
    <div className="relative w-full">
      {/* Mobile View */}
      <div className="relative flex h-[calc(100vh-72px)] flex-col md:hidden">
        {/* Map */}
        <div className="relative flex-1  h-[calc(100vh-72px)]">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={false}
            setIsHidePropList={setIsHidePropList}
          />
        </div>

        {/* Bottom Sheet */}
        <div
          className={`fixed right-0 bottom-0 left-0 transform rounded-t-[32px] bg-white transition-all duration-300 ease-in-out ${isMobileExpanded ? "h-[85vh]" : "h-[50vh]"} ${isHidePropList ? "hidden" : "block"}`}
        >
          <div className="relative flex h-full flex-col">
            {/* Handle */}
            <button
              onClick={toggleMobileExpand}
              className={`absolute -top-5 right-5 z-20 cursor-pointer rounded-full bg-[#F6FFDC] p-3`}
            >
              {isMobileExpanded ? (
                <MdKeyboardDoubleArrowDown size={24} />
              ) : (
                <MdKeyboardDoubleArrowUp size={24} />
              )}
            </button>
            {/* <button 
              onClick={toggleMobileExpand}
              className="w-full flex justify-center items-center pt-4 pb-2"
            >
              <IoChevronDownOutline size={24} className={`transform transition-transform duration-300 ${isMobileExpanded ? 'rotate-180' : ''}`} />
            </button> */}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4">
              <div className="mt-4 mb-4">
                <p className="text-xs font-semibold text-[#222222]">
                  Showing {properties.length || 0} Properties
                </p>
              </div>

              <FilterTabs
                setIsModalOpen={setIsModalOpen}
                isMinimized={false}
                onFilterChange={handleFilterChange}
                currentParams={params}
              />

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
      {/* <div className={`bg-white rounded-2xl p-3 grid ${isMinimized ? "grid-cols-1 md:grid-cols-[272px_auto]" : "grid-cols-1 max-sm:grid-cols-1 max-lg:grid-cols-[522px_auto] lg:grid-cols-[784px_auto]"} gap-4 bg-[#D9E0EC33] max-md:hidden`}></div> */}
      <div
        style={{ height: `calc(100vh - 72px)` }}
        className={`hidden overflow-hidden transition-all duration-500 md:grid ${isMinimized ? "grid-cols-1 md:grid-cols-[272px_auto]" : "grid-cols-1 max-lg:grid-cols-[522px_1fr] max-sm:grid-cols-1 lg:grid-cols-[784px_1fr]"} gap-y-4 bg-[#D9E0EC33]`}
      >
        {/* Left Section */}
        <div className={`relative w-full px-4 ${isMinimized ? "mt-6" : "mt-6"} mb-4`}>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className={`absolute top-0 ${isMinimized ? "-right-[24px]" : "-right-[24px]"} z-20 cursor-pointer rounded-full bg-[#F6FFDC] p-3 shadow-md`}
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
              onFilterChange={handleFilterChange}
              currentParams={params}
              countProperties={properties.length}
            />
          </div>

          {/* Grid Card */}
          <div
            className={`relative grid max-h-screen grid-cols-1 justify-items-center overflow-y-auto pt-2 ${isMinimized ? "grid-cols-1" : "lg:grid-cols-3"} z-0 gap-x-4 gap-y-4`}
          >
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => <PropertyCardSkeleton key={idx} />)
            ) : properties.length !== 0 ? (
              properties.map((property) => <PropertyCard key={property.id} property={property} />)
            ) : (
              <div className="col-span-full mx-auto flex h-full w-full flex-col items-center justify-center py-16">
                <div className="mb-6">
                  <Image
                    src="/images/icon-empty.png"
                    alt="No listings"
                    width={189}
                    height={221}
                    className="pointer-events-none h-[221px] w-[189px]"
                  />
                </div>
                <p className="text-sm text-gray-500">Oops, nothing here. Try different filters.</p>
              </div>
            )}
          </div>

          <Image
            src="/images/blur-effect.png"
            alt="blur-effect"
            width={0}
            height={100}
            className={`fixed bottom-0 left-0 ${isMinimized ? "max-lg:w-[272px] lg:w-[272px]" : "max-lg:w-[522px] lg:w-[784px]"} pointer-events-none z-10 h-auto object-cover transition-opacity duration-300`}
            style={{ opacity: blurOpacity }}
          />
        </div>

        {/* Right Section */}
        <div className="h-[calc(100vh-72px)] w-full">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={isMinimized}
          />
        </div>
      </div>

      <FilterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onFilterChange={handleFilterChange}
        currentParams={params}
      />
    </div>
  );
}
