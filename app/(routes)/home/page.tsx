"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import PropertyCard from "../../_components/home/PropertyCard";
import FilterTabs from "../../_components/home/FilterTabs";
import { SellingFastIcon } from "@/app/_components/Icons";
import FilterModal from "@/app/_components/home/FilterModal";
import { getDetailProperty, getProperty } from "../../_services/property";
import { DataProperty, IDataBuyToken, PropertyParams } from "../../_types/property";
import PropertyCardSkeleton from "../../_components/home/PropertyCardSkeleton";
import { formatNumber, getPropertyType } from "@/app/_helpers";
import { PropertyStatus as PropertyStatusType } from "@/app/_types/property";
import Modal from "@/app/_components/ui/Modal";
import ModalBuyToken from "@/app/_components/property/ModalBuyToken";
import ModalProceedPayment from "@/app/_components/property/ModalProceedPayment";
import KYCDialog from "@/app/_components/register/KYCDialog";
import { IModalNotif } from "@/app/_types/modalNotif";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import ModalNotif from "@/app/_components/property/ModalNotif";
import { postVerifiedStatus } from "@/app/_services/auth";
import { getInfo } from "@/app/_services/auth";
import { useUser } from "@/app/_providers/UserProvider";
import ModalAddFunds from "@/app/_components/property/ModalAddFunds";
import { DoubleArrowRight } from "@/app/_components/Icons";

const PropertyMap = dynamic(() => import("@/app/_components/home/PropertyMap"), { ssr: false });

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
  soldPercentage: number; // Legacy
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
  customUrl?: string;
  pastAPY?: number;
  publishedAt?: string | null;
  totalInvestors: number;
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
}

