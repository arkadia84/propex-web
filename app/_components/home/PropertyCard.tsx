import { formatNumber, toTitleCaseLocation } from "@/app/_helpers";
import { useMediaQuery } from "@/app/_hooks/useMediaQuery";
import { usePropertyWaitlist } from "@/app/_hooks/usePropertyWaitlist";
import { calculateFinancingDuration, cn, getInitials } from "@/app/_libs/utils";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import RentPropertyDialog from "./RentPropertyDialog";
import { BathIcon, BedIcon, ChevronDownIcon, TagIcon, UsersIcon } from "../Icons";
import { Button } from "../ui/NewButton";
import { Pil } from "../ui/Pil";
import { OfferType } from "@/app/_types/property";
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
  financingDuration: number;
  publishedAt?: string | null;
  pastAPY?: number;
  customUrl?: string;
  isComingSoon?: boolean;
  address?: string;
  bedroomCount?: number;
  bathroomCount?: number;
  totalInvestors: number;
  offerType: OfferType;
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
}

const PropertyCard = ({
  property,
  onShowBuy,
  onWaitlistSuccess,
  isSellerAccessingBuyerPages,
}: {
  property: Property;
  onShowKYC?: () => void;
  onShowBuy?: () => void;
  onWaitlistSuccess?: () => void;
  isSellerAccessingBuyerPages?: boolean;
}) => {
  const router = useRouter();

  const [selectedImage, setSelectedImage] = useState(
    property?.image?.[0] || "/images/no-image.png"
  );
  const [hovered, setHovered] = useState(false);
  const [isRentDialogOpen, setIsRentDialogOpen] = useState(false);

  // Swipe functionality
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const isMobile = useMediaQuery("(max-width: 768px)");

  // Button State
  const { isInWaitingList, toggleWaitlist, loading } = usePropertyWaitlist(
    property.id,
    property.isComingSoon
  );
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext({ stopPropagation: () => { } } as React.MouseEvent);
    }
    if (isRightSwipe) {
      handlePrev({ stopPropagation: () => { } } as React.MouseEvent);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = property.image.indexOf(selectedImage);
    const nextIndex = (currentIndex + 1) % property.image.length;
    setSelectedImage(property.image[nextIndex]);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = property.image.indexOf(selectedImage);
    const prevIndex = (currentIndex - 1 + property.image.length) % property.image.length;
    setSelectedImage(property.image[prevIndex]);
  };

  const handleDotClick = (image: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImage(image);
  };

  const handleNavigate = () => {
    router.push("/property/" + property.id);
    return;
  };

  const buyButton = () => {
    // 1. SOLD OUT
    if (property.isSoldOut) {
      return (
        <button
          disabled
          className="relative z-40 w-full cursor-not-allowed rounded-lg bg-[#7F9395] py-3 text-sm font-semibold text-white hover:bg-[#7F9395] disabled:cursor-not-allowed"
        >
          Sold Out
        </button>
      );
    }

    // 2. COMING SOON (Waitlist)
    if (property.isComingSoon) {
      return (
        <button
          disabled={isInWaitingList}
          className="bg-primary relative z-40 w-full cursor-pointer rounded-lg py-3 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:bg-[#7F9395]"
          onClick={(e) => {
            e.stopPropagation();
            toggleWaitlist();
          }}
        >
          {loading ? "Loading..." : isInWaitingList ? "Joined" : "Join Waitlist"}
        </button>
      );
    }

    // 3. NORMAL BUY
    return (
      <Button
        type="button"
        className="bg-primary relative z-40 w-full cursor-pointer rounded-lg text-white hover:bg-[#1E293B]"
        onClick={(e) => {
          e.stopPropagation();
          if (onShowBuy) onShowBuy();
        }}
      >
        Buy Now
      </Button>
    );
  };

  const rentButton = () => {
    if (!property.isComingSoon && !property.isSoldOut) {
      return (
        <Button
          type="button"
          className="bg-secondary relative z-40 w-full cursor-pointer rounded-lg text-white hover:bg-secondary/90"
          onClick={(e) => {
            e.stopPropagation();
            setIsRentDialogOpen(true);
          }}
        >
          Rent Now
        </Button>
      );
    }
  };

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        handleNavigate();
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="relative z-0 flex h-full w-[240px] cursor-pointer flex-col rounded-xl border border-[#F2F2F280] bg-white p-2 max-sm:w-full"
    >
      {(property?.owner?.isPartner === true || property?.owner?.isPartner === false) && (
        <>
          {property?.owner?.profilePicture ? (
            <Image
              src={property.owner.profilePicture}
              alt={property?.owner?.name || ""}
              width={100}
              height={100}
              className="absolute top-4 left-4 z-20 h-8 w-8 min-w-8 rounded-full object-cover shadow-md"
            />
          ) : (
            <span className="bg-background absolute top-4 left-4 z-20 flex h-8 w-8 min-w-8 items-center justify-center rounded-full object-cover text-sm font-semibold shadow-md">
              {getInitials(property?.owner?.name || "")}
            </span>
          )}
        </>
      )}
      <div className="relative flex flex-1 flex-col">
        {/* Label Status */}
        {property.status.title && property.status.title !== "TBD" && (
          <div className="font-openSans shadow-card-status absolute -top-2 left-4 z-10 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-semibold text-black">
            <div className="h-4 w-4">{property.status.icon}</div>
            <p>{property.status.title}</p>
          </div>
        )}
        {/* Gambar Properti */}
        <div
          ref={imageContainerRef}
          className="group relative overflow-hidden rounded-xl"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedImage}
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 1.05,
              }}
              transition={{
                duration: 0.3,
                ease: "easeInOut",
              }}
              className="relative h-[186px] w-full"
            >
              <Image
                src={selectedImage || "/images/no-image.png"}
                alt={property.title}
                fill
                className="object-cover"
                priority
              />
            </motion.div>
          </AnimatePresence>
          {/* Navigation Buttons */}
          {hovered && (
            <>
              <motion.button
                onClick={handlePrev}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.1, backgroundColor: "rgba(0,0,0,0.7)" }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="absolute top-1/2 left-2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-1 text-white md:flex"
              >
                <ChevronDownIcon className="rotate-90" />
              </motion.button>
              <motion.button
                onClick={handleNext}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.1, backgroundColor: "rgba(0,0,0,0.7)" }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="absolute top-1/2 right-2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-1 text-white md:flex"
              >
                <ChevronDownIcon className="-rotate-90" />
              </motion.button>
            </>
          )}
          {/* Dot Indicator */}
          <div className="absolute right-2 bottom-2 z-10 flex items-center gap-1">
            {property.image.map((image: string, idx: number) => (
              <motion.button
                key={idx}
                onClick={(e) => handleDotClick(image, e)}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.8 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className={cn(
                  image === selectedImage ? "bg-white" : "bg-white/60",
                  "min-h-1.5 min-w-1.5",
                  "cursor-pointer rounded-full"
                )}
              />
            ))}
          </div>
          {/* Co-investor avatars — pinned to image bottom so sale vs rent layouts don’t shift it */}
          <div className="absolute bottom-2 left-2 z-20 flex items-center -space-x-[10px]">
            {property.avatars.slice(0, 3).map((avatar: string, index: number) => (
              <Image
                key={index}
                src={avatar}
                alt={`Buyer ${index + 1}`}
                width={30}
                height={30}
                className="h-[30px] w-[30px] rounded-full border-2 border-white shadow-sm"
              />
            ))}
            <div className="font-openSans bg-accent text-foreground flex gap-1 rounded-full border-2 border-white px-2 py-1 text-xs font-semibold shadow-sm">
              <UsersIcon />
              {property.avatars.length}
            </div>
          </div>
        </div>

        <div className="relative mt-4 px-1">
          {/* Financing Duration */}
          <div className="mb-1 flex items-center justify-between gap-1 whitespace-nowrap">
            <Pil
              variant={
                property.isComingSoon
                  ? "comingSoon"
                  : property.isSoldOut
                    ? "soldOut"
                    : property.publishedAt
                      ? calculateFinancingDuration(
                        property.publishedAt,
                        property.financingDuration
                      ) >= 7
                        ? "primary"
                        : "danger"
                      : "default"
              }
            >
              {property.isComingSoon
                ? "Coming Soon"
                : property.isSoldOut
                  ? "Sold Out"
                  : property.publishedAt
                    ? calculateFinancingDuration(
                      property.publishedAt,
                      property.financingDuration
                    ) <= 1
                      ? "1 Day Left"
                      : `${calculateFinancingDuration(property.publishedAt, property.financingDuration)} Days Left`
                    : `${property.financingDuration} Days Left`}
            </Pil>
            {!!property.pastAPY && (
              <Pil variant={"default"} className="bg-background-200 text-secondary">
                Past APY {property.pastAPY}%
              </Pil>
            )}
          </div>
          {/* Nama Properti */}
          <div className="flex items-center gap-1">
            <h2 className="font-openSans text-foreground line-clamp-1 text-sm font-semibold">
              {property.title || "Property Name"}
            </h2>
          </div>
          <div className="">
            {/* Lokasi Properti */}
            <p className="text-[10px] text-[#4D6D6D]">
              {toTitleCaseLocation(property.location) || "Location"} |{" "}
              {property.ownership || "Ownership Type"}
            </p>
            {property.offerType === OfferType.RENT && (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <div className="border-border bg-background-200 text-[#4D6D6D] flex w-full flex-col items-center justify-center gap-1 rounded-lg border px-1 py-1 text-[10px]">
                  <BedIcon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
                  <span className="tabular-nums font-medium">
                    {formatNumber(property.bedroomCount ?? 0)} bedroom(s)
                  </span>
                </div>
                <div className="border-border bg-background-200 text-[#4D6D6D] flex w-full flex-col items-center justify-center gap-1 rounded-lg border px-1 py-1 text-[10px]">
                  <BathIcon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
                  <span className="tabular-nums font-medium">
                    {formatNumber(property.bathroomCount ?? 0)} bathroom(s)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="group relative mt-3 overflow-hidden px-1">
          {property.offerType !== OfferType.RENT && (
            <div className="flex items-center justify-between gap-2">
              <div
                className={`flex ${property.value > 0 ? "flex-col" : "justify-between !py-[13px]"} bg-background-200 w-full gap-1 rounded-lg px-2 py-1`}
              >
                <div className="flex items-center gap-1">
                  <Image
                    src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
                    alt="USD Coin"
                    width={12}
                    height={12}
                    className="h-3 w-3"
                  />
                  <p className="text-foreground text-xs">
                    <span className="font-openSans font-semibold">
                      {property.status.title === "TBD"
                        ? "TBD"
                        : property.pricePerToken
                          ? formatNumber(property.pricePerToken)
                          : "0"}
                    </span>
                  </p>
                </div>
                {/* <p className="text-[10px] text-secondary">Min. {property.minToken || 3} Token</p> */}
                <p className="text-secondary text-[10px]">Per Token</p>
              </div>
              {property?.value > 0 && (
                <div className="border-border flex w-full items-center gap-2 rounded-lg border px-[6px] py-[5px] pr-4">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1">
                      <TagIcon className="text-secondary size-2.5" />
                      <span className="text-secondary text-[10px]">Value</span>
                    </div>
                    <span className="font-openSans text-xs font-semibold">
                      ${property.value.toLocaleString() || "0.00"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {/* Progress Bar always at the bottom */}
      {property.offerType !== OfferType.RENT && (
        <div className="mt-3 flex items-center gap-2 px-1">
          <div className="h-[6px] w-full rounded-full bg-gray-200">
            <div
              className="bg-primary h-[6px] rounded-full"
              style={{ width: `${property.soldPercentage || 0}%` }}
            ></div>
          </div>
          <p className="text-secondary text-xs">
            {property.soldPercentage ? `${property.soldPercentage}%` : "0%"}
          </p>
        </div>
      )}
      {/* BUY NOW BUTTON */}
      {isSellerAccessingBuyerPages ? (<></>) :
        isMobile ? (
          /* --- MOBILE VERSION  --- */
          <div className="mt-4 gap-2 flex">
            {property.offerType === OfferType.SALE || property.offerType === OfferType.SALE_AND_RENT ? buyButton() : (<></>)}
            {property.offerType === OfferType.RENT || property.offerType === OfferType.SALE_AND_RENT ? rentButton() : (<></>)}</div>
        ) : (
          /* --- DESKTOP VERSION --- */
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={hovered ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute right-0 bottom-0 left-0 z-30 px-2 pb-2"
          >
            {/* Gradient background (desktop only) */}
            <div className="pointer-events-none absolute right-0 bottom-[46px] left-0 h-[36px] bg-gradient-to-b from-white/0 to-white" />

            {/* Button */}
            <div className="flex items-center gap-2">
              {property.offerType === OfferType.SALE || property.offerType === OfferType.SALE_AND_RENT ? buyButton() : (<></>)}
              {property.offerType === OfferType.RENT || property.offerType === OfferType.SALE_AND_RENT ? rentButton() : (<></>)}
            </div>
            
          </motion.div>
        )
      }
      <RentPropertyDialog
        open={isRentDialogOpen}
        onOpenChange={setIsRentDialogOpen}
        property={{
          image: property.image?.[0],
          name: property.title || "Property Name",
          address: property.address || toTitleCaseLocation(property.location) || "Property Address",
          bedroomCount: property.bedroomCount,
          bathroomCount: property.bathroomCount,
          url:
            typeof window !== "undefined"
              ? `${window.location.origin}/property/${property.id}`
              : `/property/${property.id}`,
        }}
      />
    </div>
  );
};

export default PropertyCard;
