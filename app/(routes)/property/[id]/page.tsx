"use client"
import React, { useState } from 'react';
import ImageGallery from '@/app/_components/property/ImageGallery';
import { FaBed, FaBath } from "react-icons/fa";
import { PiRuler } from "react-icons/pi";
import { FaAirbnb, FaArrowLeft } from "react-icons/fa6";
import { FiExternalLink, FiUsers } from "react-icons/fi";
import { useRouter } from 'next/navigation';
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

const MapBoxLocation = dynamic(() => import("@/app/_components/property/MapboxLocation"), { ssr: false })

const PropertyPage = () => {
  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false)
  const router = useRouter()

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
        <ImageGallery />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 mt-6">
          {/* Left/Main Content */}
          <div className="flex-1 max-w-[614px]">
            {/* Title & Info */}
            <h1 className="text-2xl font-bold mb-1">Villa Melodia</h1>
            <div className="text-[#6D6D6D] text-sm mb-3">
              House in Canggu, Indonesia | Freehold
            </div>
            {/* Property Info Badges */}
            <div className="flex justify-between items-end flex-wrap gap-2 mb-6">
              <div className='flex gap-2'>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBed className="text-[#00272C]" /> 4 Bedroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <FaBath className="text-[#00272C]" /> 2 Bathroom
                </span>
                <span className="flex items-center gap-2 bg-[#F5F5F4] px-3 py-1 rounded-lg text-xs h-8">
                  <PiRuler className="text-[#00272C]" /> 240 m²
                </span>
              </div>
              <span className="flex items-center gap-2 px-4 py-[9px] rounded-xl text-sm border border-[#D9DFDF] font-openSans font-semibold">
                <FaAirbnb className="text-[#FF5A5F]" /> Airbnb Listing <FiExternalLink />
              </span>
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
                Nuansa Bukit Bitung merupakan sebuah kawasan hunian yang berlokasi di Jl. Bitungsari, Bitung Sari, Kec. Ciawi, Kabupaten Bogor, Jawa Barat 16720.
              </p>
              <p className="text-[#222] text-sm">
                Sebuah hunian rasa villa di lokasi dataran tinggi dengan udara yang sejuk khas pegunungan. Hadir dengan keindahan panorama Gunung Pangrango dan Gunung Salak yang akan memanjakan mata penghuni setiap harinya. Dirancang khusus dengan konsep desain rumah minimalis yang sangat cocok dijadikan pilihan tempat beristirahat bersama keluarga.
              </p>
              <button className="text-[#00272C] font-semibold mt-4 text-sm flex gap-2 items-center cursor-pointer">
                View more <IoIosArrowDown />
              </button>
            </div>
            {/* Location Section */}
            <div className="mb-4">
              <h2 className="font-semibold mb-4 text-lg">Location</h2>
              <div className="rounded-xl overflow-hidden border border-[#E7E7E7] w-full h-[240px] mb-4">
                <MapBoxLocation lng={115.1731} lat={-8.8182} />
              </div>
              <div className="text-sm text-[#6D6D6D]">
                Jl. Kayu Tulang Gang Teratai No.8, Canggu, Kec. Canggu, Indonesia
              </div>
            </div>

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionPerks />

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionContacts />

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionDocuments />

            <hr className="my-6 border-[#E7E7E7]" />

            <PropertyExtraContent />

            <hr className="my-6 border-[#E7E7E7]" />

            <SectionRecommendation />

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
                <span className="text-2xl font-bold">60 USDC</span>
              </div>
              <div className="flex justify-between text-xs text-[#6D6D6D] mb-4">
                <div className='flex flex-col gap-1'>
                  <div className="flex items-center gap-1">
                    <span>Value</span>
                  </div>
                  <div className="font-semibold text-[#222] flex gap-1 items-center text-sm">
                    <AiOutlineTag size={14} />
                    $30,000,000
                  </div>
                </div>
                <div className='flex flex-col gap-1'>
                  <div className="flex items-center gap-1">
                    <span>Members</span>
                  </div>
                  <div className="font-semibold text-[#222] flex gap-1 items-center text-sm">
                    <FiUsers />
                    250
                  </div>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-[#6D6D6D] mb-2">
                  <span>Total Raised</span>
                  <span>67%</span>
                </div>
                <div className="w-full h-2 bg-[#E7E7E7] rounded-full overflow-hidden">
                  <div className="h-2 bg-[#00272C] rounded-full" style={{ width: "67%" }}></div>
                </div>
              </div>
              <div className='flex flex-col gap-3 mb-4 bg-[#F7F9FB] rounded-lg p-3'>
                <div className="flex justify-between text-xs">
                  <span className='text-[#222222]'>Remaining</span>
                  <span className="text-[#222] font-semibold">500/1200 Token</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className='text-[#222222]'>Min. Purchase</span>
                  <span className="text-[#222] font-semibold">5 Token</span>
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
      <ModalBuyToken
        visible={visibleModalBuyToken}
        setVisible={setVisibleModalBuyToken}
      />
    </div>
  );
};

export default PropertyPage;
