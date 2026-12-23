"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { formatNumber, getPropertyCardOwnershipLabel, toTitleCaseLocation } from "@/app/_helpers";
import { cn } from "@/app/_libs/utils";
import { PortfolioItem } from "@/app/_types/portfolio";
import { toLocalDemoPhoto } from "@/app/_data/exampleProject";
import ResaleActivity from "@/app/_components/resale/ResaleActivity";

// Categorical slots in fixed order (validated palette); positions past the last fold into "Other".
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
const OTHER = "#9AA8AA";

const usd = (n: number) => `$${formatNumber(Math.round(n))}`;
const pct = (n: number) => `${n.toFixed(n > 0 && n < 1 ? 1 : 0)}%`;

type Holding = {
  id: number;
  propertyId: number;
  name: string;
  location: string;
  tenure: string;
  image: string;
  tokens: number;
  tokenTotal: number;
  ownership: number;
  invested: number;
  value: number;
  income: number;
  since: string;
  isArchive: boolean;
};

const toHolding = (item: PortfolioItem): Holding => {
  const p = item.property;
  const price = p.tokenPrice ?? item.tokenPrice ?? 0;
  const cityName = p.city?.name ? toTitleCaseLocation(p.city.name) : "";
  const countryName = p.country?.name ? toTitleCaseLocation(p.country.name) : "";
  return {
    id: item.id,
    propertyId: p.id,
    name: p.name,
    location: [cityName, countryName].filter(Boolean).join(", "),
    tenure: getPropertyCardOwnershipLabel(p.leaseType, p.leaseDuration),
    image: p.medias?.[0]?.url ? toLocalDemoPhoto(p.medias[0].url) : "/images/placeholder.png",
    tokens: item.amount,
    tokenTotal: p.tokenTotal || 1,
    ownership: (item.amount / (p.tokenTotal || 1)) * 100,
    invested: (item.tokenPrice || price) * item.amount,
    value: price * item.amount,
    income: item.earnings ?? 0,
    since: item.createdAt,
    isArchive: p.isArchive,
  };
};

const formatDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–";

