"use client";
import React from 'react';
import Image from 'next/image';
import Carousel from '../Carousel';
import { ILink, IMarketData } from '@/app/_types/property';
import { useLinkPreview } from '@/app/_hooks/useLinkPreview';

// Dummy data for Links section
// const linkItems = [
//   {
//     id: 1,
//     logo: "/images/cnn-logo.png",
//     site: "CNN",
//     url: "CNN.com",
//     image: "/images/cnn-news.png",
//     title: "Tempor eu Ante Mollis Fringilla amet Non Augue Nibh Volutpat Viverra."
//   },
//   {
//     id: 2,
//     logo: "/images/bbc-logo.png",
//     site: "BBC",
//     url: "BBC.com",
//     image: "/images/bbc-news.png",
//     title: "Lorem nibh porttitor duis convallis mattis vestibulum in etiam lectus"
//   },
//   {
//     id: 3,
//     logo: "/images/bbc-logo.png",
//     site: "BBC",
//     url: "BBC.com",
//     image: "/images/bbc-news.png",
//     title: "Lobortis nibh magna nulla magna dolor viverra libero"
//   },
//   {
//     id: 4,
//     logo: "/images/bbc-logo.png",
//     site: "BBC",
//     url: "BBC.com",
//     image: "/images/bbc-news.png",
//     title: "Ipsum dolor sit amet consectetur adipiscing elit"
//   },
//   {
//     id: 5,
//     logo: "/images/cnn-logo.png",
//     site: "CNN",
//     url: "CNN.com",
//     image: "/images/cnn-news.png",
//     title: "Nullam et tortor ac urna congue ultrices in vivamus"
//   }
// ];

// Dummy data for Market Data section
// const marketItems = [
//   {
//     id: 1,
//     title: "Lease Type Comparison",
//     source: "REID",
//     image: "/images/lease-type-comparison.png"
//   },
//   {
//     id: 2,
//     title: "Supply Availability",
//     source: "REID",
//     image: "/images/supply-availability.png"
//   },
//   {
//     id: 3,
//     title: "Supply by Category",
//     source: "REID",
//     image: "/images/supply-by-category.png"
//   }
// ];

const LinkItem = ({ url }: { url: string }) => {
  const { title, image, siteName, isLoading, error } = useLinkPreview(url);
  
  if (isLoading) {
    return <div className="bg-white rounded-xl border border-[#E7E7E7] p-3 h-full animate-pulse">
      <div className="h-8 bg-gray-200 rounded mb-3"></div>
      <div className="h-36 bg-gray-200 rounded mb-3"></div>
      <div className="h-4 bg-gray-200 rounded"></div>
    </div>;
  }
  
  if (error) {
    return <div className="bg-white rounded-xl border border-[#E7E7E7] p-3 h-full">
      <p>Tidak dapat memuat preview untuk {url}</p>
    </div>;
  }

  // Ekstrak domain untuk URL
  const domain = new URL(url).hostname.replace('www.', '');
  
  // Gambar fallback jika tidak ada og:image
  const fallbackImage = "https://via.placeholder.com/300x200?text=No+Image";
  
  return (
    <div className="bg-white rounded-xl border border-[#E7E7E7] overflow-hidden shadow-sm h-full p-3">
      <div className="flex items-center mb-3">
        <div className="w-8 h-8 mr-3 bg-gray-200 rounded-full flex items-center justify-center">
          {siteName ? siteName.charAt(0) : domain.charAt(0)}
        </div>
        <div>
          <div className="font-semibold">{siteName || domain}</div>
          <div className="text-[#6D6D6D] text-xs">{domain}</div>
        </div>
      </div>
      <div className="h-36 relative mb-3">
        <Image 
          src={image || fallbackImage} 
          alt={title} 
          fill 
          style={{objectFit: 'cover'}}
          className='rounded-lg'
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = fallbackImage;
          }}
        />
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
      </div>
    </div>
  );
};

const LinksSection = ({ links }: { links: ILink[] }) => {
  return (
    <Carousel
      items={links}
      renderItem={(item) => <LinkItem url={item.url} />}
      title="Links"
    />
  );
};


const MarketDataSection = ({ marketDatas }: { marketDatas: IMarketData[] }) => {
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  const renderMarketItem = (item: IMarketData) => (
    <div className="bg-white rounded-lg border border-[#D9DFDF] overflow-hidden shadow-sm h-full p-3">
      <div className='mb-2'>
        <div className="font-semibold">{item.description}</div>
        <div className="text-[#6D6D6D] text-xs">{item.source}</div>
      </div>
      <div className="h-30 relative">
        <Image src={item.imageUrl} alt={item.description} fill style={{objectFit: 'cover'}} className='rounded-lg' />
      </div>
    </div>
  );

  return (
    <Carousel
      items={marketDatas}
      renderItem={renderMarketItem}
      title="Market Data"
    />
  );
};

export default function PropertyExtraContent({ links, marketDatas }: { links: ILink[], marketDatas: IMarketData[] }) {
  return (
    <div className="w-full max-w-[614px]">
      <LinksSection links={links} />
      <hr className="my-6 border-[#E7E7E7]" />
      <MarketDataSection marketDatas={marketDatas} />
    </div>
  );
}