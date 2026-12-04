"use client";
import { PenIcon, PieChartIcon, Wallet2Icon, WalletIcon } from "@/app/_components/Icons";
import ModalOwnershipModel from "@/app/_components/property-owner/payment/ModalOwnershipModel";
import ModalNotif from "@/app/_components/property-owner/payment/ModalNotif";
import { LoadingState } from "@/app/_components/ui/LoadingState";
import { calculateValueSold, calculateValueSoldPercentage, formatNumber, getPropertyCardOwnershipLabel } from "@/app/_helpers";
import { cn } from "@/app/_libs/utils";
import {
  createFractionalizeExecuteV2 as createFractionalizeExecute,
  createFractionalizeInquiry,
  getListPropertyOwner,
} from "@/app/_services/property";
import { IModalNotif } from "@/app/_types/modalNotif";
import {
  DataPropertyOwner,
  FractionalizeType,
  IRequestCreateFractionalizeInquiry,
  OfferType,
  PropertyStatus,
} from "@/app/_types/property";
import { photoStorage } from "@/app/_utils/photoStorage";
import { DEMO_SELLER_FEE_PERCENT, isOceanViewsUnit } from "@/app/_data/oceanViews";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
// Data untuk tab
const tabs = [
  { id: "active", label: "Active Listings", count: 0 },
  { id: "pending", label: "Pending Listings", count: 0 },
  { id: "rejected", label: "Rejected Listings", count: 0 },
];

