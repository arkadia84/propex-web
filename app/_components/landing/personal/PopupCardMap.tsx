import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiUsers } from "react-icons/fi";
import { IoMdPricetags } from "react-icons/io";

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
  type: "resort" | "house" | "apartment";
}

const PopupCardMap = ({ property }: { property: Property }) => {
  const t = useTranslations("section_map");
  return (
    <div className="relative bg-white rounded-xl w-[580px] max-w-full">
      {property.status.title && (
        <div className="absolute -top-4 left-3 bg-white text-black text-sm font-openSans-medium px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
          <div className="w-4 h-4">{property.status.icon}</div>
          <span>{property.status.title}</span>
        </div>
      )}
      <div className="flex flex-row">
        {/* Left side - Property Image */}
        <div>
          <Image
            src={property.image[0]}
            alt={property.title}
            width={251}
            height={193}
            className="h-full object-cover rounded-xl"
          />
        </div>

        {/* Right side - Property Details */}
        <div className="flex-1 pl-4">
          {/* Nama Properti */}
          <h2 className="text-sm text-[#222222] font-openSans-semibold">
            {property.title || "Property Name"}
          </h2>
          <div className="">
            {/* Lokasi Properti */}
            <p className="text-[10px] text-[#6D6D6D]">
              {property.location || "Location"} |{" "}
              {property.ownership || "Ownership Type"}
            </p>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mt-3 gap-2">
              <div
                className={`w-full flex ${property.value > 0 ? "flex-col" : "justify-between !py-[13px]"} bg-[#F7F9FB] w-full rounded-lg px-2 py-1 gap-1`}
              >
                <div className="flex gap-1 items-center">
                  <Image
                    src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                    alt="USD Coin"
                    width={12}
                    height={12}
                    className="w-3 h-3"
                  />
                  <p className="text-xs text-[#222222]">
                    <span className="font-openSans-semibold">
                      {property.pricePerToken ? property.pricePerToken : "0"}
                    </span>{" "}
                    / {t("token")}
                  </p>
                </div>
                {/* <p className="text-[10px] text-[#6D6D6D]">Min. {property.minToken || 3} Token</p> */}
                <p className="text-[10px] text-[#6D6D6D]">{t("per_token")}</p>
              </div>
              {!!property.value && (
                <div className="w-full flex gap-2 border border-[#D9DFDF] rounded-lg py-[5px] px-[6px] pr-4 items-center">
                  <div className="flex flex-col">
                    <div className="flex gap-1 items-center">
                      <IoMdPricetags color="#6D6D6D" size={10} />
                      <span className="text-[#6D6D6D] text-[10px]">{t("value")}</span>
                    </div>
                    <span className="text-xs font-openSans-semibold">
                      ${property.value.toLocaleString() || "0.00"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between mb-1">
              <span className="text-sm">{property.soldPercentage}%</span>
              <span className="text-sm text-gray-500">
                {property.soldAmount}/{property.totalTokens} {t("token")}
              </span>
            </div>
            <div className="w-full bg-gray-200 h-1.5 rounded-full">
              <div
                className="bg-[#00272C] h-1.5 rounded-full"
                style={{ width: `${property.soldPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Avatars and CTA */}
          <div className="flex items-center justify-between">
            <div className="flex items-center -space-x-[10px]">
              {property.avatars.map((avatar: string, index: number) => (
                <Image
                  key={index}
                  src={avatar}
                  alt={`Buyer ${index + 1}`}
                  width={30}
                  height={30}
                  className="w-[30px] h-[30px] rounded-full border border-white"
                />
              ))}
              <div className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] font-openSans-semibold">
                <FiUsers />
                {property.extraBuyers || 250}
              </div>
            </div>

            <button className="bg-[#00272C] text-white font-openSans-medium py-2 px-6 rounded-lg text-sm cursor-pointer">
              {t("buy_now")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopupCardMap;
