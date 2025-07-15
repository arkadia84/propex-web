"use client";
import React, { useState } from "react";
import Image from "next/image";
import Carousel from "../Carousel";
import { ILink, IMarketData } from "@/app/_types/property";
import { useLinkPreview } from "@/app/_hooks/useLinkPreview";
import Link from "next/link";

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
      <Link href={url} target="_blank">
        <div className="mb-3 flex items-center">
          <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
            {siteName ? siteName.charAt(0) : domain.charAt(0)}
          </div>
          <div>
            <div className="font-semibold text-sm">{siteName || domain}</div>
            <p className="text-xs text-[#6D6D6D]">{domain}</p>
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
      </Link>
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
  const [modalOpen, setModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Map marketDatas to include index
  const marketDatasWithIndex = marketDatas.map((item, idx) => ({ ...item, _idx: idx }));

  const handleImageClick = (index: number) => {
    setActiveIndex(index);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const renderMarketItem = (item: IMarketData & { _idx: number }) => (
    <div className="h-full overflow-hidden rounded-lg border border-[#D9DFDF] bg-white p-3 shadow-sm w-full max-w-[300px]">
      <div className="mb-2">
        <div className="font-semibold text-sm">{item.description}</div>
        <div className="text-xs text-[#6D6D6D]">{item.source}</div>
      </div>
      <div className="relative h-32 w-full cursor-pointer" onClick={() => handleImageClick(item._idx)}>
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
      <Carousel items={marketDatasWithIndex} renderItem={renderMarketItem} title="Market Data" />
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={closeModal}>
          <button
            className="absolute top-6 right-6 text-white text-3xl z-50 bg-black/40 rounded-full p-2 py-0 hover:bg-black/70 cursor-pointer"
            onClick={e => { e.stopPropagation(); closeModal(); }}
            aria-label="Close"
          >
            &times;
          </button>
          <div className="relative w-[90vw] max-w-3xl h-[60vw] max-h-[80vh] flex items-center justify-center">
            <Image
              src={marketDatas[activeIndex].imageUrl}
              alt={marketDatas[activeIndex].description}
              fill
              className="object-contain rounded-lg"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
            />
          </div>
        </div>
      )}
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
    <div className="w-full max-w-full px-4 md:px-0 md:max-w-[614px] mx-auto max-md:px-0">
      <LinksSection links={links} />
      <hr className="my-6 border-[#E7E7E7]" />
      <MarketDataSection marketDatas={marketDatas} />
    </div>
  );
}