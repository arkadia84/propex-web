"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/app/_libs/utils";
import {
  acceptResaleOffer,
  buyResaleListing,
  cancelResaleListing,
  cancelResaleOffer,
  createResaleListing,
  createResaleOffer,
  getResaleProperty,
  ResaleProperty,
  setResaleEarlyApproval,
} from "@/app/_services/resale";

const usd = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const date = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const errorText = (e: any) =>
  e?.response?.data?.message || e?.message || "Something went wrong. Nothing was charged.";

type Confirm = {
  title: string;
  lines: [string, string][];
  note?: string;
  success?: string;
  run: () => Promise<unknown>;
};

/** Resale market for one property: open listings and offers, and the holder's sell / accept actions. */
export default function ResaleMarket({ propertyId }: { propertyId: number }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["resale", propertyId],
    queryFn: () => getResaleProperty(propertyId).then((r) => r.data),
    retry: false,
  });
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const scrolled = useRef(false);
  const ready = !isLoading && !!data?.enabled;

  // The section renders after its data loads, so the browser's own jump to #resale misses it.
  useEffect(() => {
    if (!ready || scrolled.current || window.location.hash !== "#resale") return;
    scrolled.current = true;
    const t = setTimeout(
      () =>
        document.getElementById("resale")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      300
    );
    return () => clearTimeout(t);
  }, [ready]);

  if (isLoading || !data?.enabled) return null;
  const r = data as Required<ResaleProperty>;
  const feePct = r.fees.platformPercent + r.fees.originalOwnerPercent;
  const fees = (total: number) => {
    const platform = (total * r.fees.platformPercent) / 100;
    const owner = (total * r.fees.originalOwnerPercent) / 100;
    return { platform, owner, seller: total - platform - owner };
  };

  const run = async () => {
    if (!confirm) return;
    setBusy(true);
    setMessage(null);
    try {
      await confirm.run();
      setMessage({ ok: true, text: confirm.success ?? `${confirm.title}: done.` });
      setConfirm(null);
      await qc.invalidateQueries({ queryKey: ["resale", propertyId] });
      await qc.invalidateQueries({ queryKey: ["resale-mine"] });
    } catch (e) {
      setMessage({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const sellerLines = (total: number): [string, string][] => {
    const f = fees(total);
    return [
      ["Sale price", usd(total)],
      [`Platform fee (${r.fees.platformPercent}%)`, `− ${usd(f.platform)}`],
      [`Original owner fee (${r.fees.originalOwnerPercent}%)`, `− ${usd(f.owner)}`],
      ["You receive", usd(f.seller)],
    ];
  };

  const holders = data.holders ?? [];
  const openListings = r.listings.filter((l) => !l.isMine);
  const myListings = r.listings.filter((l) => l.isMine);

  return (
    <section id="resale" className="scroll-mt-32">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-foreground text-xl font-semibold">Resale market</h2>
        <p className="text-secondary text-xs">
          Seller pays a {feePct}% fee: {r.fees.platformPercent}% to Propex,{" "}
          {r.fees.originalOwnerPercent}% to the original owner.
        </p>
      </div>

      {!r.resaleOpen && (
        <p className="text-secondary mt-2 rounded-lg bg-[#F7F9FB] px-3 py-2 text-sm">
          Resale opens once every unit of this project is sold
          {r.canSell
            ? ". The original owner has approved early resale for you."
            : ", or earlier with the original owner’s approval."}
        </p>
      )}

      {message && (
        <p
          className={cn(
            "mt-3 rounded-lg px-3 py-2 text-sm",
            message.ok ? "bg-[#E8F7F0] text-[#00754A]" : "bg-[#FDECEC] text-[#B42318]"
          )}
        >
          {message.text}
        </p>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* For sale */}
        <div className="border-border rounded-xl border bg-white p-4">
          <h3 className="text-foreground text-sm font-semibold">For sale</h3>
          {openListings.length === 0 && myListings.length === 0 && (
            <p className="text-secondary mt-2 text-sm">No tokens for sale right now.</p>
          )}
          <ul className="mt-2 divide-y divide-[#F2F5F5]">
            {[...myListings, ...openListings].map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="tabular-nums">
                  {l.amount} token{l.amount > 1 ? "s" : ""} · {usd(l.pricePerToken)} each
                  {l.isMine && <span className="text-secondary ml-2 text-xs">(yours)</span>}
                </span>
                {l.isMine ? (
                  <Action
                    label="Cancel"
                    secondary
                    onClick={() =>
                      setConfirm({
                        title: "Cancel listing",
                        lines: [["Tokens back to you", String(l.amount)]],
                        run: () => cancelResaleListing(l.id),
                      })
                    }
                  />
                ) : (
                  <Action
                    label="Buy"
                    onClick={() =>
                      setConfirm({
                        title: "Buy tokens",
                        lines: [
                          ["Tokens", String(l.amount)],
                          ["You pay", usd(l.amount * l.pricePerToken)],
                        ],
                        note: "Paid in USDC from your wallet. The seller pays the fees.",
                        run: () => buyResaleListing(l.id, l.amount),
                      })
                    }
                  />
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Offers */}
        <div className="border-border rounded-xl border bg-white p-4">
          <h3 className="text-foreground text-sm font-semibold">Offers</h3>
          {r.offers.length === 0 && <p className="text-secondary mt-2 text-sm">No open offers.</p>}
          <ul className="mt-2 divide-y divide-[#F2F5F5]">
            {r.offers.map((o) => {
              const canAccept = !o.isMine && r.canSell && r.tokensHeld > 0;
              const amount = Math.min(o.amount, r.tokensHeld);
              return (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="tabular-nums">
                    {o.amount} token{o.amount > 1 ? "s" : ""} · {usd(o.pricePerToken)} each
                    <span className="text-secondary block text-xs">
                      Valid until {date(o.expiresAt)}
                      {o.isMine && " · yours"}
                    </span>
                  </span>
                  {o.isMine ? (
                    <Action
                      label="Cancel"
                      secondary
                      onClick={() =>
                        setConfirm({
                          title: "Cancel offer",
                          lines: [["Refunded to you", usd(o.amount * o.pricePerToken)]],
                          run: () => cancelResaleOffer(o.id),
                        })
                      }
                    />
                  ) : canAccept ? (
                    <Action
                      label="Accept"
                      onClick={() =>
                        setConfirm({
                          title: "Accept offer",
                          lines: [
                            ["Tokens sold", String(amount)],
                            ...sellerLines(amount * o.pricePerToken),
                          ],
                          run: () => acceptResaleOffer(o.id, amount),
                        })
                      }
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {r.tokensHeld > 0 && r.canSell && (
          <SellForm
            max={r.tokensHeld}
            onReview={(amount, price) =>
              setConfirm({
                title: "List for sale",
                lines: [["Tokens", String(amount)], ...sellerLines(amount * price)],
                note: "Your tokens are held by the resale contract until sold. You can cancel at any time.",
                run: () => createResaleListing({ propertyId, amount, pricePerToken: price }),
              })
            }
          />
        )}
        <OfferForm
          durations={r.offerDurationsDays}
          onReview={(amount, price, days) =>
            setConfirm({
              title: "Make an offer",
              lines: [
                ["Tokens", String(amount)],
                ["Price per token", usd(price)],
                ["Held from your wallet", usd(amount * price)],
                ["Valid for", `${days} day${days > 1 ? "s" : ""}`],
              ],
              note: "Your USDC is held until a holder accepts. Cancel any time; if no one accepts, it comes back after expiry.",
              run: () =>
                createResaleOffer({ propertyId, amount, pricePerToken: price, durationDays: days }),
            })
          }
        />
      </div>

      {r.isOriginalOwner && !r.resaleOpen && (
        <div className="border-border mt-4 rounded-xl border bg-white p-4">
          <h3 className="text-foreground text-sm font-semibold">Early resale approvals</h3>
          <p className="text-secondary text-xs">
            You are the original owner. Holders can resell before the project sells out only if you
            approve them.
          </p>
          {holders.length === 0 && (
            <p className="text-secondary mt-2 text-sm">No other holders yet.</p>
          )}
          <ul className="mt-2 divide-y divide-[#F2F5F5]">
            {holders.map((h) => (
              <li key={h.userId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>
                  {h.name}
                  <span className="text-secondary block text-xs tabular-nums">
                    {h.tokens} token{h.tokens > 1 ? "s" : ""} ·{" "}
                    {h.earlyApproved ? "Approved for early resale" : "Not approved"}
                  </span>
                </span>
                <Action
                  label={h.earlyApproved ? "Withdraw approval" : "Approve early resale"}
                  secondary={h.earlyApproved}
                  onClick={() =>
                    setConfirm({
                      title: h.earlyApproved
                        ? "Withdraw early resale approval"
                        : "Approve early resale",
                      lines: [
                        ["Holder", h.name],
                        ["Tokens held", String(h.tokens)],
                      ],
                      note: h.earlyApproved
                        ? "They will no longer be able to list or accept offers until the project sells out. Listings they already have open can still be bought until they cancel them."
                        : "They will be able to list their tokens and accept offers before the project sells out.",
                      success: h.earlyApproved
                        ? `Early resale approval withdrawn for ${h.name}.`
                        : `${h.name} is approved for early resale.`,
                      run: () =>
                        setResaleEarlyApproval({
                          propertyId,
                          holderUserId: h.userId,
                          approved: !h.earlyApproved,
                        }),
                    })
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {confirm && (
        <div className="border-primary mt-4 rounded-xl border-2 bg-white p-4">
          <h3 className="text-foreground text-sm font-semibold">{confirm.title}</h3>
          <dl className="mt-2 space-y-1 text-sm">
            {confirm.lines.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-secondary">{k}</dt>
                <dd className="text-foreground font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {confirm.note && <p className="text-secondary mt-2 text-xs">{confirm.note}</p>}
          <div className="mt-3 flex gap-2">
            <Action label={busy ? "Working…" : "Confirm"} onClick={run} disabled={busy} />
            <Action label="Back" secondary onClick={() => setConfirm(null)} disabled={busy} />
          </div>
        </div>
      )}
    </section>
  );
}

function Action({
  label,
  onClick,
  secondary,
  disabled,
}: {
  label: string;
  onClick: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        secondary
          ? "border-border text-primary border bg-white hover:bg-[#EEF2F2]"
          : "bg-primary text-white hover:opacity-90"
      )}
    >
      {label}
    </button>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
}) {
  return (
    <label className="block text-xs">
      <span className="text-secondary">{label}</span>
      <input
        type="number"
        min="0"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-border text-foreground mt-1 w-full rounded-lg border px-3 py-2 text-sm"
      />
    </label>
  );
}

function SellForm({
  max,
  onReview,
}: {
  max: number;
  onReview: (amount: number, price: number) => void;
}) {
  const [amount, setAmount] = useState("1");
  const [price, setPrice] = useState("");
  const a = Math.floor(Number(amount));
  const p = Number(price);
  const valid = a >= 1 && a <= max && p > 0;
  return (
    <div className="border-border rounded-xl border bg-white p-4">
      <h3 className="text-foreground text-sm font-semibold">Sell at a fixed price</h3>
      <p className="text-secondary text-xs">
        You hold {max} token{max > 1 ? "s" : ""}.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <NumberField label="Tokens" value={amount} onChange={setAmount} step="1" />
        <NumberField label="Price per token (USDC)" value={price} onChange={setPrice} step="0.01" />
      </div>
      <div className="mt-3">
        <Action label="Review" onClick={() => onReview(a, p)} disabled={!valid} />
      </div>
    </div>
  );
}

function OfferForm({
  durations,
  onReview,
}: {
  durations: number[];
  onReview: (amount: number, price: number, days: number) => void;
}) {
  const [amount, setAmount] = useState("1");
  const [price, setPrice] = useState("");
  const [days, setDays] = useState(durations.includes(7) ? 7 : durations[0]);
  const a = Math.floor(Number(amount));
  const p = Number(price);
  const valid = a >= 1 && p > 0;
  return (
    <div className="border-border rounded-xl border bg-white p-4">
      <h3 className="text-foreground text-sm font-semibold">Make an offer</h3>
      <p className="text-secondary text-xs">Holders can accept until it expires.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <NumberField label="Tokens" value={amount} onChange={setAmount} step="1" />
        <NumberField label="Price per token (USDC)" value={price} onChange={setPrice} step="0.01" />
      </div>
      <label className="mt-2 block text-xs">
        <span className="text-secondary">Valid for</span>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="border-border text-foreground mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm"
        >
          {durations.map((d) => (
            <option key={d} value={d}>
              {d} day{d > 1 ? "s" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3">
        <Action label="Review" onClick={() => onReview(a, p, days)} disabled={!valid} />
      </div>
    </div>
  );
}
