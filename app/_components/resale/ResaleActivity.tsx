"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getMyResale } from "@/app/_services/resale";

const usd = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const date = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The user's open resale listings and offers. Hidden when there are none or resale is off. */
export default function ResaleActivity({ names }: { names: Record<number, string> }) {
  const { data } = useQuery({
    queryKey: ["resale-mine"],
    queryFn: () => getMyResale().then((r) => r.data),
    retry: false,
  });
  if (!data || (data.listings.length === 0 && data.offers.length === 0)) return null;
  const name = (id: number) => names[id] ?? `Property #${id}`;

  const rows = [
    ...data.listings.map((l) => ({
      key: `l${l.id}`,
      propertyId: l.propertyId,
      kind: "Selling pre-owned",
      detail: `${l.amount} token${l.amount > 1 ? "s" : ""} · ${usd(l.pricePerToken)} each`,
      status: "Listed",
    })),
    ...data.offers.map((o) => ({
      key: `o${o.id}`,
      propertyId: o.propertyId,
      kind: "Offer",
      detail: `${o.amount} token${o.amount > 1 ? "s" : ""} · ${usd(o.pricePerToken)} each`,
      status: o.expired ? "Expired: claim your refund" : `Valid until ${date(o.expiresAt)}`,
    })),
  ];

  return (
    <section className="border-border mt-6 rounded-2xl border bg-white p-5">
      <h2 className="text-foreground text-base font-semibold">Resale activity</h2>
      <ul className="mt-2 divide-y divide-[#F2F5F5]">
        {rows.map((r) => (
          <li
            key={r.key}
            className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="text-foreground font-semibold">
                {r.kind} · {name(r.propertyId)}
              </p>
              <p className="text-secondary text-xs tabular-nums">
                {r.detail} · {r.status}
              </p>
            </div>
            <Link
              href={`/property/${r.propertyId}#resale`}
              className="border-border text-primary rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#EEF2F2]"
            >
              Manage
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
