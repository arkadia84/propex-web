"use client";

import Image from "next/image";
import React, { useState } from "react";
import { TagIcon, UsersIcon } from "../../Icons";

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
  const [selectedImage, setSelectedImage] = useState(
    property?.image?.[0] || "https://via.placeholder.com/300x200"
  );

  return (
    <div
      style={{ boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.16)" }}
      className="relative z-0 w-[240px] rounded-xl border border-[#F2F2F280] bg-white p-2 max-md:w-full"
    >
      {/* Label Status */}
      {property.status.title && (
        <div className="font-openSans-semibold shadow-card-status absolute -top-2 left-4 z-10 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm text-black">
          <div className="h-4 w-4">{property.status.icon}</div>
          {property.status.title}
        </div>
      )}
      {/* Gambar Properti */}
      <div className="relative">
        <Image
          src={selectedImage || "https://via.placeholder.com/300x200"} // Dummy image jika tidak ada gambar
          alt={property.title}
          width={224}
          height={186}
          className="h-[186px] w-full rounded-xl object-cover"
        />
        <div className="absolute right-2 bottom-2 z-10 mt-3 flex items-center gap-1">
          {property.image.map((image: string, idx: number) => (
            <button
              key={idx}
              className={`${image === selectedImage ? "bg-[#FFFFFF]" : "bg-[#FFFFFF99]"} ${idx === property.image.length - 1 ? "h-1 w-1" : "h-1.5 w-1.5"} cursor-pointer rounded-full`}
              onClick={() => setSelectedImage(image)}
            />
          ))}
        </div>
        {/* Avatars Pembeli */}
        <div className="absolute -bottom-2 left-2 mt-3 flex items-center -space-x-[10px]">
          {property.avatars.map((avatar: string, index: number) => (
            <Image
              key={index}
              src={avatar}
              alt={`Buyer ${index + 1}`}
              width={30}
              height={30}
              className="h-[30px] w-[30px] rounded-full border border-white"
            />
          ))}
          <div className="font-openSans-semibold flex gap-1 rounded-full border border-white bg-[#F6FFDC] px-2 py-1 text-xs text-[#222222]">
            <UsersIcon />
            {property.extraBuyers || 250}
          </div>
        </div>
        <div className="absolute -bottom-2 left-2 mt-3 flex items-center -space-x-[10px]">
          {property.avatars.map((avatar: string, index: number) => (
            <Image
              key={index}
              src={avatar}
              alt={`Buyer ${index + 1}`}
              width={30}
              height={30}
              className="h-[30px] w-[30px] rounded-full border border-white"
            />
          ))}
          <div className="font-openSans-semibold flex gap-1 rounded-full border border-white bg-[#F6FFDC] px-2 py-1 text-xs text-[#222222]">
            <UsersIcon />
            {property.extraBuyers || 250}
          </div>
        </div>
      </div>

      <div className="mt-4 mb-2 px-3">
        {/* Nama Properti */}
        <h2 className="font-openSans-semibold text-sm text-[#222222]">
          {property.title || "Property Name"}
        </h2>
        <div className="">
          {/* Lokasi Properti */}
          <p className="text-[10px] text-[#6D6D6D]">
            {property.location || "Location"} | {property.ownership || "Ownership Type"}
          </p>
        </div>
      </div>

      <div className="px-1">
        <div className="mt-3 flex items-center justify-between gap-2">
          <div
            className={`flex ${property.value > 0 ? "flex-col" : "justify-between !py-[13px]"} w-full gap-1 rounded-lg bg-[#F7F9FB] px-2 py-1`}
          >
            <div className="flex items-center gap-1">
              <Image
                src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                alt="USD Coin"
                width={12}
                height={12}
                className="h-3 w-3"
              />
              <p className="text-xs text-[#222222]">
                <span className="font-openSans-semibold">
                  {property.pricePerToken ? property.pricePerToken : "0"}
                </span>{" "}
                / Token
              </p>
            </div>
            {/* <p className="text-[10px] text-[#6D6D6D]">Min. {property.minToken || 3} Token</p> */}
            <p className="text-[10px] text-[#6D6D6D]">Per Token</p>
          </div>
          {!!property.value && (
            <div className="flex w-full items-center gap-2 rounded-lg border border-[#D9DFDF] px-[6px] py-[5px] pr-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <TagIcon className="text-secondary size-2.5" />
                  <span className="text-[10px] text-[#6D6D6D]">Value</span>
                </div>
                <span className="font-openSans-semibold text-xs">
                  ${property.value.toLocaleString() || "0.00"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-[6px] w-full rounded-full bg-gray-200">
            <div
              className="h-[6px] rounded-full bg-[#00272C]"
              style={{ width: `${property.soldPercentage || 0}%` }}
            ></div>
          </div>
          <p className="text-xs text-[#6D6D6D]">
            {property.soldPercentage ? `${property.soldPercentage}%` : "0%"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