export default function PortfolioView({ items }: { items: PortfolioItem[] }) {
  const router = useRouter();
  const [hovered, setHovered] = useState<number | null>(null);

  const holdings = useMemo(
    () => items.map(toHolding).sort((a, b) => b.value - a.value),
    [items]
  );
  const totals = useMemo(() => {
    const value = holdings.reduce((s, h) => s + h.value, 0);
    const invested = holdings.reduce((s, h) => s + h.invested, 0);
    const income = holdings.reduce((s, h) => s + h.income, 0);
    return { value, invested, income };
  }, [holdings]);

  // Allocation by asset: biggest first, colors follow the asset (fixed order by value), the rest folded into Other.
  const allocation = useMemo(() => {
    if (!totals.value) return [];
    const top = holdings.slice(0, SERIES.length);
    const rest = holdings.slice(SERIES.length);
    const slices = top.map((h, i) => ({ key: h.id, label: h.name, value: h.value, color: SERIES[i] }));
    if (rest.length) {
      slices.push({ key: -1, label: `Other (${rest.length})`, value: rest.reduce((s, h) => s + h.value, 0), color: OTHER });
    }
    return slices.map((s) => ({ ...s, share: (s.value / totals.value) * 100 }));
  }, [holdings, totals.value]);

  const byLocation = useMemo(() => {
    const map = new Map<string, number>();
    holdings.forEach((h) => map.set(h.location || "Other", (map.get(h.location || "Other") ?? 0) + h.value));
    return [...map.entries()]
      .map(([label, value]) => ({ label, value, share: totals.value ? (value / totals.value) * 100 : 0 }))
      .sort((a, b) => b.value - a.value);
  }, [holdings, totals.value]);

  const colorOf = (id: number) => allocation.find((a) => a.key === id)?.color ?? OTHER;
  const asOf = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const kpis = [
    { label: "Portfolio value", value: usd(totals.value), note: "At current token price" },
    { label: "Amount invested", value: usd(totals.invested), note: "Total paid for your tokens" },
    { label: "Income received", value: usd(totals.income), note: "Distributions paid to you" },
    {
      label: "Assets",
      value: formatNumber(holdings.length),
      note: `${formatNumber(holdings.reduce((s, h) => s + h.tokens, 0))} tokens held`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FB]">
      <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6 md:py-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-secondary text-xs font-semibold tracking-wider uppercase">Portfolio</p>
            <h1 className="font-poppins text-primary mt-1 text-2xl font-semibold md:text-3xl">
              Your real estate holdings
            </h1>
            <p className="text-secondary mt-1 text-sm">Valued as of {asOf}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/home")}
            className="border-border text-primary cursor-pointer rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#EEF2F2]"
          >
            Browse properties
          </button>
        </div>

        {/* KPI strip */}
        <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#E7ECEC] bg-white md:grid-cols-4">
          {kpis.map((k, i) => (
            <div
              key={k.label}
              className={cn(
                "px-5 py-5 md:px-6",
                i % 2 === 0 && "border-r border-[#EEF2F2]",
                i < 2 && "border-b border-[#EEF2F2] md:border-b-0",
                i === 1 && "md:border-r"
              )}
            >
              <p className="text-secondary text-xs font-medium tracking-wide uppercase">{k.label}</p>
              <p className="text-primary mt-1 text-xl font-semibold tabular-nums md:text-2xl">{k.value}</p>
              <p className="text-secondary mt-0.5 text-xs">{k.note}</p>
            </div>
          ))}
        </div>

        {holdings.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#E7ECEC] bg-white px-6 py-16 text-center">
            <h3 className="text-primary text-xl font-semibold">No holdings yet</h3>
            <p className="text-secondary mt-1 text-sm">Properties you buy on Propex will appear here.</p>
            <button
              type="button"
              className="bg-primary mt-6 cursor-pointer rounded-xl px-6 py-3 text-sm font-semibold text-white"
              onClick={() => router.push("/home")}
            >
              Browse properties
            </button>
          </div>
        ) : (
          <>
            {/* Allocation */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <section className="rounded-2xl border border-[#E7ECEC] bg-white p-5 md:col-span-2 md:p-6">
                <h2 className="text-primary text-base font-semibold">Allocation by asset</h2>
                <p className="text-secondary text-xs">Share of portfolio value</p>
                <div className="mt-4 flex h-3 w-full gap-[2px] overflow-hidden rounded" role="img" aria-label="Allocation by asset">
                  {allocation.map((s) => (
                    <div
                      key={s.key}
                      title={`${s.label}: ${usd(s.value)} (${pct(s.share)})`}
                      onPointerEnter={() => setHovered(s.key)}
                      onPointerLeave={() => setHovered(null)}
                      className="h-full transition-opacity first:rounded-l last:rounded-r"
                      style={{
                        width: `${s.share}%`,
                        background: s.color,
                        opacity: hovered === null || hovered === s.key ? 1 : 0.35,
                      }}
                    />
                  ))}
                </div>
                <ul className="mt-4 space-y-2">
                  {allocation.map((s) => (
                    <li
                      key={s.key}
                      onPointerEnter={() => setHovered(s.key)}
                      onPointerLeave={() => setHovered(null)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm",
                        hovered === s.key && "bg-[#F2F5F5]"
                      )}
                    >
                      <span className="size-2.5 shrink-0 rounded-sm" style={{ background: s.color }} />
                      <span className="text-foreground min-w-0 flex-1 truncate">{s.label}</span>
                      <span className="text-secondary tabular-nums">{usd(s.value)}</span>
                      <span className="text-foreground w-12 text-right font-semibold tabular-nums">{pct(s.share)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-[#E7ECEC] bg-white p-5 md:p-6">
                <h2 className="text-primary text-base font-semibold">By location</h2>
                <p className="text-secondary text-xs">Share of portfolio value</p>
                <ul className="mt-4 space-y-3">
                  {byLocation.map((l) => (
                    <li key={l.label}>
                      <div className="flex justify-between text-sm">
                        <span className="text-foreground truncate">{l.label}</span>
                        <span className="text-foreground font-semibold tabular-nums">{pct(l.share)}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded bg-[#EEF2F2]">
                        <div className="bg-primary h-full rounded" style={{ width: `${l.share}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Holdings */}
            <section className="mt-6 rounded-2xl border border-[#E7ECEC] bg-white">
              <div className="flex items-center justify-between px-5 pt-5 md:px-6">
                <h2 className="text-primary text-base font-semibold">Holdings</h2>
                <span className="text-secondary text-xs">{holdings.length} assets</span>
              </div>

              {/* Desktop table */}
              <div className="mt-3 hidden overflow-x-auto md:block">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead>
                    <tr className="text-secondary border-b border-[#EEF2F2] text-left text-xs tracking-wide uppercase">
                      <th className="py-3 pr-3 pl-6 font-medium">Asset</th>
                      <th className="px-3 py-3 text-right font-medium">Ownership</th>
                      <th className="px-3 py-3 text-right font-medium">Invested</th>
                      <th className="px-3 py-3 text-right font-medium">Value</th>
                      <th className="px-3 py-3 text-right font-medium">Income</th>
                      <th className="px-3 py-3 text-right font-medium">Weight</th>
                      <th className="py-3 pr-6 pl-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h) => (
                      <tr
                        key={h.id}
                        onPointerEnter={() => setHovered(allocation.some((a) => a.key === h.id) ? h.id : -1)}
                        onPointerLeave={() => setHovered(null)}
                        className="border-b border-[#F2F5F5] last:border-0 hover:bg-[#FAFBFB]"
                      >
                        <td className="max-w-[300px] py-3 pr-3 pl-6">
                          <div className="flex items-center gap-3">
                            <span className="h-10 w-1 shrink-0 rounded" style={{ background: colorOf(h.id) }} />
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                              <Image src={h.image} alt={h.name} fill sizes="48px" className="object-cover" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-foreground truncate font-semibold">{h.name}</p>
                              <p className="text-secondary truncate text-xs">
                                {[h.location, h.tenure].filter(Boolean).join(" · ")} · since {formatDate(h.since)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          <p className="text-foreground font-semibold">{pct(h.ownership)}</p>
                          <p className="text-secondary text-xs">
                            {formatNumber(h.tokens)} of {formatNumber(h.tokenTotal)}
                          </p>
                        </td>
                        <td className="text-foreground px-3 py-3 text-right tabular-nums">{usd(h.invested)}</td>
                        <td className="text-foreground px-3 py-3 text-right font-semibold tabular-nums">{usd(h.value)}</td>
                        <td className="text-foreground px-3 py-3 text-right tabular-nums">{usd(h.income)}</td>
                        <td className="text-foreground px-3 py-3 text-right tabular-nums">
                          {pct(totals.value ? (h.value / totals.value) * 100 : 0)}
                        </td>
                        <td className="py-3 pr-6 pl-3">
                          <HoldingActions h={h} onOpen={(path) => router.push(path)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Phone cards */}
              <ul className="mt-3 divide-y divide-[#F2F5F5] md:hidden">
                {holdings.map((h) => (
                  <li key={h.id} className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="h-12 w-1 shrink-0 rounded" style={{ background: colorOf(h.id) }} />
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                        <Image src={h.image} alt={h.name} fill sizes="56px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-foreground line-clamp-2 text-sm font-semibold">{h.name}</p>
                        <p className="text-secondary truncate text-xs">{[h.location, h.tenure].filter(Boolean).join(" · ")}</p>
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      {[
                        ["Value", usd(h.value)],
                        ["Invested", usd(h.invested)],
                        ["Income", usd(h.income)],
                        ["Ownership", pct(h.ownership)],
                        ["Tokens", `${formatNumber(h.tokens)} / ${formatNumber(h.tokenTotal)}`],
                        ["Weight", pct(totals.value ? (h.value / totals.value) * 100 : 0)],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-lg bg-[#F7F9FB] px-2.5 py-2">
                          <dt className="text-secondary">{label}</dt>
                          <dd className="text-foreground mt-0.5 font-semibold tabular-nums">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-3">
                      <HoldingActions h={h} onOpen={(path) => router.push(path)} full />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <ResaleActivity names={Object.fromEntries(holdings.map((h) => [h.propertyId, h.name]))} />

            <p className="text-secondary mt-4 text-xs">
              Values use the current token price of each property and are for information only.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function HoldingActions({ h, onOpen, full }: { h: Holding; onOpen: (path: string) => void; full?: boolean }) {
  return (
    <div className={cn("flex items-center justify-end gap-1.5", full && "justify-stretch gap-2")}>
      <button
        type="button"
        onClick={() => onOpen(`/property/${h.propertyId}`)}
        className={cn(
          "border-border text-primary cursor-pointer rounded-lg border bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#EEF2F2]",
          full && "flex-1"
        )}
      >
        View
      </button>
      <button
        type="button"
        disabled={h.isArchive}
        onClick={() => onOpen(`/property/${h.propertyId}#documents`)}
        className={cn(
          "border-border text-primary cursor-pointer rounded-lg border bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#EEF2F2] disabled:cursor-not-allowed disabled:opacity-50",
          full && "flex-1"
        )}
      >
        Documents
      </button>
      <button
        type="button"
        disabled={h.isArchive}
        onClick={() => onOpen(`/property/${h.propertyId}#resale`)}
        className={cn(
          "bg-primary cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
          full && "flex-1"
        )}
      >
        Resell
      </button>
    </div>
  );
}
