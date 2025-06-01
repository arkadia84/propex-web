"use client";
import React from "react";
import Image from "next/image";
import Carousel from "../Carousel";
import { ILink, IMarketData } from "@/app/_types/property";
import { useLinkPreview } from "@/app/_hooks/useLinkPreview";

const LinkItem = ({ url }: { url: string }) => {
  const { title, image, siteName, isLoading, error } = useLinkPreview(url);
  const domain = new URL(url).hostname.replace('www.', '');
  const fallbackImage = 'https://via.placeholder.com/300x200?text=No+Image';

  if (isLoading) {
    return (
      <div className="h-full animate-pulse rounded-xl border border-[#E7E7E7] bg-white p-3">
        <div className="mb-3 h-8 rounded bg-gray-200" />
        <div className="mb-3 h-36 rounded bg-gray-200" />
        <div className="h-4 rounded bg-gray-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full rounded-xl border border-[#E7E7E7] bg-white p-3">
        <p className="text-xs text-[#6D6D6D] break-words">Tidak dapat memuat preview untuk {url}</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden rounded-xl border border-[#E7E7E7] bg-white p-3 shadow-sm w-full max-w-[300px]">
      <div className="mb-3 flex items-center">
        <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
          {siteName ? siteName.charAt(0) : domain.charAt(0)}
        </div>
        <div>
          <div className="font-semibold text-sm">{siteName || domain}</div>
          <div className="text-xs text-[#6D6D6D]">{domain}</div>
        </div>
      </div>
      <div className="relative mb-3 h-36 w-full">
        <Image
          src={image || fallbackImage}
          alt={title}
          fill
          className="rounded-lg object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = fallbackImage;
          }}
        />
      </div>
      <p className="text-sm font-semibold line-clamp-2">{title}</p>
    </div>
  );
};

const LinksSection = ({ links }: { links: ILink[] }) => {
  return (
    <div className="mb-6 w-full">
      <Carousel
        items={links}
        renderItem={(item) => <LinkItem url={item.url} />}
        title="Links"
      />
    </div>
  );
};

const MarketDataSection = ({ marketDatas }: { marketDatas: IMarketData[] }) => {
  const renderMarketItem = (item: IMarketData) => (
    <div className="h-full overflow-hidden rounded-lg border border-[#D9DFDF] bg-white p-3 shadow-sm w-full max-w-[300px]">
      <div className="mb-2">
        <div className="font-semibold text-sm">{item.description}</div>
        <div className="text-xs text-[#6D6D6D]">{item.source}</div>
      </div>
      <div className="relative h-32 w-full">
        <Image
          src={item.imageUrl}
          alt={item.description}
          fill
          className="rounded-lg object-cover"
        />
      </div>
    </div>
  );

  return (
    <div className="mb-6 w-full">
      <Carousel items={marketDatas} renderItem={renderMarketItem} title="Market Data" />
    </div>
  );
};

export default function PropertyExtraContent({
  links,
  marketDatas,
}: {
  links: ILink[];
  marketDatas: IMarketData[];
}) {
  return (
    <div className="w-full max-w-full px-4 md:px-0 md:max-w-[614px] mx-auto">
      <LinksSection links={links} />
      <hr className="my-6 border-[#E7E7E7]" />
      <MarketDataSection marketDatas={marketDatas} />
    </div>
  );
}