import { propexAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";

export interface ResaleListing {
  id: number;
  amount: number;
  pricePerToken: number;
  isMine: boolean;
}

export interface ResaleOffer {
  id: number;
  amount: number;
  pricePerToken: number;
  expiresAt: string;
  isMine: boolean;
}

/** A holder's request to resell before sellout. Unanswered for 48h, it counts as approved. */
export interface ResaleRequest {
  status: "pending" | "approved" | "declined";
  createdAt: string;
  /** When a pending request counts as approved; null once decided. */
  autoApproveAt: string | null;
}

export interface ResaleHolder {
  userId: number;
  name: string;
  tokens: number;
  earlyApproved: boolean;
  request: ResaleRequest | null;
}

export interface ResaleProperty {
  enabled: boolean;
  propertyId: number;
  registered?: boolean;
  fees?: { platformPercent: number; originalOwnerPercent: number; paidBy: "seller" };
  resaleOpen?: boolean;
  canSell?: boolean;
  tokensHeld?: number;
  isOriginalOwner?: boolean;
  /** Lowest price per token for listings and offers before sellout; null after. */
  priceFloor?: number | null;
  /** This user's request to resell before sellout. */
  request?: ResaleRequest | null;
  offerDurationsDays?: number[];
  listings?: ResaleListing[];
  offers?: ResaleOffer[];
  /** Only returned to the property's original owner. */
  holders?: ResaleHolder[];
}

export interface ResaleMine {
  listings: { id: number; propertyId: number; amount: number; pricePerToken: number }[];
  offers: {
    id: number;
    propertyId: number;
    amount: number;
    pricePerToken: number;
    expiresAt: string;
    expired: boolean;
  }[];
}

type Tx = { transactionHash: string };

export const getResaleProperty = async (propertyId: number | string) =>
  await propexAPI
    .get<IResponseData<ResaleProperty>>(`/resale/property/${propertyId}`)
    .then((res) => res.data);

export const getMyResale = async () =>
  await propexAPI.get<IResponseData<ResaleMine>>("/resale/mine").then((res) => res.data);

export const createResaleListing = async (data: {
  propertyId: number;
  amount: number;
  pricePerToken: number;
}) => await propexAPI.post<IResponseData<Tx>>("/resale/listings", data).then((res) => res.data);

export const cancelResaleListing = async (id: number) =>
  await propexAPI.post<IResponseData<Tx>>(`/resale/listings/${id}/cancel`).then((res) => res.data);

export const buyResaleListing = async (id: number, amount: number) =>
  await propexAPI
    .post<IResponseData<Tx>>(`/resale/listings/${id}/buy`, { amount })
    .then((res) => res.data);

export const createResaleOffer = async (data: {
  propertyId: number;
  amount: number;
  pricePerToken: number;
  durationDays: number;
}) => await propexAPI.post<IResponseData<Tx>>("/resale/offers", data).then((res) => res.data);

export const cancelResaleOffer = async (id: number) =>
  await propexAPI.post<IResponseData<Tx>>(`/resale/offers/${id}/cancel`).then((res) => res.data);

export const acceptResaleOffer = async (id: number, amount: number) =>
  await propexAPI
    .post<IResponseData<Tx>>(`/resale/offers/${id}/accept`, { amount })
    .then((res) => res.data);

export const setResaleEarlyApproval = async (data: {
  propertyId: number;
  holderUserId: number;
  approved: boolean;
}) =>
  await propexAPI.post<IResponseData<Tx>>("/resale/early-approval", data).then((res) => res.data);

export const requestResale = async (propertyId: number) =>
  await propexAPI
    .post<IResponseData<{ request: ResaleRequest }>>("/resale/requests", { propertyId })
    .then((res) => res.data);
