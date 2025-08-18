import React, { useEffect, useState } from "react";
import Carousel from "../Carousel";
import PropertyCard from "../home/PropertyCard";
import { getRecommendationProperty } from "@/app/_services/property";
import { DataProperty } from "@/app/_types/property";
import IconSellingFast from "@/app/_assets/svg/IconSellingFast";
import { getPropertyType } from "@/app/_helpers";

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
  soldAmount: number;
  totalTokens: number;
  type: "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land"
  financingDuration: number;
}

interface SectionRecommendationProps {
  propertyId: string;
}

export default function SectionRecommendation({ propertyId }: SectionRecommendationProps) {
  const [recommendations, setRecommendations] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setIsLoading(true);
        const response = await getRecommendationProperty(propertyId);
        const mappedProperties = response.data.map((property: DataProperty) => ({
          id: property.id,
          title: property.name,
          location: `${property.city?.name || ''}`,
          ownership: property.leaseDuration ? `Leasehold (${property.leaseDuration} Years)` : 'Freehold',
          pricePerToken: property.tokenPrice,
          value: property.value,
          soldPercentage: Math.round((property.tokenPurchased / property.tokenTotal) * 100),
          minToken: property.minPurchase,
          status: {
            title: property.isHotDeal ? 'Hot Deal' : property.isSellingFast ? 'Selling Fast' : '',
            icon: property.isHotDeal ? "🔥" : property.isSellingFast ? <IconSellingFast /> : undefined
          },
          image: property.medias.map(media => media.url),
          avatars: property.ownerships?.map((o) => o.user.profilePicture || "/images/buyer1.png") || [],
          extraBuyers: property.totalInvestors,
          coordinates: property.latitude && property.longitude ? [property.longitude, property.latitude] : undefined,
          soldAmount: property.tokenPurchased,
          totalTokens: property.tokenTotal,
          type: getPropertyType(property.type) as "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land",
          financingDuration: property.financingDuration,
          customUrl: property.customUrl,
          publishedAt: property.publishedAt,
          pastAPY: property.pastAPY,
        })) as Property[];
        setRecommendations(mappedProperties);
        setError(null);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError('Failed to load recommendations');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [propertyId]);

  const renderLinkItem = (item: Property) => (
    <PropertyCard property={item} />
  );

  if (isLoading) {
    return (
      <section className="w-full max-w-[614px]">
        <div className="animate-pulse">
          <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-[280px] h-[400px] bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full max-w-[614px]">
        <div className="text-red-500">{error}</div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="w-full max-w-full px-4 md:px-0 md:max-w-[614px] mx-auto max-md:px-0">
      <Carousel
        items={recommendations}
        renderItem={renderLinkItem}
        title="Products you might like"
      />
    </section>
  );
}
