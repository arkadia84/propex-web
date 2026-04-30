import React, { useEffect, useState } from "react";
import Carousel from "../ui/Carousel";
import PropertyCard from "../home/PropertyCard";
import { getRecommendationProperty } from "@/app/_services/property";
import { DataProperty, IDataBuyToken, OfferType } from "@/app/_types/property";
import { SellingFastIcon } from "@/app/_components/Icons";
import { getPropertyType, getPropertyCardOwnershipLabel } from "@/app/_helpers";
import ModalBuyToken from "@/app/_components/property/ModalBuyToken";
import { useAuthDialog } from "@/app/_providers/AuthDialogProvider";
import { useUser } from "@/app/_providers/UserProvider";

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
  isSoldOut: boolean;
  minToken: number;
  status: PropertyStatus;
  image: string[];
  avatars: string[];
  extraBuyers: number;
  coordinates?: number[]; // [longitude, latitude]
  soldAmount: number;
  totalTokens: number;
  type: "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land";
  financingDuration: number;
  totalInvestors: number;
  offerType: OfferType;
  bedroomCount?: number;
  bathroomCount?: number;
  address?: string;
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
}

interface SectionRecommendationProps {
  propertyId: string;
}

export default function SectionRecommendation({ propertyId }: SectionRecommendationProps) {
  const { user, setTmpPath } = useUser();
  const { openAuthDialog } = useAuthDialog();
  const [recommendations, setRecommendations] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false);
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false);
  const [activePropertyId, setActivePropertyId] = useState<number | undefined>();
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>({
    tokenCount: 0,
    price: 0,
    shares: 0,
  });

  function getPropertyId(slug: string) {
    const newSlug = slug.split("-");
    return newSlug[newSlug.length - 1];
  }

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setIsLoading(true);
        const id = getPropertyId(propertyId);
        const response = await getRecommendationProperty(id);
        const mappedProperties = response.data.map((property: DataProperty) => ({
          id: property.id,
          title: property.name,
          location: `${property.city?.name || ""}`,
          ownership: getPropertyCardOwnershipLabel(
            property.leaseType,
            property.leaseDuration
          ),
          pricePerToken: property.tokenPrice,
          value: property.value,
          soldPercentage: Math.round((property.tokenPurchased / property.tokenTotal) * 100),
          minToken: property.minPurchase,
          status: {
            title: property.isHotDeal ? "Hot Deal" : property.isSellingFast ? "Selling Fast" : "",
            icon: property.isHotDeal ? (
              "🔥"
            ) : property.isSellingFast ? (
              <SellingFastIcon />
            ) : undefined,
          },
          isSoldOut: property.isSoldOut,
          isComingSoon: property.isComingSoon,
          image: property.medias.map((media) => media.url),
          avatars:
            property.ownerships?.map((o) => o.user?.profilePicture || "/images/buyer1.png") || [],
          extraBuyers: property.totalInvestors,
          coordinates:
            property.latitude && property.longitude
              ? [property.longitude, property.latitude]
              : undefined,
          soldAmount: property.tokenPurchased,
          totalTokens: property.tokenTotal,
          type: getPropertyType(property.type) as
            | "Villa"
            | "Apartment"
            | "Hotel"
            | "Yacht"
            | "Land",
          financingDuration: property.financingDuration,
          customUrl: property.customUrl,
          publishedAt: property.publishedAt,
          pastAPY: property.pastAPY,
          totalInvestors: property.totalInvestors,
          owner: property.owner,
          offerType: property.offerType,
          bedroomCount: property.bedroomCount,
          bathroomCount: property.bathroomCount,
          address: property.address,
        })) as Property[];
        setRecommendations(mappedProperties);
        setError(null);
      } catch (err) {
        setError("Failed to load recommendations");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [propertyId]);

  const renderLinkItem = (item: Property) => (
    <PropertyCard
      property={item}
      onShowBuy={() => {
        if (!user) {
          setTmpPath(`/property/${propertyId}`);
          openAuthDialog();
          return;
        }
        setActivePropertyId(item.id);
        setVisibleModalBuyToken(true);
      }}
    />
  );

  if (isLoading) {
    return (
      <section className="w-full">
        <div className="animate-pulse">
          <div className="mb-4 h-6 w-48 rounded bg-gray-200"></div>
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[400px] w-[280px] rounded-lg bg-gray-200"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full">
        <div className="text-red-500">{error}</div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full">
      <Carousel
        items={recommendations}
        renderItem={renderLinkItem}
        title="Products you might like"
      />
    <ModalBuyToken
      visible={visibleModalBuyToken}
      setVisible={setVisibleModalBuyToken}
      propertyId={activePropertyId ?? 0}
      setVisibleModalProceedPayment={setVisibleModalProceedPayment}
      setDataBuyToken={setDataBuyToken}
    />
    </section>
  );
}