const MyListings = () => {
  const router = useRouter();
  const [listings, setListings] = useState<DataPropertyOwner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingFractionalize, setIsLoadingFractionalize] = useState(false);
  const [tabCounts, setTabCounts] = useState(tabs);
  const [isModalNotifOpen, setIsModalNotifOpen] = useState(false);
  const [isModalFractionalizeOpen, setIsModalFractionalizeOpen] = useState(false);
  const [property, setProperty] = useState<DataPropertyOwner>({} as DataPropertyOwner);
  const [modalNotifData, setModalNotifData] = useState<IModalNotif>({
    type: "success",
    title: "Your payment has been received",
    description: property?.offerType === OfferType.RENT ?
      "Your property has been successfully listed for rent." :
      "An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.",
  });
  
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  const fetchListings = async () => {
    try {
      const response = await getListPropertyOwner();
      if (response.data) {
        setListings(response.data.data);

        // Update tab counts based on status
        const activeCount = response.data.data.filter(
          (item) => item.status === PropertyStatus.PUBLISHED
        ).length;
        const pendingCount = response.data.data.filter(
          (item) => item.status === PropertyStatus.PENDING
        ).length;
        const rejectedCount = response.data.data.filter(
          (item) => item.status === PropertyStatus.REJECTED
        ).length;

        setTabCounts([
          { ...tabs[0], count: activeCount },
          { ...tabs[1], count: pendingCount },
          { ...tabs[2], count: rejectedCount },
        ]);
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const getStatusBadge = (status: number) => {
    switch (status) {
      case PropertyStatus.PENDING:
        return (
          <div className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
            PENDING
          </div>
        );
      case PropertyStatus.APPROVED:
        return (
          <div className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
            APPROVED
          </div>
        );
      case PropertyStatus.REJECTED:
        return (
          <div className="inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
            REJECTED
          </div>
        );
      case PropertyStatus.PAID:
        return (
          <div className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
            ACTIVE UNLISTED
          </div>
        );
      case PropertyStatus.PUBLISHED:
        return (
          <div className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
            ACTIVE LISTED
          </div>
        );
      case PropertyStatus.REFUNDED:
        return (
          <div className="inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
            REFUNDED
          </div>
        );
      default:
        return (
          <div className="bg-background-200 inline-block rounded-full px-3 py-1 text-xs font-semibold text-[#454D10]">
            DRAFT
          </div>
        );
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleOpenFractionalize = async (listing: DataPropertyOwner) => {
    setIsModalFractionalizeOpen(true);
    setProperty(listing);
  };

  const handleFractionalize = async (type: number) => {
    setIsLoadingFractionalize(true);
    try {
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction:
          type === 1
            ? FractionalizeType.FRACTIONALIZE_1
            : type === 10
              ? FractionalizeType.FRACTIONALIZE_10
              : type === 100
                ? FractionalizeType.FRACTIONALIZE_100
                : type === 1000
                  ? FractionalizeType.FRACTIONALIZE_1000
                  : type === 10000
                    ? FractionalizeType.FRACTIONALIZE_10000
                    : FractionalizeType.FRACTIONALIZE_1,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
      await fetchListings();
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsModalFractionalizeOpen(false);
      setIsLoadingFractionalize(false);
    }
  };

  const handleSingleOwnership = async () => {
    setIsLoadingFractionalize(true);
    try {
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction: FractionalizeType.FRACTIONALIZE_1,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);

      setModalNotifData({
        type: "success",
        title: "Fractionalize Success",
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
      setIsModalFractionalizeOpen(false);
    } catch (error) {
      let message = "Fractionalize failed";
      if (
        typeof error === "object" &&
        error &&
        "response" in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string;
      }
      setModalNotifData({
        type: "error",
        title: "Fractionalize Failed",
        description: message,
      });
      setIsModalNotifOpen(true);
    } finally {
      setIsLoadingFractionalize(false);
      setIsModalFractionalizeOpen(false);
    }
  };

  const cleanUp = () => {
    // remove photo from local storage
    for (let i = 0; i < 7; i++) {
      localStorage.removeItem(`property_photo_${i}`);
    }

    photoStorage.completeCleanup();
  };

  const handleListYourProperty = () => {
    cleanUp();
    router.push("/property-owner/listings/create");
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="mx-auto max-w-[1120px]">
        {/* Header with button */}
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Listings</h1>
        </div>

        {/* Listings Info */}
        <div className="mb-5 flex items-end justify-between gap-4 max-lg:w-full max-md:flex-col max-md:items-start">
          <div className="bg-background-200 flex gap-2 rounded-xl px-2 py-3 max-lg:w-full max-lg:justify-center lg:gap-6 lg:px-6">
            {tabCounts.map((tab, idx) => (
              <div
                key={tab.id}
                className={cn(
                  "flex flex-col gap-1",
                  idx === tabCounts.length - 1 ? "" : "border-border border-r pr-2 lg:pr-6"
                )}
              >
                <span className="text-secondary text-sm max-lg:text-[10px]">{tab.label}</span>
                <span className="font-semibold whitespace-nowrap text-black max-lg:text-xs">
                  {tab.count} Listings
                </span>
              </div>
            ))}
            <div className={`border-border flex flex-col gap-1 border-l pl-2 lg:pl-6`}>
              <span className={`text-secondary text-sm max-lg:text-[10px]`}>Total Earnings</span>
              <span className="font-semibold text-black max-lg:text-xs">
                $
                {/* {formatNumber(
                  listings.reduce(
                    (acc, curr) =>
                      acc + ((curr.value * curr.tokenPurchased) / curr.tokenTotal || 0),
                    0
                  )
                )} */}
                {formatNumber(listings.reduce((acc, curr) => acc + (curr.earnings ?? 0), 0))}
              </span>
            </div>
          </div>
          {listings.length > 0 && (
            <button
              className="bg-primary hover:bg-primary/80 cursor-pointer rounded-xl px-6 py-[13px] text-base font-semibold whitespace-nowrap text-white transition-all duration-300 max-md:mt-5"
              onClick={handleListYourProperty}
            >
              List your Properties
            </button>
          )}
        </div>

        {/* Listings Content */}
        {isLoading ? (
          <LoadingState isLoading={isLoading} message="Loading your listings..." />
        ) : listings.length > 0 ? (
          <div className="flex flex-col gap-4 pb-8">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="box-shadow-card-modal-buy-token relative flex h-full w-full cursor-pointer gap-3 rounded-xl p-2 max-lg:flex-col"
                onClick={() => router.push(`/property-owner/listings/view/${listing.id}`)}
              >
                {/* Property Image */}
                <div className="h-[149px] w-full lg:w-[320px]">
                  {listing.medias.length > 0 && !failedImages.has(listing.id) ? (
                    listing.medias[0]?.url &&
                    typeof listing.medias[0]?.url === "string" &&
                    listing.medias[0]?.url.startsWith("http") ? (
                      <img
                        src={listing.medias[0].url}
                        alt={listing.name}
                        onError={() => {
                          setFailedImages((prev: Set<number>) => new Set(prev).add(listing.id));
                        }}
                        className="h-[149px] w-full rounded-xl object-cover lg:w-[320px]"
                      />
                    ) : (
                      <Image
                        src="/images/no-image.png"
                        alt={listing.name}
                        width={320}
                        height={149}
                        className="h-[149px] w-full rounded-xl object-cover lg:w-[320px]"
                      />
                    )
                  ) : (
                    <Image
                      src="/images/no-image.png"
                      alt={listing.name}
                      width={320}
                      height={149}
                      className="h-[149px] w-full rounded-xl object-cover lg:w-[320px]"
                    />
                  )}
                </div>

                {/* Property Details */}
                <div className="flex w-full flex-col">
                  <div className="mb-4">
                    <div className="mb-3 flex items-center gap-3 justify-between">
                      {listing.isComingSoon ? (
                        <div className="inline-block rounded-full bg-[#CCEEFF] px-3 py-1 text-xs font-semibold text-[#004B66]">
                          COMING SOON
                        </div>
                      ) : (
                        getStatusBadge(listing.isDraft ? 7 : listing.status)
                      )}
                      <div className="flex items-center gap-2">
                        {listing.offerType === OfferType.SALE || listing.offerType === OfferType.SALE_AND_RENT ? (
                        <div className="inline-block rounded-full bg-[#10B981] px-3 py-1 text-xs font-semibold text-white">
                          FOR SALE
                        </div>
                        ) : (<></>)}
                        {listing.offerType === OfferType.RENT || listing.offerType === OfferType.SALE_AND_RENT ? (
                        <div className="inline-block rounded-full bg-[#10B981] px-3 py-1 text-xs font-semibold text-white">
                          FOR RENT
                        </div>
                        ) : (<></>)}
                      </div>
                    </div>

                    <h2 className="mb-1 font-semibold">{listing.name}</h2>
                    {listing.address && (
                      <p className="text-secondary text-xs">
                        {listing.address} |{" "}
                        {getPropertyCardOwnershipLabel(listing.leaseType, listing.leaseDuration)}
                      </p>
                    )}
                    {/* Demo only: seller fee breakdown per sale (display only, driven by one config value) */}
                    {isOceanViewsUnit(listing.customUrl) &&
                      DEMO_SELLER_FEE_PERCENT > 0 &&
                      listing.tokenPurchased > 0 && (
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 rounded-lg border border-[#E7ECEC] bg-[#F7F9FB] px-3 py-2 text-xs">
                          <span>
                            <span className="text-secondary">Sale price </span>
                            <span className="font-semibold">{formatCurrency(listing.value)}</span>
                          </span>
                          <span className="text-secondary">·</span>
                          <span>
                            <span className="text-secondary">
                              Propex platform fee ({DEMO_SELLER_FEE_PERCENT}%){" "}
                            </span>
                            <span className="font-semibold">
                              {formatCurrency((listing.value * DEMO_SELLER_FEE_PERCENT) / 100)}
                            </span>
                          </span>
                          <span className="text-secondary">·</span>
                          <span>
                            <span className="text-secondary">Net to seller </span>
                            <span className="font-semibold">
                              {formatCurrency(listing.value * (1 - DEMO_SELLER_FEE_PERCENT / 100))}
                            </span>
                          </span>
                        </div>
                      )}
                  </div>

                  <div
                    className={cn(
                      "z-10 flex w-full items-end max-md:flex-col",
                      listing.offerType === OfferType.RENT
                        ? "justify-end max-md:items-end"
                        : "justify-between max-md:items-start"
                    )}
                  >
                    {listing.offerType !== OfferType.RENT && (
                      <div
                        className={`bg-background-200 flex gap-3 rounded-lg px-3 py-2 max-lg:justify-center`}
                      >
                        {/* Value */}
                        <div className="border-border border-r pr-3">
                          <p className="text-secondary text-[8px] lg:text-xs">Value</p>
                          <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                            {formatCurrency(listing.value)}
                          </p>
                        </div>

                        {/* Tokenization if active */}
                        {listing.status === PropertyStatus.PUBLISHED && (
                          <div className="border-border border-r pr-3">
                            <p className="text-secondary text-[8px] lg:text-xs">Tokenization</p>
                            <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                              {formatNumber(listing.tokenTotal)} Tokens
                            </p>
                          </div>
                        )}

                        {listing.status === PropertyStatus.PUBLISHED ? (
                          <div>
                            <p className="text-secondary text-[8px] lg:text-xs">End Date</p>
                            <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                              {listing.publishedAt
                                ? new Date(
                                    new Date(listing.publishedAt).getTime() +
                                      listing.financingDuration * 24 * 60 * 60 * 1000
                                  ).toLocaleDateString("en-GB", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : "N/A"}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-secondary text-[8px] lg:text-xs">
                              Fundraising Duration
                            </p>
                            <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                              {formatNumber(listing.financingDuration)} Days
                            </p>
                          </div>
                        )}

                        {/* Value sold */}
                        {listing.status === PropertyStatus.PUBLISHED && (
                          <div className="border-border border-x px-3">
                            <p className="text-secondary text-[8px] lg:text-xs">Value Sold</p>
                            <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                              $
                              {calculateValueSold(
                                listing.value,
                                listing.tokenTotal,
                                listing.tokenPurchased
                              )}{" "}
                              <span className="text-secondary text-xs lg:text-xs">
                                (
                                {calculateValueSoldPercentage(
                                  listing.tokenTotal,
                                  listing.tokenPurchased
                                )}
                                %)
                              </span>
                            </p>
                          </div>
                        )}

                        {/* Earnings */}
                        {listing.status === PropertyStatus.PUBLISHED && (
                          <div>
                            <p className="text-secondary text-[8px] lg:text-xs">Earnings</p>
                            <p className="text-foreground text-xs font-semibold whitespace-nowrap lg:text-sm">
                              {formatCurrency(listing?.earnings || 0)}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="z-20 max-md:mt-2">
                      {/* Action Buttons */}
                      {listing.status === PropertyStatus.PENDING && (
                        <div className="flex space-x-2">
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              cleanUp();
                              router.push(`/property-owner/listings/edit/${listing.id}`);
                            }}
                          >
                            <PenIcon className="size-4" /> Edit
                          </button>
                        </div>
                      )}
                      {listing.status === PropertyStatus.APPROVED && (
                        <div className="flex space-x-2">
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              cleanUp();
                              router.push(`/property-owner/listings/edit/${listing.id}`);
                            }}
                          >
                            <PenIcon className="size-4" /> Edit
                          </button>
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/property-owner/payment/${listing.id}`);
                            }}
                          >
                            <Wallet2Icon className="size-4" /> Payment
                          </button>
                        </div>
                      )}
                      {listing.status === PropertyStatus.PAID && (
                        <div className="flex space-x-2">
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              cleanUp();
                              router.push(`/property-owner/listings/edit/${listing.id}`);
                            }}
                          >
                            <PenIcon className="size-4" /> Edit
                          </button>
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenFractionalize(listing);
                            }}
                          >
                            <PieChartIcon className="size-4" /> Put on sale
                          </button>
                        </div>
                      )}
                      {listing.status === PropertyStatus.PUBLISHED && (
                        <div className="flex space-x-2">
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              cleanUp();
                              router.push(`/property-owner/listings/edit/${listing.id}`);
                            }}
                          >
                            <PenIcon className="size-4" /> Edit
                          </button>
                          <button
                            className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/property-owner/listings/multisig-wallet/${listing.id}`);
                            }}
                          >
                            <WalletIcon className="h-4 w-4" /> Property Wallet
                          </button>
                        </div>
                      )}
                      {listing.status === PropertyStatus.REJECTED && (
                        <button
                          className="border-primary flex cursor-pointer items-center gap-2 rounded-[10px] border px-4 py-[9.5px] text-sm font-semibold text-black transition-all duration-300 hover:bg-gray-200/80"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/property-owner/listings/edit/${listing.id}`);
                          }}
                        >
                          <PenIcon className="size-4" /> Revise
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Empty State
          <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-lg bg-gray-50 py-4">
            <div className="mb-6">
              <Image
                src="/images/icon-empty.png"
                alt="No listings"
                width={189}
                height={221}
                className="pointer-events-none h-[221px] w-[189px]"
              />
            </div>
            <h3 className="mb-1 text-lg font-medium">You don{"'"}t have any listing</h3>
            <p className="mb-6 text-sm text-gray-500">List your property now</p>
            <button
              className="bg-primary hover:bg-primary/80 cursor-pointer rounded-xl px-6 py-2 text-base font-semibold text-white transition-all duration-300"
              onClick={handleListYourProperty}
            >
              List your Properties
            </button>
          </div>
        )}
      </div>
      <ModalNotif
        isOpen={isModalNotifOpen}
        onClose={setIsModalNotifOpen}
        data={modalNotifData}
        onFractionalize={() => setIsModalNotifOpen(false)}
        isFractionalize={true}
        offerType={property?.offerType || OfferType.SALE}
      />
      <ModalOwnershipModel
        isOpen={isModalFractionalizeOpen}
        onClose={() => setIsModalFractionalizeOpen(false)}
        onFractionalize={handleFractionalize}
        onSingleOwnership={handleSingleOwnership}
        price={property.value}
        address={property?.safeAddress || ""}
        propertyName={property.name}
        isLoading={isLoadingFractionalize}
      />
    </div>
  );
};

export default MyListings;
