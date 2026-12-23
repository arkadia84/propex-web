"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import PropertyCard from "@/app/_components/home/PropertyCard";
import PropertyCardSkeleton from "@/app/_components/home/PropertyCardSkeleton";
import SectionDocuments from "@/app/_components/property/SectionDocuments";
import { MapPinIcon } from "@/app/_components/Icons";
import { getProperty } from "@/app/_services/property";
import { DataProperty } from "@/app/_types/property";
import { formatNumber, getPropertyCardOwnershipLabel } from "@/app/_helpers";
import { cn } from "@/app/_libs/utils";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import {
  EXAMPLE_PROJECT,
  getExampleDocuments,
  getExampleUnitCode,
  isExampleUnit,
  toLocalDemoPhoto,
} from "@/app/_data/exampleProject";

type CardProperty = React.ComponentProps<typeof PropertyCard>["property"];

const toCardProperty = (property: DataProperty): CardProperty => ({
  id: property.id,
  title: property.name,
  location: property.city?.name || "",
  ownership: getPropertyCardOwnershipLabel(property.leaseType, property.leaseDuration),
  pricePerToken: property.tokenPrice,
  value: property.value,
  soldPercentage: Math.round((property.tokenPurchased / (property.tokenTotal || 1)) * 100),
  isSoldOut: property.isSoldOut,
  minToken: property.minPurchase,
  status: { title: "" },
  image: property.medias?.length ? property.medias.map((m) => toLocalDemoPhoto(m.url))
    : [...EXAMPLE_PROJECT.gallery],
  avatars: (property.ownerships ?? []).map((o) => o.user.profilePicture || "/images/buyer1.png"),
  extraBuyers: property.totalInvestors,
  financingDuration: property.financingDuration,
  publishedAt: property.publishedAt,
  customUrl: property.customUrl,
  isComingSoon: property.isComingSoon,
  address: property.address,
  bedroomCount: property.bedroomCount,
  bathroomCount: property.bathroomCount,
  totalInvestors: property.totalInvestors,
  offerType: property.offerType,
  owner: property.owner,
});

const STEPS = [
  {
    title: "Choose your apartment",
    text: "Browse the available apartments and pick the one you want.",
  },
  {
    title: "Verify your identity and pay",
    text: "A quick identity check, then pay for the full apartment online.",
  },
  {
    title: "Receive your digital title",
    text: "Each apartment is held by its own company. You receive its digital title.",
  },
];

