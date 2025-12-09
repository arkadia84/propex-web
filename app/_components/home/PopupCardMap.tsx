import React from "react";
import Image from "next/image";
import { FiUsers } from "react-icons/fi";
import { IoMdPricetags } from "react-icons/io";
import { useRouter } from "next/navigation";
import { FaX } from "react-icons/fa6";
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
  type: "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land";
  customUrl?: string;
  isComingSoon?: boolean;
  isSoldOut?: boolean;
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
}

const PopupCardMap = ({ property, onClose }: { property: Property; onClose?: () => void }) => {
  const router = useRouter();
  return (
    <div className="relative w-[580px] max-w-full rounded-xl bg-white p-2">
      {property.status.title && (
        <div className="absolute -top-4 left-3 z-20 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-medium text-black shadow-md">
          <div className="h-4 w-4">{property.status.icon}</div>
          <span>{property.status.title}</span>
        </div>
      )}
      <div className="flex flex-row max-lg:flex-col">
        {/* Left side - Property Image */}
        <div className="relative">
          <Image
            src={property.image[0]}
            alt={property.title}
            width={250.8}
            height={193}
            className="h-[193px] w-full rounded-xl object-cover max-lg:mb-4 lg:w-[250.8px]"
          />
          <button
            onClick={onClose}
            className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#00272C] lg:hidden"
          >
            <FaX size={12} />
          </button>
        </div>

        {/* Right side - Property Details */}
        <div className="flex-1 lg:pl-4">
          {/* Nama Properti */}
          <h2 className="!font-openSans text-sm font-semibold text-[#222222]">
            {property.title || "Property Name"}
          </h2>
          <div className="mt-1 mb-4">
            {/* Lokasi Properti */}
            <p className="text-[10px] text-[#6D6D6D]">
              {property.location || "Location"} | {property.ownership || "Ownership Type"}
            </p>
          </div>

          <div className="mb-4">
            <div className="mt-3 flex items-center justify-between gap-2">
              <div
                className={`flex w-full ${property.value > 0 ? "flex-col" : "justify-between !py-[13px]"} w-full gap-1 rounded-lg bg-[#F7F9FB] px-2 py-1`}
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
                    <span className="!font-openSans font-semibold">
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
                      <IoMdPricetags color="#6D6D6D" size={10} />
                      <span className="text-[10px] text-[#6D6D6D]">Value</span>
                    </div>
                    <span className="!font-openSans text-xs font-semibold">
                      ${property.value.toLocaleString() || "0.00"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="mb-1 flex justify-between">
              <span className="text-xs text-gray-500">{property?.soldPercentage || 0}%</span>
              <span className="text-xs text-gray-500">
                {property?.soldAmount || 0}/{property?.totalTokens || 0} Token
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-[#00272C]"
                style={{ width: `${property.soldPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Avatars and CTA */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center -space-x-[10px]">
              {property.avatars.slice(0, 3).map((avatar: string, index: number) => (
                <Image
                  key={index}
                  src={avatar}
                  alt={`Buyer ${index + 1}`}
                  width={30}
                  height={30}
                  className="h-[30px] w-[30px] rounded-full border border-white"
                />
              ))}
              <div className="!font-openSans flex gap-1 rounded-full border border-white bg-[#F6FFDC] px-2 py-1 text-xs font-semibold text-[#222222]">
                <FiUsers />
                {property.extraBuyers}
              </div>
            </div>

            <button
              className={`cursor-pointer rounded-lg bg-[#00272C] px-6 py-2 text-sm font-medium whitespace-nowrap text-white disabled:cursor-not-allowed disabled:bg-gray-300`}
              disabled={property.soldAmount === property.totalTokens}
              onClick={() => {
                if (property.soldAmount !== property.totalTokens) {
                  router.push(`/property/${property.customUrl || property.id}`);
                }
              }}
            >
              {property.isComingSoon ? "Coming Soon" : property.isSoldOut ? "Sold Out" : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopupCardMap;
