import React, { useState } from 'react';
import Image from 'next/image';
import { FiChevronLeft, FiChevronRight, FiUsers } from "react-icons/fi";
import { IoMdPricetags } from 'react-icons/io';
import { useRouter } from 'next/navigation';
import { cn } from '@/app/_libs/utils';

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
}

const PropertyCard = ({ property }: { property: Property }) => {
  const router = useRouter()

  const [selectedImage, setSelectedImage] = useState(property?.image?.[0] || 'https://via.placeholder.com/300x200');
  const [hovered, setHovered] = useState(false);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = property.image.indexOf(selectedImage);
    const nextIndex = (currentIndex + 1) % property.image.length;
    setSelectedImage(property.image[nextIndex]);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = property.image.indexOf(selectedImage);
    const prevIndex = (currentIndex - 1 + property.image.length) % property.image.length;
    setSelectedImage(property.image[prevIndex]);
  };

  return (
    <div
      onClick={() => router.push("/property/" + property.id)}
      className="relative bg-white rounded-xl w-[240px] max-sm:w-full p-2 border border-[#F2F2F280] z-0 cursor-pointer"
    >
      {/* Label Status */}
      {property.status.title && (
        <div className="absolute -top-2 left-4 text-black text-sm font-openSans font-semibold px-3 py-1 rounded-full shadow-card-status flex items-center gap-1 bg-white rounded-full z-10">
          <div className='w-4 h-4'>
            {property.status.icon}
          </div>
          <p>
            {property.status.title}
          </p>
        </div>
      )}
      {/* Gambar Properti */}
      <div className='relative group'
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Image
          src={selectedImage || 'https://placehold.co/600x400'} // Dummy image jika tidak ada gambar
          alt={property.title}
          width={224}
          height={186}
          className="w-full h-[186px] object-cover rounded-xl"
        />
        {/* Navigation Buttons */}
        {hovered && (
          <>
            <button
              onClick={handlePrev}
              className="hidden md:flex cursor-pointer absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full z-10"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={handleNext}
              className="hidden md:flex cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full z-10"
            >
              <FiChevronRight />
            </button>
          </>
        )}

        {/* Dot Indicator */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 z-10">
          {property.image.map((image: string, idx: number) => (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation(); // prevent parent onClick
                setSelectedImage(image);
              }}
              className={cn(
                image === selectedImage ? "bg-white" : "bg-white/60",
                idx === property.image.length - 1 ? "w-1 h-1" : "w-1.5 h-1.5",
                "rounded-full cursor-pointer"
              )}
            />
          ))}
        </div>

        {/* Avatars Pembeli */}
        <div className="absolute -bottom-2 left-2 flex items-center mt-3 -space-x-[10px]">
          {(property.avatars).map((avatar: string, index: number) => (
            <Image
              key={index}
              src={avatar}
              alt={`Buyer ${index + 1}`}
              width={30}
              height={30}
              className="w-[30px] h-[30px] rounded-full border border-white"
            />
          ))}
          <div className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] font-openSans font-semibold">
            <FiUsers />
            {property.extraBuyers || 250}
          </div>
        </div>
        <div className="absolute -bottom-2 left-2 flex items-center mt-3 -space-x-[10px]">
          {(property.avatars).map((avatar: string, index: number) => (
            <Image
              key={index}
              src={avatar}
              alt={`Buyer ${index + 1}`}
              width={30}
              height={30}
              className="w-[30px] h-[30px] rounded-full border border-white"
            />
          ))}
          <div className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] font-openSans font-semibold">
            <FiUsers />
            {property.extraBuyers || 250}
          </div>
        </div>
      </div>

      <div className="px-3 mt-4">
        {/* Nama Properti */}
        <h2 className="text-sm text-[#222222] font-openSans font-semibold">{property.title || 'Property Name'}</h2>
        <div className=''>
          {/* Lokasi Properti */}
          <p className="text-[10px] text-[#6D6D6D]">{property.location || 'Location'} | {property.ownership || 'Ownership Type'}</p>
        </div>
      </div>

      <div className='px-1 mt-3'>
        <div className="flex items-center justify-between gap-2">
          <div className={`flex ${property.value > 0 ? "flex-col" : "justify-between !py-[13px]"} bg-[#F7F9FB] w-full rounded-lg px-2 py-1 gap-1`}>
            <div className='flex gap-1 items-center'>
              <Image
                src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                alt='USD Coin'
                width={12}
                height={12}
                className='w-3 h-3'
              />
              <p className="text-xs text-[#222222]">
                <span className='font-openSans font-semibold'>{property.pricePerToken ? property.pricePerToken : '0'}</span> / Token
              </p>
            </div>
            {/* <p className="text-[10px] text-[#6D6D6D]">Min. {property.minToken || 3} Token</p> */}
            <p className="text-[10px] text-[#6D6D6D]">Per Token</p>
          </div>
          {property?.value > 0 && (
            <div className='flex gap-2 border border-[#D9DFDF] rounded-lg py-[5px] px-[6px] pr-4 items-center w-full'>
              <div className='flex flex-col'>
                <div className='flex gap-1 items-center'>
                  <IoMdPricetags color='#6D6D6D' size={10} />
                  <span className='text-[#6D6D6D] text-[10px]'>Value</span>
                </div>
                <span className='text-xs font-openSans font-semibold'>${property.value.toLocaleString() || '0.00'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-3 flex items-center gap-2">
          <div className="w-full bg-gray-200 h-[6px] rounded-full">
            <div
              className="bg-[#00272C] h-[6px] rounded-full"
              style={{ width: `${property.soldPercentage || 0}%` }}
            ></div>
          </div>
          <p className="text-xs text-[#6D6D6D]">
            {property.soldPercentage ? `${property.soldPercentage}%` : '0%'}
          </p>
        </div>
      </div>

    </div>
  );
};

export default PropertyCard;