export default function HomePage() {
  const router = useRouter();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | undefined>(undefined);
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [isHidePropList, setIsHidePropList] = useState(false);

  // Modal State
  const [visibleModalBuyToken, setVisibleModalBuyToken] = useState(false);
  const [visibleKYCDialog, setVisibleKYCDialog] = useState(false);
  const [visibleModalProceedPayment, setVisibleModalProceedPayment] = useState(false);
  const [visibleModalNotif, setVisibleModalNotif] = useState(false);
  const [visibleModalWaitlistSuccess, setVisibleModalWaitlistSuccess] = useState(false);
  const [visibleModalAddFunds, setVisibleModalAddFunds] = useState(false);
  const [dataNotif, setDataNotif] = useState<IModalNotif>({
    type: "success",
    title: "Success",
    description: "You have successfully bought the token",
  });

  const [property, setProperty] = useState<DataProperty | undefined>();
  const [dataBuyToken, setDataBuyToken] = useState<IDataBuyToken | undefined>({
    tokenCount: 0,
    price: 0,
    shares: 0,
  });
  const { state, dispatch } = useGlobalContext();
  const [showWaitlistAnimation, setShowWaitlistAnimation] = useState(false);
  const [kycFormData, setKycFormData] = useState({ isVerified: false });
  const { user: userInfo } = useUser();
  const [params, setParams] = useState<PropertyParams>({
    filterKeys: "",
    filterOperators: "",
    filterValues: "",
    orderBy: "",
    page: 1,
    limit: 25,
  });
  const isAllCountries = !params.filterKeys.split(",").filter(Boolean).includes("countryId");

  const getData = async (currentParams: PropertyParams) => {
    try {
      setIsLoading(true);
      const response = await getProperty(currentParams);
      const mappedProperties = response.data.data.map((property: DataProperty) => ({
        id: property.id,
        title: property.name,
        location: `${property.city?.name || ""}`,
        ownership: property.leaseDuration
          ? `Leasehold (${property.leaseDuration} Years)`
          : "Freehold",
        pricePerToken: property.tokenPrice,
        value: property.value,
        soldPercentage: Math.round((property.tokenPurchased / property.tokenTotal) * 100),
        minToken: property.minPurchase,
        status: {
          title:
            property.status === PropertyStatusType.PAID && property.isComingSoon
              ? "TBD"
              : property.isHotDeal
                ? "Hot Deal"
                : property.isSellingFast
                  ? "Selling Fast"
                  : "",
          icon: property.isHotDeal ? (
            "🔥"
          ) : property.isSellingFast ? (
            <SellingFastIcon />
          ) : undefined,
        },
        isComingSoon: property.isComingSoon,
        isSoldOut: property.isSoldOut,
        image: property.medias.map((media) => media.url),
        avatars: property.ownerships.map((o) => o.user.profilePicture || "/images/buyer1.png"),
        extraBuyers: property.totalInvestors,
        coordinates:
          property.latitude && property.longitude
            ? [property.longitude, property.latitude]
            : undefined,
        soldAmount: property.tokenPurchased,
        totalTokens: property.tokenTotal,
        type: getPropertyType(property.type) as "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land",
        financingDuration: property.financingDuration,
        customUrl: property.customUrl,
        publishedAt: property.publishedAt,
        pastAPY: property.pastAPY,
        totalInvestors: property.totalInvestors,
        owner: property.owner,
      })) as Property[];
      setProperties(mappedProperties);
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    getData(params);
  }, [params]);

  // Handler for KYC form data updates
  const handleKYCFormDataUpdate = async (data: Partial<{ isVerified: boolean }>) => {
    setKycFormData((prev) => ({ ...prev, ...data }));

    // If verification is complete, update backend and proceed with purchase
    if (data.isVerified) {
      try {
        // Update verification status in backend
        await postVerifiedStatus({ verified: true });

        // Refresh user info to get updated verification status
        const userInfo = await getInfo();

        // Update global state with new user info
        dispatch({ user: userInfo.data });

        // Close KYC dialog
        setVisibleKYCDialog(false);

        // Show success message
        toast.success("Account verified successfully! You can now purchase tokens.");

        router.refresh();
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Failed to update verification status");
      }
    }
  };

  const handleCloseWaitlistModal = () => {
    setVisibleModalWaitlistSuccess(false);
    setShowWaitlistAnimation(false);
  };

  const handleFilterChange = (newParams: PropertyParams) => {
    setParams(newParams);
  };

  const toggleMobileExpand = () => {
    setIsMobileExpanded(!isMobileExpanded);
  };

  return (
    <div className="relative w-full">
      {/* Mobile View */}
      <div className="relative flex h-[calc(100vh-72px)] flex-col md:hidden">
        {/* Map */}
        <div className="relative h-[calc(100vh-72px)] flex-1">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={false}
            setIsHidePropList={setIsHidePropList}
            fitToAll={isAllCountries}
          />
        </div>

        {/* Bottom Sheet */}
        <motion.div
          animate={{ height: isMobileExpanded ? "80vh" : "50vh" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`fixed right-0 bottom-0 left-0 z-10 transform rounded-t-[32px] bg-white ${isHidePropList ? "hidden" : "block"}`}
        >
          <div className="relative flex h-full flex-col">
            {/* Handle */}
            <button
              onClick={toggleMobileExpand}
              className={`absolute -top-5 right-5 z-20 cursor-pointer rounded-full bg-accent border border-[#E2DCC5] p-3`}
            >
              {isMobileExpanded ? (
                <DoubleArrowRight className="w-6 h-6 rotate-90 transition-transform duration-300" />
              ) : (
                <DoubleArrowRight className="w-6 h-6 rotate-270 transition-transform duration-300" />
              )}
            </button>

            <div className={`h-full overflow-hidden rounded-t-[32px]`}>
              {/* Content */}
              <div className="h-full flex-1 overflow-y-auto px-4">
                <div className="mt-4 mb-4">
                  <p className="text-xs font-semibold text-foreground">
                    Showing {formatNumber(properties.length || 0)} Properties
                  </p>
                </div>

                <FilterTabs
                  setIsModalOpen={setIsModalOpen}
                  isMinimized={false}
                  onFilterChange={handleFilterChange}
                  currentParams={params}
                />

                <div className="mt-4 space-y-4">
                  {properties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onShowKYC={() => setVisibleKYCDialog(true)}
                      onShowBuy={async () => {
                        if (!userInfo) {
                          window.location.href = "/login";
                        } else {
                          if (!userInfo.verified) {
                            setVisibleKYCDialog(true);
                            return;
                          }
                          getDetailProperty(property.id.toString())
                            .then((res) => {
                              setProperty(res.data);
                            })
                            .catch((err) => {});
                          setVisibleModalBuyToken(true);
                        }
                      }}
                      onWaitlistSuccess={() => setVisibleModalWaitlistSuccess(true)}
                      isSellerAccessingBuyerPages={state.isSellerAccessingBuyerPages}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Desktop View */}
      {/* <div className={`bg-white rounded-2xl p-3 grid ${isMinimized ? "grid-cols-1 md:grid-cols-[272px_auto]" : "grid-cols-1 max-sm:grid-cols-1 max-lg:grid-cols-[522px_auto] lg:grid-cols-[784px_auto]"} gap-4 bg-[#D9E0EC33] max-md:hidden`}></div> */}
      <div
        style={{ height: `calc(100vh - 72px)` }}
        className={`hidden overflow-hidden transition-all duration-500 md:grid ${isMinimized ? "grid-cols-1 md:grid-cols-[272px_1fr]" : "grid-cols-1 max-lg:grid-cols-[522px_1fr] max-sm:grid-cols-1 lg:grid-cols-[784px_1fr]"} gap-y-4 bg-[#D9E0EC33]`}
      >
        {/* Left Section */}
        <div className={`relative w-full px-4 ${isMinimized ? "mt-6" : "mt-6"} mb-4`}>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className={`absolute top-0 ${isMinimized ? "-right-[24px]" : "-right-[24px]"} z-20 cursor-pointer rounded-full  bg-accent border border-[#E2DCC5] p-3 shadow-md`}
          >
            {isMinimized ? (
              <DoubleArrowRight className="w-6 h-6 transition-transform duration-300" />
            ) : (
              <DoubleArrowRight className="w-6 h-6 rotate-180 transition-transform duration-300" />
            )}
          </button>

          {/* Filter Tabs */}
          <div className="mb-4 w-full">
            <FilterTabs
              setIsModalOpen={setIsModalOpen}
              isMinimized={isMinimized}
              onFilterChange={handleFilterChange}
              currentParams={params}
              countProperties={properties.length}
            />
          </div>

          {/* Grid Card */}
          <div
            className={`relative grid max-h-screen grid-cols-2 justify-items-center overflow-y-auto pt-2 pb-40 ${isMinimized ? "!grid-cols-1" : "lg:grid-cols-3"} z-0 gap-x-4 gap-y-4`}
          >
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => <PropertyCardSkeleton key={idx} />)
            ) : properties.length !== 0 ? (
              properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onShowKYC={() => setVisibleKYCDialog(true)}
                  onShowBuy={async () => {
                    if (!userInfo) {
                      window.location.href = "/login";
                    } else {
                      if (!userInfo.verified) {
                        setVisibleKYCDialog(true);
                        return;
                      }
                      getDetailProperty(property.id.toString())
                        .then((res) => {
                          setProperty(res.data);
                        })
                        .catch((err) => {});
                      setVisibleModalBuyToken(true);
                    }
                  }}
                  onWaitlistSuccess={() => setVisibleModalWaitlistSuccess(true)}
                  isSellerAccessingBuyerPages={state.isSellerAccessingBuyerPages}
                />
              ))
            ) : (
              <div className="col-span-full mx-auto flex h-full w-full flex-col items-center justify-center py-16">
                <div className="mb-6">
                  <Image
                    src="/images/icon-empty.png"
                    alt="No listings"
                    width={189}
                    height={221}
                    className="pointer-events-none h-[221px] w-[189px]"
                  />
                </div>
                <p className="text-sm text-gray-500">Oops, nothing here. Try different filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="h-[calc(100vh-72px)] w-full min-w-0">
          <PropertyMap
            properties={properties}
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={(id) => setSelectedPropertyId(id)}
            isMinimized={isMinimized}
            fitToAll={isAllCountries}
          />
        </div>
      </div>

      <FilterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onFilterChange={handleFilterChange}
        currentParams={params}
      />

      <ModalNotif
        isOpen={visibleModalNotif}
        onClose={setVisibleModalNotif}
        property={property as DataProperty}
        data={dataNotif}
        dataBuyToken={dataBuyToken}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
        balance={Number(
          state?.user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0
        )}
        onOpenAddFunds={() => {
          setVisibleModalNotif(false);
          setVisibleModalAddFunds(true);
        }}
      />
      <ModalAddFunds
        isOpen={visibleModalAddFunds}
        onClose={() => setVisibleModalAddFunds(false)}
        onShowNotif={() => setVisibleModalNotif(true)}
        address={userInfo?.baseAddress}
      />
      <ModalBuyToken
        visible={visibleModalBuyToken}
        setVisible={setVisibleModalBuyToken}
        property={property as DataProperty}
        setDataBuyToken={setDataBuyToken}
        setVisibleModalProceedPayment={setVisibleModalProceedPayment}
        isInvestor={true}
      />
      <ModalProceedPayment
        visible={visibleModalProceedPayment}
        setVisible={setVisibleModalProceedPayment}
        property={property as DataProperty}
        dataBuyToken={dataBuyToken}
        setDataNotif={setDataNotif}
        setVisibleModalNotif={setVisibleModalNotif}
        balance={Number(
          state?.user?.wallets?.find((wallet: any) => wallet.symbol === "USDC")?.balance || 0
        )}
      />
      <Modal
        isOpen={visibleModalWaitlistSuccess}
        onClose={handleCloseWaitlistModal}
        title="Waitlist Joined"
      >
        <div className="px-6 py-4">
          <p className="text-sm text-foreground">
            You have successfully joined the waitlist. We&apos;ll inform you if the property becomes
            available.
          </p>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleCloseWaitlistModal}
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
      <KYCDialog
        isOpen={visibleKYCDialog}
        onClose={() => setVisibleKYCDialog(false)}
        formData={kycFormData}
        updateFormData={handleKYCFormDataUpdate}
      />
    </div>
  );
}
