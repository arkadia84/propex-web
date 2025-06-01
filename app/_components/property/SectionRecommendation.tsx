import React from "react";
import Carousel from "../Carousel";
import PropertyCard from "../home/PropertyCard";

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
  type: "resort" | "house" | "apartment"
}

const properties: Property[] = [
  {
    id: 3,
    title: 'Villa Ombak Biru',
    location: 'Canggu, Indonesia',
    ownership: 'Leasehold (20 Years)',
    pricePerToken: 60,
    value: 200000,
    soldPercentage: 67,
    minToken: 3,
    status: {
      title: ''
    },
    image: [
      "/images/villa-ombak-biru.png",
      "/images/summer-breeze-resort.png",
      "/images/summer-breeze-resort3.png",
      "/images/summer-breeze-resort4.png"
    ],
    avatars: [
      '/images/buyer1.png',
      '/images/buyer2.png',
      '/images/buyer3.png',
    ],
    extraBuyers: 250,
    coordinates: [115.1318, -8.6478],
    soldAmount: 230,
    totalTokens: 450,
    type: "resort"
  },
  {
    id: 4,
    title: 'Villa Ombak Biru',
    location: 'Canggu, Indonesia',
    ownership: 'Leasehold (20 Years)',
    pricePerToken: 60,
    value: 40000000,
    soldPercentage: 67,
    minToken: 3,
    status: {
      title: ''
    },
    image: [
      "/images/summer-breeze-resort2.png",
      "/images/summer-breeze-resort.png",
      "/images/summer-breeze-resort3.png",
      "/images/summer-breeze-resort4.png"
    ],
    avatars: [
      '/images/buyer1.png',
      '/images/buyer2.png',
      '/images/buyer3.png',
    ],
    extraBuyers: 250,
    coordinates: [115.2625, -8.6953],
    soldAmount: 230,
    totalTokens: 450,
    type: "resort"
  },
  {
    id: 5,
    title: 'Villa Ombak Biru',
    location: 'Canggu, Indonesia',
    ownership: 'Leasehold (20 Years)',
    pricePerToken: 60,
    value: 35000000,
    soldPercentage: 67,
    minToken: 3,
    status: {
      title: ''
    },
    image: [
      "/images/summer-breeze-resort3.png",
      "/images/summer-breeze-resort.png",
      "/images/blue-lotus-villa.png",
      "/images/summer-breeze-resort4.png"
    ],
    avatars: [
      '/images/buyer1.png',
      '/images/buyer2.png',
      '/images/buyer3.png',
    ],
    extraBuyers: 250,
    coordinates: [115.0920, -8.5859],
    soldAmount: 230,
    totalTokens: 450,
    type: "house"
  },
  {
    id: 6,
    title: 'Villa Ombak Biru',
    location: 'Canggu, Indonesia',
    ownership: 'Leasehold (20 Years)',
    pricePerToken: 60,
    value: 60000000,
    soldPercentage: 67,
    minToken: 3,
    status: {
      title: ''
    },
    image: [
      "/images/summer-breeze-resort4.png",
      "/images/summer-breeze-resort.png",
      "/images/blue-lotus-villa.png",
      "/images/summer-breeze-resort3.png"
    ],
    avatars: [
      '/images/buyer1.png',
      '/images/buyer2.png',
      '/images/buyer3.png',
    ],
    extraBuyers: 250,
    coordinates: [115.1265, -8.5083],
    soldAmount: 230,
    totalTokens: 450,
    type: "apartment"
  },
];

export default function SectionRecommendation() {
  const renderLinkItem = (item: Property) => (
    <PropertyCard property={item} />
  );

  return (
    <section className="w-full max-w-full px-4 md:px-0 md:max-w-[614px] mx-auto">
      <Carousel
        items={properties}
        renderItem={renderLinkItem}
        title="Products you might like"
      />
    </section>
  );
}
