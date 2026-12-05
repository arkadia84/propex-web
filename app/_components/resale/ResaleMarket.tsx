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
  ResaleHolder,
  ResaleProperty,
  requestResale,
  setResaleEarlyApproval,
} from "@/app/_services/resale";

const usd = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const date = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTime = (v: string) =>
  new Date(v).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const errorText = (e: any) =>
  e?.response?.data?.message || e?.message || "Something went wrong. Nothing was charged.";

type Confirm = {
  title: string;
  lines: [string, string][];
  note?: string;
  success?: string;
  run: () => Promise<unknown>;
};

/** Resale market for one property: pre-owned listings and offers, the holder's sell / accept actions,
 *  the holder's request to resell before sellout, and the original owner's approvals. */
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

  const holders = [...(data.holders ?? [])].sort(
    (a, b) => Number(b.request?.status === "pending") - Number(a.request?.status === "pending")
  );
  const openListings = r.listings.filter((l) => !l.isMine);
  const myListings = r.listings.filter((l) => l.isMine);
  const isHolder = r.tokensHeld > 0 && !r.isOriginalOwner;
  const floor = data.priceFloor ?? null;
  const request = data.request ?? null;

  const holderStatus = () => {
    if (r.canSell) return "The original owner has approved early resale for you.";
    if (request?.status === "pending" && request.autoApproveAt)
      return `Your request to resell is with the original owner. If they don’t answer, it counts as approved on ${dateTime(request.autoApproveAt)}.`;
    if (request?.status === "declined")
      return "The original owner declined your request to resell. You can sell once every unit is sold.";
    return "Before that, you can ask the original owner to let you resell.";
  };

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
        <div className="text-secondary mt-2 rounded-lg bg-[#F7F9FB] px-3 py-2 text-sm">
          <p>
            Resale opens once every unit of this project is sold.{" "}
            {isHolder ? holderStatus() : "Earlier resale needs the original owner’s approval."}
          </p>
          {floor !== null && (
            <p className="mt-1">
              Until then, tokens can’t be listed or offered below the original {usd(floor)} per
              token.
            </p>
          )}
          {isHolder && !r.canSell && !request && (
            <div className="mt-2">
              <Action
                label="Request to resell"
                onClick={() =>
                  setConfirm({
                    title: "Request to resell",
                    lines: [["Tokens you hold", String(r.tokensHeld)]],
                    note: "The original owner can approve or decline. If they don’t answer within 48 hours, your request counts as approved.",
                    success: "Request sent to the original owner.",
                    run: () => requestResale(propertyId),
                  })
                }
              />
            </div>
          )}
        </div>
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
          <h3 className="text-foreground text-sm font-semibold">Pre-owned tokens for sale</h3>
          {openListings.length === 0 && myListings.length === 0 && (
            <p className="text-secondary mt-2 text-sm">No pre-owned tokens for sale right now.</p>
          )}
          <ul className="mt-2 divide-y divide-[#F2F5F5]">
            {[...myListings, ...openListings].map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="tabular-nums">
                  <PreOwned />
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
                        note: "Pre-owned tokens, bought from another holder. Paid in USDC from your wallet. The seller pays the fees.",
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
            floor={floor}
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
          floor={floor}
          buyMore={r.tokensHeld > 0}
          onReview={(amount, price, days) =>
            setConfirm({
              title: r.tokensHeld > 0 ? "Offer to buy more" : "Make an offer",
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
            You are the original owner. Holders can resell before the project sells out only with
            your approval. A request you don’t answer within 48 hours counts as approved.
          </p>
          {holders.length === 0 && (
            <p className="text-secondary mt-2 text-sm">No other holders yet.</p>
          )}
          <ul className="mt-2 divide-y divide-[#F2F5F5]">
            {holders.map((h) => {
              const approved = h.earlyApproved || h.request?.status === "approved";
              const pending = !approved && h.request?.status === "pending";
              const decide = (yes: boolean) =>
                setConfirm({
                  title: yes
                    ? "Approve early resale"
                    : approved
                      ? "Withdraw early resale approval"
                      : "Decline request to resell",
                  lines: [
                    ["Holder", h.name],
                    ["Tokens held", String(h.tokens)],
                  ],
                  note: yes
                    ? "They will be able to list their tokens and accept offers before the project sells out, at or above the original price."
                    : approved
                      ? "They will no longer be able to list or accept offers until the project sells out. Their open listings for this property are cancelled and the tokens go back to them."
                      : "They won’t be able to resell until the project sells out.",
                  success: yes
                    ? `${h.name} is approved for early resale.`
                    : approved
                      ? `Early resale approval withdrawn for ${h.name}.`
                      : `Request from ${h.name} declined.`,
                  run: () =>
                    setResaleEarlyApproval({ propertyId, holderUserId: h.userId, approved: yes }),
                });
              return (
                <li
                  key={h.userId}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span>
                    {h.name}
                    <span className="text-secondary block text-xs tabular-nums">
                      {h.tokens} token{h.tokens > 1 ? "s" : ""} · {holderLabel(h, approved)}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    {approved ? (
                      <Action label="Withdraw approval" secondary onClick={() => decide(false)} />
                    ) : (
                      <Action
                        label={pending ? "Approve" : "Approve early resale"}
                        onClick={() => decide(true)}
                      />
                    )}
                    {pending && <Action label="Decline" secondary onClick={() => decide(false)} />}
                  </span>
                </li>
              );
            })}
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

function holderLabel(h: ResaleHolder, approved: boolean) {
  if (approved)
    return h.earlyApproved ? "Approved for early resale" : "Approved (no answer within 48 hours)";
  if (h.request?.status === "pending" && h.request.autoApproveAt)
    return `Asked to resell · counts as approved on ${dateTime(h.request.autoApproveAt)}`;
  if (h.request?.status === "declined") return "Request declined";
  return "Not approved";
}

function PreOwned() {
  return (
    <span className="text-secondary mr-2 rounded bg-[#EEF2F2] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
      Pre-owned
    </span>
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

function FloorHint({ floor, price }: { floor: number | null; price: number }) {
  if (floor === null) return null;
  const under = price > 0 && price < floor;
  return (
    <p className={cn("mt-2 text-xs", under ? "text-[#B42318]" : "text-secondary")}>
      Minimum {usd(floor)} per token until the project sells out.
    </p>
  );
}

function SellForm({
  max,
  floor,
  onReview,
}: {
  max: number;
  floor: number | null;
  onReview: (amount: number, price: number) => void;
}) {
  const [amount, setAmount] = useState("1");
  const [price, setPrice] = useState("");
  const a = Math.floor(Number(amount));
  const p = Number(price);
  const valid = a >= 1 && a <= max && p > 0 && (floor === null || p >= floor);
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
      <FloorHint floor={floor} price={p} />
      <div className="mt-3">
        <Action label="Review" onClick={() => onReview(a, p)} disabled={!valid} />
      </div>
    </div>
  );
}

function OfferForm({
  durations,
  floor,
  buyMore,
  onReview,
}: {
  durations: number[];
  floor: number | null;
  buyMore: boolean;
  onReview: (amount: number, price: number, days: number) => void;
}) {
  const [amount, setAmount] = useState("1");
  const [price, setPrice] = useState("");
  const [days, setDays] = useState(durations.includes(7) ? 7 : durations[0]);
  const a = Math.floor(Number(amount));
  const p = Number(price);
  const valid = a >= 1 && p > 0 && (floor === null || p >= floor);
  return (
    <div className="border-border rounded-xl border bg-white p-4">
      <h3 className="text-foreground text-sm font-semibold">
        {buyMore ? "Buy more" : "Make an offer"}
      </h3>
      <p className="text-secondary text-xs">
        {buyMore
          ? "Offer to buy more tokens from other holders. They can accept until it expires."
          : "Holders can accept until it expires."}
      </p>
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
      <FloorHint floor={floor} price={p} />
      <div className="mt-3">
        <Action label="Review" onClick={() => onReview(a, p, days)} disabled={!valid} />
      </div>
    </div>
  );
}
