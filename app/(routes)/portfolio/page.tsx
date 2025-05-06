"use client"
import React from 'react';
import Image from 'next/image';
import { FiUsers } from 'react-icons/fi';
import IconArrowUp from '@/app/_assets/svg/IconArrowUp';
import { useRouter } from 'next/navigation';

const properties = [
  {
    id: 1,
    name: "Villa Ombak Biru",
    type: "House",
    location: "Canggu, Indonesia",
    ownership: "Leasehold (20 Years)",
    value: "$132,000",
    tokensOwned: 48,
    ownershipPercentage: "23.42%",
    adr: "$123.23",
    image: "/images/villa-ombak-biru.png",
    avatars: [
      "/images/buyer1.png",
      "/images/buyer2.png",
      "/images/buyer3.png",
    ],
    buyerCount: 250,
  },
  {
    id: 2,
    name: "Villa Ombak Biru",
    type: "House",
    location: "Canggu, Indonesia",
    ownership: "Leasehold (20 Years)",
    value: "$132,000",
    tokensOwned: 48,
    ownershipPercentage: "23.42%",
    adr: "$123.23",
    image: "/images/summer-breeze-resort3.png",
    avatars: [
      "/images/buyer1.png",
      "/images/buyer2.png",
      "/images/buyer3.png",
    ],
    buyerCount: 250,
  },
  {
    id: 3,
    name: "Villa Ombak Biru",
    type: "House",
    location: "Canggu, Indonesia",
    ownership: "Leasehold (20 Years)",
    value: "$132,000",
    tokensOwned: 48,
    ownershipPercentage: "23.42%",
    adr: "$123.23",
    image: "/images/summer-breeze-resort4.png",
    avatars: [
      "/images/buyer1.png",
      "/images/buyer2.png",
      "/images/buyer3.png",
    ],
    buyerCount: 250,
  },
];

const MyPortfolio = () => {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-[#F8F8F7]">
      <div className="max-w-[1120px] mx-auto p-6">
        {/* Header */}
        <h1 className="text-2xl font-openSans font-semibold mb-6">My Portfolio</h1>

        {/* Property List */}
        <div className="space-y-4">
          {properties.map((property) => (
            <div
              key={property.id}
              className="flex max-md:flex-col items-center bg-white rounded-xl shadow-sm border border-[#D9DFDF] p-4"
            >
              {/* Gambar Properti */}
              <div className="max-md:w-[288px] w-[320px] h-[167px] relative flex-shrink-0">
                <Image
                  src={property.image}
                  alt={property.name}
                  layout="fill"
                  objectFit="cover"
                  className="rounded-lg"
                />
              </div>

              {/* Informasi Properti */}
              <div className="max-md:mt-2 flex-1 px-4">
                <h2 className="text-[#222222] font-openSans font-semibold">{property.name}</h2>
                <p className="text-sm text-[#6D6D6D]">
                  {property.type} in {property.location} | {property.ownership}
                </p>

                {/* Nilai Properti */}
                <div className="flex items-center gap-4 mt-4">
                  <div className='bg-[#F7F9FB] py-2 px-3 flex gap-3 rounded-lg items-center'>
                    <div>
                      <p className="text-xs text-[#6D6D6D]">Value</p>
                      <p className="max-md:text-xs text-sm font-openSans font-semibold">{property.value}</p>
                    </div>
                    <div className='h-[39px] w-[1px] bg-[#D9DFDF]'>
                    </div>
                    <div>
                      <p className="text-xs text-[#6D6D6D] whitespace-nowrap">You Own</p>
                      <p className='text-[#6D6D6D] text-xs'>
                        <span className="font-openSans font-semibold text-[#222222]">{property.tokensOwned} Tokens</span>{" "}
                        ({property.ownershipPercentage})
                      </p>
                    </div>
                  </div>
                  <div className='flex rounded-full py-[5.5px] pl-2 pr-4 border border-[#D9DFDF] gap-2 items-center'>
                    <div className='w-7 h-7 bg-[#00272C] rounded-full p-2'>
                      <div className='w-3 h-3'>
                        <IconArrowUp />
                      </div>
                    </div> 
                    <div>
                      <p className="text-[10px] text-[#6D6D6D]">ADR</p>
                      <p className="text-sm font-openSans font-semibold">{property.adr}</p>
                    </div>
                  </div>
                </div>

                <div className='flex justify-between mt-4'>
                  {/* Avatars */}
                  <div className="flex items-center -space-x-[10px]">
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
                    <div className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] !font-openSans font-semibold">
                      <FiUsers />
                      {property.buyerCount || 250}
                    </div>
                  </div>

                  {/* Tombol View DAO */}
                  <button
                    className="bg-[#00272C] text-white px-6 py-[9.5px] rounded-xl text-sm whitespace-nowrap font-openSans font-semibold cursor-pointer"
                    onClick={() => router.push(`/dao/${property.id}`)}
                  >
                    View DAO
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyPortfolio;