export default function ExampleProjectProjectPage() {
  const router = useRouter();
  const { state } = useGlobalContext();
  const [units, setUnits] = useState<DataProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  // Built after mount: document links need the site's own address.
  const [documents, setDocuments] = useState<{ title: string; url: string }[]>([]);
  useEffect(() => setDocuments(getExampleDocuments()), []);

  useEffect(() => {
    const load = async () => {
      try {
        // The list API has no customUrl filter, so fetch published properties and keep this project's units.
        const response = await getProperty({
          filterKeys: "",
          filterOperators: "",
          filterValues: "",
          orderBy: "",
          page: 1,
          limit: 500,
        });
        setUnits(response.data.data.filter((p: DataProperty) => isExampleUnit(p.customUrl)));
      } catch {
        setUnits([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // Sold first (so visitors see the project is selling), then available, each in unit order.
  const sortedUnits = useMemo(
    () =>
      [...units].sort((a, b) => {
        if (a.isSoldOut !== b.isSoldOut) return a.isSoldOut ? -1 : 1;
        return getExampleUnitCode(a.customUrl).localeCompare(getExampleUnitCode(b.customUrl));
      }),
    [units]
  );
  const availableCount = units.filter((u) => !u.isSoldOut).length;
  const visibleUnits = showAvailableOnly ? sortedUnits.filter((u) => !u.isSoldOut) : sortedUnits;
  const totalUnits = units.length || EXAMPLE_PROJECT.totalUnits;
  const fromPrice = units.length
    ? Math.min(...units.map((u) => u.value || EXAMPLE_PROJECT.pricePerUnitUSD))
    : EXAMPLE_PROJECT.pricePerUnitUSD;

  const facts = [
    { label: "Apartments", value: formatNumber(totalUnits) },
    { label: "Available", value: units.length ? formatNumber(availableCount) : "…" },
    { label: "From", value: `USD ${formatNumber(fromPrice)}` },
    { label: "Sold", value: units.length ? formatNumber(units.length - availableCount) : "…" },
  ];

  const scrollToApartments = () =>
    document.getElementById("apartments")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="w-full bg-[#F7F9FB]">
      {/* Hero */}
      <section className="relative h-[72vh] max-h-[760px] min-h-[480px] w-full overflow-hidden">
        <Image
          src={EXAMPLE_PROJECT.heroImage}
          alt={EXAMPLE_PROJECT.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[30%_75%] md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00161A]/90 via-[#00161A]/35 to-[#00161A]/10" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-[1120px] px-5 pb-16 md:px-6 md:pb-20">
            <span className="mb-4 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
              {EXAMPLE_PROJECT.tag}
            </span>
            <h1 className="font-poppins text-[34px] leading-tight font-semibold text-white md:text-6xl">
              {EXAMPLE_PROJECT.name}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-base text-white/85 md:text-lg">
              <MapPinIcon className="h-5 w-5 shrink-0" />
              {EXAMPLE_PROJECT.location}
            </p>
            <button
              type="button"
              onClick={scrollToApartments}
              className="mt-7 cursor-pointer rounded-xl bg-[#E5FD34] px-6 py-3 text-sm font-semibold text-[#00272C] transition-colors hover:bg-[#d6ee22]"
            >
              View apartments
            </button>
          </div>
        </div>
      </section>

      {/* Key facts */}
      <section className="relative z-10 mx-auto -mt-10 max-w-[1120px] px-5 md:px-6">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#E7ECEC] bg-white shadow-[0_12px_40px_rgba(0,39,44,0.10)] md:grid-cols-4">
          {facts.map((fact, idx) => (
            <div
              key={fact.label}
              className={cn(
                "px-5 py-5 md:px-7 md:py-6",
                idx % 2 === 0 && "border-r border-[#EEF2F2]",
                idx < 2 && "border-b border-[#EEF2F2] md:border-b-0",
                idx === 1 && "md:border-r"
              )}
            >
              <p className="text-secondary text-xs font-medium tracking-wide uppercase">
                {fact.label}
              </p>
              <p className="text-primary mt-1 text-lg font-semibold md:text-xl">{fact.value}</p>
            </div>
          ))}
        </div>
        <p className="text-secondary mt-3 text-xs">
          {EXAMPLE_PROJECT.ownership} · One apartment, one digital title · Prices in USD
        </p>
      </section>

      {/* How ownership works */}
      <section className="mx-auto max-w-[1120px] px-5 pt-14 md:px-6 md:pt-20">
        <h2 className="font-poppins text-primary text-2xl font-semibold md:text-3xl">
          How you own an apartment
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step, idx) => (
            <div key={step.title} className="rounded-2xl border border-[#E7ECEC] bg-white p-6">
              <span className="bg-primary flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white">
                {idx + 1}
              </span>
              <h3 className="text-primary mt-4 text-base font-semibold">{step.title}</h3>
              <p className="text-secondary mt-1 text-sm leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Apartments */}
      <section id="apartments" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 pt-14 pb-12 md:px-6 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-poppins text-primary text-2xl font-semibold md:text-3xl">
              Apartments
            </h2>
            <p className="text-secondary mt-1 text-sm">
              {isLoading
                ? "Loading apartments…"
                : `${formatNumber(availableCount)} of ${formatNumber(units.length)} available`}
            </p>
          </div>
          <div className="bg-background-200 flex rounded-xl border border-[#E7ECEC] p-1 text-sm font-semibold">
            {[
              { label: "All", value: false },
              { label: "Available", value: true },
            ].map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setShowAvailableOnly(tab.value)}
                className={cn(
                  "cursor-pointer rounded-lg px-4 py-2 transition-colors",
                  showAvailableOnly === tab.value ? "bg-primary text-white" : "text-secondary"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => <PropertyCardSkeleton key={idx} />)
          ) : visibleUnits.length > 0 ? (
            visibleUnits.map((unit) => (
              <div
                key={unit.id}
                className={cn("relative w-full sm:w-auto", unit.isSoldOut && "opacity-80")}
              >
                {unit.isSoldOut && (
                  // Always visible (no hover needed): dark veil over the photo with a "Sold" label.
                  <div className="pointer-events-none absolute inset-x-2 top-2 z-30 flex h-[186px] items-center justify-center rounded-xl bg-[#00161A]/55">
                    <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold tracking-widest text-[#00272C] uppercase shadow-md">
                      Sold
                    </span>
                  </div>
                )}
                <PropertyCard
                  property={toCardProperty(unit)}
                  onShowBuy={() => router.push(`/property/${unit.id}`)}
                  isSellerAccessingBuyerPages={state.isSellerAccessingBuyerPages}
                />
              </div>
            ))
          ) : (
            <p className="text-secondary col-span-full py-16 text-sm">
              The apartments will appear here shortly.
            </p>
          )}
        </div>
      </section>

      {/* Documents */}
      <section className="mx-auto max-w-[1120px] px-5 pb-14 md:px-6">
        <SectionDocuments documents={documents} />
        <p className="text-secondary mt-3 text-xs">
          Sample documents for this preview. Each apartment page also has its own economic rights document.
        </p>
      </section>

            {/* Disclaimer */}
      <footer className="border-t border-[#E7ECEC] bg-white">
        <div className="mx-auto max-w-[1120px] px-5 pt-8 pb-28 md:px-6 md:pb-10">
          <p className="text-secondary text-xs leading-relaxed">{EXAMPLE_PROJECT.disclaimer}</p>
        </div>
      </footer>
    </div>
  );
}
