"use client";
import React from 'react';
import Image from 'next/image';
import Carousel from '../Carousel';

// Dummy data for Links section
const linkItems = [
  {
    id: 1,
    logo: "/images/cnn-logo.png",
    site: "CNN",
    url: "CNN.com",
    image: "/images/cnn-news.png",
    title: "Tempor eu Ante Mollis Fringilla amet Non Augue Nibh Volutpat Viverra."
  },
  {
    id: 2,
    logo: "/images/bbc-logo.png",
    site: "BBC",
    url: "BBC.com",
    image: "/images/bbc-news.png",
    title: "Lorem nibh porttitor duis convallis mattis vestibulum in etiam lectus"
  },
  {
    id: 3,
    logo: "/images/bbc-logo.png",
    site: "BBC",
    url: "BBC.com",
    image: "/images/bbc-news.png",
    title: "Lobortis nibh magna nulla magna dolor viverra libero"
  },
  {
    id: 4,
    logo: "/images/bbc-logo.png",
    site: "BBC",
    url: "BBC.com",
    image: "/images/bbc-news.png",
    title: "Ipsum dolor sit amet consectetur adipiscing elit"
  },
  {
    id: 5,
    logo: "/images/cnn-logo.png",
    site: "CNN",
    url: "CNN.com",
    image: "/images/cnn-news.png",
    title: "Nullam et tortor ac urna congue ultrices in vivamus"
  }
];

// Dummy data for Market Data section
const marketItems = [
  {
    id: 1,
    title: "Lease Type Comparison",
    source: "REID",
    image: "/images/lease-type-comparison.png"
  },
  {
    id: 2,
    title: "Supply Availability",
    source: "REID",
    image: "/images/supply-availability.png"
  },
  {
    id: 3,
    title: "Supply by Category",
    source: "REID",
    image: "/images/supply-by-category.png"
  }
];

const LinksSection = () => {
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  const renderLinkItem = (item: any) => (
    <div className="bg-white rounded-xl border border-[#E7E7E7] overflow-hidden shadow-sm h-full p-3">
      <div className="flex items-center mb-3">
        <div className="w-8 h-8 mr-3">
          <Image src={item.logo} alt={item.site} width={32} height={32} />
        </div>
        <div>
          <div className="font-semibold">{item.site}</div>
          <div className="text-[#6D6D6D] text-xs">{item.url}</div>
        </div>
      </div>
      <div className="h-36 relative mb-3">
        <Image src={item.image} alt={item.title} fill style={{objectFit: 'cover'}} className='rounded-lg' />
      </div>
      <div>
        <p className="text-sm font-semibold">{item.title}</p>
      </div>
    </div>
  );

  return (
    <Carousel
      items={linkItems}
      renderItem={renderLinkItem}
      title="Links"
    />
  );
};

const MarketDataSection = () => {
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  const renderMarketItem = (item: any) => (
    <div className="bg-white rounded-lg border border-[#D9DFDF] overflow-hidden shadow-sm h-full p-3">
      <div className='mb-2'>
        <div className="font-semibold">{item.title}</div>
        <div className="text-[#6D6D6D] text-xs">{item.source}</div>
      </div>
      <div className="h-30 relative">
        <Image src={item.image} alt={item.title} fill style={{objectFit: 'cover'}} className='rounded-lg' />
      </div>
    </div>
  );

  return (
    <Carousel
      items={marketItems}
      renderItem={renderMarketItem}
      title="Market Data"
    />
  );
};

export default function PropertyExtraContent() {
  return (
    <div className="w-full max-w-[614px]">
      <LinksSection />
      <hr className="my-6 border-[#E7E7E7]" />
      <MarketDataSection />
    </div>
  );
}