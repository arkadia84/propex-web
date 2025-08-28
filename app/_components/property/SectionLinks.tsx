"use client";
import React, { useState } from "react";
import Image from "next/image";
import Carousel from "../Carousel";
import { ILink, IMarketData } from "@/app/_types/property";
import { useLinkPreview } from "@/app/_hooks/useLinkPreview";
import Link from "next/link";

const LinkItem = ({ url }: { url: string }) => {
  const { title, image, siteName, isLoading } = useLinkPreview(url);
  let domain = "";
  try {
    // Ensure the URL has a protocol, otherwise add "https://"
    const normalizedUrl = url.match(/^https?:\/\//i) ? url : `https://${url}`;
    domain = new URL(normalizedUrl).hostname.replace(/^www\./, "");
  } catch {
    // fallback: try to extract domain with regex if URL constructor fails
    const match = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i);
    domain = match ? match[1] : url;
  }
  console.log(domain);
  const fallbackImage = "https://placehold.co/300x200?text=No+Image";

  if (isLoading) {
    return (
      <div className="h-full animate-pulse rounded-xl border border-[#E7E7E7] bg-white p-3">
        <div className="mb-3 h-8 rounded bg-gray-200" />
        <div className="mb-3 h-36 rounded bg-gray-200" />
        <div className="h-4 rounded bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="h-full w-full max-w-[300px] overflow-hidden rounded-xl border border-[#E7E7E7] bg-white p-3 shadow-sm">
      <Link href={url} target="_blank">
        <div className="mb-3 flex items-center">
          <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
            {siteName ? siteName.charAt(0) : domain.charAt(0)}
          </div>
          <div>
            <div className="text-sm font-semibold">{siteName || domain}</div>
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
        <p className="line-clamp-2 text-sm font-semibold">{title}</p>
      </Link>
    </div>
  );
};

const LinksSection = ({ links }: { links: ILink[] }) => {
  return (
    <div className="mb-6 w-full">
      <Carousel items={links} renderItem={(item) => <LinkItem url={item.url} />} title="Links" />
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
    <div className="h-full w-full max-w-[300px] overflow-hidden rounded-lg border border-[#D9DFDF] bg-white p-3 shadow-sm">
      <div className="mb-2">
        <div className="text-sm font-semibold">{item.description}</div>
        <div className="text-xs text-[#6D6D6D]">{item.source}</div>
      </div>
      <div
        className="relative h-32 w-full cursor-pointer"
        onClick={() => handleImageClick(item._idx)}
      >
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <button
            className="absolute top-6 right-6 z-50 cursor-pointer rounded-full bg-black/40 p-2 py-0 text-3xl text-white hover:bg-black/70"
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            aria-label="Close"
          >
            &times;
          </button>
          <div className="relative flex h-[60vw] max-h-[80vh] w-[90vw] max-w-3xl items-center justify-center">
            <Image
              src={marketDatas[activeIndex].imageUrl}
              alt={marketDatas[activeIndex].description}
              fill
              className="rounded-lg object-contain"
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
    <div className="mx-auto w-full max-w-full px-4 max-md:px-0 md:max-w-[614px] md:px-0">
      <LinksSection links={links} />
      <hr className="my-6 border-[#E7E7E7]" />
      <MarketDataSection marketDatas={marketDatas} />
    </div>
  );
}
