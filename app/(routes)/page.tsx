"use client"
import React, { useEffect, useState } from 'react'
import Image from 'next/image';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from "react-icons/md";
import PropertyCard from '../_components/home/PropertyCard'
import FilterTabs from '../_components/home/FilterTabs';
import IconFire from '@/app/_assets/svg/IconFire';
import IconSellingFast from '@/app/_assets/svg/IconSellingFast';
import FilterModal from '@/app/_components/home/FilterModal';
import dynamic from 'next/dynamic';
import { getProperty } from '../_services/property';

const PropertyMap = dynamic(() => import("@/app/_components/home/PropertyMap"), { ssr: false })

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
  // Untuk data koordinat pada peta
  coordinates?: number[]; // [longitude, latitude]
  soldAmount: number;
  totalTokens: number;
  type: "resort" | "house" | "apartment"
}

export default function HomePage() {
  const [blurOpacity, setBlurOpacity] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | undefined>(undefined);

  const getData = () => {
    getProperty()
      .then((res) => {
        console.log(res.data.data, "ini ress");
      })
      .catch((err) => {
        console.log(err);
      });
  }

  useEffect(() => {
    getData()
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
    window.addEventListener('scroll', handleScroll);
    
    // Clean up event listener saat komponen unmount
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  const properties:Property[] = [
    {
      id: 1,
      title: 'Blue Lotus Villa',
      location: 'Canggu, Indonesia',
      ownership: 'Leasehold (20 Years)',
      pricePerToken: 60,
      value: 30000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: 'Hot Deal',
        icon: <IconFire />
      },
      image: [
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort4.png"
      ],
      avatars: [
        '/images/buyer1.png',
        '/images/buyer2.png',
        '/images/buyer3.png',
      ],
      extraBuyers: 250,
      coordinates: [115.1731, -8.8182],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort"
    },
    {
      id: 2,
      title: 'Summer Breeze Resort',
      location: 'Canggu, Indonesia',
      ownership: 'Freehold',
      pricePerToken: 60,
      value: 30000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: 'Selling Fast',
        icon: <IconSellingFast />
      },
      image: [
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png"
      ],
      avatars: [
        '/images/buyer1.png',
      ],
      extraBuyers: 1,
      coordinates: [115.1567, -8.7913],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort"
    },
    {
      id: 3,
      title: 'Villa Ombak Biru',
      location: 'Canggu, Indonesia',
      ownership: 'Leasehold (20 Years)',
      pricePerToken: 60,
      value: 200000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: ''
      },
      image: [
        "/images/villa-ombak-biru.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png"
      ],
      avatars: [
        '/images/buyer1.png',
        '/images/buyer2.png',
        '/images/buyer3.png',
      ],
      extraBuyers: 250,
      coordinates: [115.1318, -8.6478],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort"
    },
    {
      id: 4,
      title: 'Villa Ombak Biru',
      location: 'Canggu, Indonesia',
      ownership: 'Leasehold (20 Years)',
      pricePerToken: 60,
      value: 40000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: ''
      },
      image: [
        "/images/summer-breeze-resort2.png",
        "/images/summer-breeze-resort.png",
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort4.png"
      ],
      avatars: [
        '/images/buyer1.png',
        '/images/buyer2.png',
        '/images/buyer3.png',
      ],
      extraBuyers: 250,
      coordinates: [115.2625, -8.6953],
      soldAmount: 230,
      totalTokens: 450,
      type: "resort"
    },
    {
      id: 5,
      title: 'Villa Ombak Biru',
      location: 'Canggu, Indonesia',
      ownership: 'Leasehold (20 Years)',
      pricePerToken: 60,
      value: 35000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: ''
      },
      image: [
        "/images/summer-breeze-resort3.png",
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort4.png"
      ],
      avatars: [
        '/images/buyer1.png',
        '/images/buyer2.png',
        '/images/buyer3.png',
      ],
      extraBuyers: 250,
      coordinates: [115.0920, -8.5859],
      soldAmount: 230,
      totalTokens: 450,
      type: "house"
    },
    {
      id: 6,
      title: 'Villa Ombak Biru',
      location: 'Canggu, Indonesia',
      ownership: 'Leasehold (20 Years)',
      pricePerToken: 60,
      value: 60000000,
      soldPercentage: 67,
      minToken: 3,
      status: {
        title: ''
      },
      image: [
        "/images/summer-breeze-resort4.png",
        "/images/summer-breeze-resort.png",
        "/images/blue-lotus-villa.png",
        "/images/summer-breeze-resort3.png"
      ],
      avatars: [
        '/images/buyer1.png',
        '/images/buyer2.png',
        '/images/buyer3.png',
      ],
      extraBuyers: 250,
      coordinates: [115.1265, -8.5083],
      soldAmount: 230,
      totalTokens: 450,
      type: "apartment"
    },
  ];
  return (
    <div className={`grid ${isMinimized ? "grid-cols-[272px_auto]" : "grid-cols-1 max-sm:grid-cols-1 max-lg:grid-cols-[522px_auto] lg:grid-cols-[784px_auto]"} gap-4 bg-[#D9E0EC33]`}>
      {/* Section Kiri */}
      <div className="mt-6 mb-4 w-full relative px-4">
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className={`absolute top-0 ${isMinimized ? "-right-[15%]" : "-right-[5%]"} z-20 rounded-full bg-[#F6FFDC] p-3 cursor-pointer max-sm:hidden`}
        >
          {isMinimized ? <MdKeyboardDoubleArrowRight size={24} /> : <MdKeyboardDoubleArrowLeft size={24} />}
        </button>
        {/* Filter Tabs */}
        <div className="mb-4 w-full">
          <FilterTabs
            setIsModalOpen={setIsModalOpen}
            isMinimized={isMinimized}
          />
        </div>

        {/* Grid Card */}
        <div className={`relative justify-items-center grid grid-cols-1 ${isMinimized ? "grid-cols-1" : "md:grid-cols-2 lg:grid-cols-3"} gap-x-4 gap-y-4 z-0`}>
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>

        <Image
          src="/images/blur-effect.png"
          alt='blur-effect'
          width={0}
          height={100}
          className={`fixed bottom-0 left-0 ${isMinimized ? "max-sm:w-full max-lg:w-[272px] lg:w-[272px]" : "max-sm:w-full max-lg:w-[522px] lg:w-[784px]"} h-auto object-cover z-10 transition-opacity duration-300 pointer-events-none`}
          style={{ opacity: blurOpacity }}
        />
      </div>

      {/* Right Section */}
      <div className="hidden md:block w-full h-full">
        <PropertyMap
          properties={properties}
          selectedPropertyId={selectedPropertyId}
          onPropertySelect={(id) => setSelectedPropertyId(id)}
          isMinimized={isMinimized}
        />
      </div>

      <FilterModal
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  )
}
