"use client";
import { UsersIcon } from "@/app/_components/Icons";
import { formatNumber, toTitleCaseLocation } from "@/app/_helpers";
import { usePortfolio } from "@/app/_providers/PortfolioProvider";
import { useUser } from "@/app/_providers/UserProvider";
import { PortfolioProperty } from "@/app/_types/portfolio";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const MyPortfolio = () => {
  const router = useRouter();
  const { setTmpPath } = useUser();
  const { portfolio, portfolioStats, isPortfolioLoading, isPortfolioStatsLoading } = usePortfolio();

  const isLoading = isPortfolioLoading || isPortfolioStatsLoading;

  const tabCounts = [
    {
      id: 1,
      label: "Properties",
      count: portfolioStats?.propCount ?? 0,
    },
    {
      id: 2,
      label: "Total Value",
      count: portfolioStats?.totalValue ?? 0,
    },
  ];

  useEffect(() => {
    setTmpPath("/portfolio");
  }, []);

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const getPercentageOwnership = (amount: number, property: PortfolioProperty) => {
    return (amount / property.tokenTotal) * 100;
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1120px] p-6">
        {/* Header */}
        <h1 className="font-openSans mb-6 text-2xl font-semibold">My Portfolio</h1>

        <div className="mb-6">
          <div className="flex w-fit gap-6 rounded-xl bg-background-200 px-6 py-3">
            {tabCounts.map((tab, i) => (
              <div
                key={tab.id}
                className={`flex flex-col items-center gap-1 pb-2 ${i === tabCounts.length - 1 ? "" : "border-r border-border pr-6"}`}
              >
                <span className={`text-sm text-secondary`}>{tab.label}</span>
                <span className="font-semibold text-black">
                  {tab.label === "Total Value"
                    ? `$${tab.count.toLocaleString()}`
                    : `${tab.count} Properties`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Property List */}
        <div className="space-y-4">
          {portfolio.length > 0 ? (
            portfolio.map((item) => {
              const property = item.property;
              const mainImage = property.medias[0]?.url || "/images/placeholder.png";
              const avatars = property.ownerships.map(
                (o) => o.user.profilePicture || "/images/buyer1.png"
              );
              return (
                <div
                  key={item.id}
                  className="flex items-center rounded-xl border border-border bg-white p-4 shadow-sm max-md:flex-col"
                >
                  {/* Gambar Properti */}
                  <div className="relative h-[167px] w-[320px] flex-shrink-0 max-md:w-[288px]">
                    <Image
                      src={mainImage}
                      alt={property.name}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-lg"
                    />
                  </div>

                  {/* Informasi Properti */}
                  <div className="flex-1 px-4 max-md:mt-2 max-md:w-full max-md:px-0">
                    <h2 className="font-openSans font-semibold text-foreground">{property.name}</h2>
                    <p className="text-sm text-secondary">
                      {/* You can add more info here if needed */}
                      {property.province && (
                        <>
                          {toTitleCaseLocation(property.city.name)},{" "}
                          {toTitleCaseLocation(property.country.name)} |{" "}
                        </>
                      )}
                      
                      {property.leaseType === 1 ? "Freehold" : "Leasehold"}
                    </p>

                    {/* Nilai Properti */}
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex items-center gap-3 rounded-lg bg-background-200 px-3 py-2">
                        <div>
                          <p className="text-xs text-secondary">Value</p>
                          <p className="font-openSans text-sm font-semibold max-md:text-xs">
                            ${(property.tokenPrice * item.amount).toLocaleString()}
                          </p>
                        </div>
                        <div className="h-[39px] w-[1px] bg-border"></div>
                        <div>
                          <p className="text-xs whitespace-nowrap text-secondary">You Own</p>
                          <p className="text-xs text-secondary">
                            <span className="font-openSans font-semibold text-foreground">
                              {getPercentageOwnership(item.amount, property).toFixed(2)}% (
                              {item.amount} Tokens)
                            </span>
                          </p>
                        </div>
                        <div className="h-[39px] w-[1px] bg-border"></div>
                        <div>
                          <p className="text-xs whitespace-nowrap text-secondary">Earnings</p>
                          <p className="text-xs text-secondary">
                            <span className="font-openSans font-semibold text-foreground">
                              ${formatNumber(item?.earnings ?? 0)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-between">
                      {/* Avatars */}
                      <div className="flex items-center -space-x-[10px]">
                        {avatars.slice(0, 3).map((avatar: string, index: number) => (
                          <Image
                            key={index}
                            src={avatar}
                            alt={`Buyer ${index + 1}`}
                            width={30}
                            height={30}
                            className="h-[30px] w-[30px] rounded-full border border-white"
                          />
                        ))}
                        <div className="!font-openSans flex gap-1 rounded-full border border-white bg-accent px-2 py-1 text-xs font-semibold text-foreground">
                          <UsersIcon />
                          {avatars.length}
                        </div>
                      </div>

                      <div className="relative group">
                        <motion.button
                          whileHover={{ scale: property.isArchive ? 1 : 1.05 }}
                          whileTap={{ scale: property.isArchive ? 1 : 0.95 }}
                          className="font-openSans cursor-pointer rounded-xl bg-primary px-6 py-[9.5px] text-sm font-semibold whitespace-nowrap text-white hover:bg-[#003740] disabled:bg-gray-500 disabled:cursor-not-allowed"
                          onClick={() => router.push(`/property/${property.id}#documents`)}
                          disabled={property.isArchive}
                        >
                          View Documents
                        </motion.button>
                        {property.isArchive && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                            This property is being archived
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-lg bg-gray-50 py-16">
              <div className="mb-6">
                <Image
                  src="/images/icon-empty.png"
                  alt="No listings"
                  width={189}
                  height={221}
                  className="pointer-events-none h-[221px] w-[189px]"
                />
              </div>
              <h3 className="mb-1 text-2xl font-semibold max-md:text-xl">
                You don{"'"}t have any properties
              </h3>
              <p className="mb-6 text-base text-gray-500">Start buying properties with PROPEX</p>
              <button
                className="h-[48px] cursor-pointer rounded-xl bg-primary px-6 py-2 font-semibold text-white"
                onClick={() => router.push("/home")}
              >
                Browse Properties
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPortfolio;
