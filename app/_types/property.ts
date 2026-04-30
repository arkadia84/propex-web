import { PortfolioOwnership } from "./portfolio";

export enum OfferType {
  SALE = 1,
  RENT = 2,
  SALE_AND_RENT = 3,
}

export interface IRequestCreatePropertyOwnerListing {
  type: number; // 1 = apartment, 2 = land, 3 = house
  leaseType: number; // 1 = freehold, 2 = leasehold, 3 = yearly rent
  leaseDuration: number; //in years
  name: string; //property name
  description: string; //property description
  bedroomCount: number; //number of bedrooms
  bathroomCount: number; //number of bathrooms
  landArea: number; //land area in square meters

  address: string; //address
  countryId: number; //country id
  subdistrictId: number; //subdistrict id
  latitude: number; //latitude
  longitude: number; //longitude

  propertyManagerContact: string; //property manager contact
  notaryContact: string; //notary contact
  realtorContact: string; //realtor contact

  value: number; //property value
  minPurchase: number; //minimum purchase
  financingDuration: number; //financing duration in years

  offerType: OfferType;

  photos: File[]; //photos
  "documents.0": string;
  "documents.1": string;
  "perks.0.minToken": number;
  "perks.0.maxToken": number;
  "perks.0.description": string;
  "perks.1.minToken": number;
  "perks.1.maxToken": number;
  "perks.1.description": string;
}

export enum LeaseType {
  FREEHOLD = 1,
  LEASEHOLD = 2,
  YEARLY_RENT = 3,
}

export enum TimelineStatus {
  "MINTED" = 1,
  "LISTED" = 2,
  "PURCHASED" = 3,
  "SOLD" = 4,
}

export interface PropertyTimeline {
  address: string;
  amount?: number;
  status: TimelineStatus;
  timestamp: string;
}

export interface DataProperty {
  id: number;
  name: string;
  type: number;
  description: string;
  address: string;
  countryId: number;
  provinceId: number;
  cityId: number;
  subdistrictId: number;
  latitude: null;
  longitude: null;
  bedroomCount: number;
  bathroomCount: number;
  landArea: number;
  leaseDuration: number;
  value: number;
  tokenPrice: number;
  minPurchase: number;
  tokenPurchased: number;
  tokenTotal: number;
  totalInvestors: number;
  status: number;
  ownerId: number;
  isHotDeal: boolean;
  isSellingFast: boolean;
  isComingSoon: boolean;
  isSoldOut: boolean;
  createdAt: Date;
  updatedAt: Date;
  medias: Media[];
  country: Country;
  province: Province;
  city: City;
  subdistrict: Subdistrict;
  leaseType: LeaseType;
  perks: Perk[];
  documents: IDocument[];
  realtorContact: string;
  notaryContact: string;
  propertyManagerContact: string;
  links: ILink[];
  marketDatas: IMarketData[];
  airbnbListingLink: string;
  ownerships: PortfolioOwnership[];
  safeAddress: string;
  financingDuration: number;
  averageDailyRate: number;
  occupanceRate: number;
  pastAPY: number;
  grossRentalIncome: number;
  netOperatingIncome: number;
  expensesAnnual: number;
  minimumRaise: number;
  endDate: Date;
  publishedAt: string;
  customUrl: string;
  timeline: PropertyTimeline[];
  soldPercentage: number;
  offerType: OfferType;
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
  totalWaitlist?: number;
}

export interface DataOwners {
  id: number;
  name: string;
  profilePicture: string;
}

export interface ILink {
  id: number;
  url: string;
  propertyId?: number;
  createdAt?: string;
  updatedAt?: string;
  // Metadata akan diambil secara dinamis
}

export interface IMultiSigWallet {
  network: string;
  address: string;
  tokenAddress: string | null;
  symbol: string;
  decimals: number;
  balance: number;
}

export interface IRequestMultisigTransferFunds {
  id: number;
  tokenAddress: string;
  to: string;
  amount: number;
}

export interface IMarketData {
  id: number;
  imageUrl: string;
  source: string;
  description: string;
  propertyId: number;
  createdAt: string;
  updatedAt: string;
}
export interface IDocument {
  id: number;
  title: string;
  name: string;
  type: string;
  url: string;
  propertyId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Perk {
  createdAt: string;
  updatedAt: string;
  id: number;
  description: string;
  maxToken: number;
  minToken: number;
  propertyId: number;
}

export interface City {
  id: number;
  name: string;
  provinceId: number;
}

export interface Country {
  id: number;
  code: string;
  name: string;
}

export interface Province {
  id: number;
  name: string;
  countryId: number;
}

export interface Subdistrict {
  id: number;
  name: string;
  cityId: number;
}

export interface PropertyParams {
  page: number;
  limit: number;
  orderBy: string;
  filterValues: string;
  filterOperators: string;
  filterKeys: string;
}

export interface IDataBuyToken {
  tokenCount: number;
  shares: number;
  price: number;
}

export interface DataPropertyOwner {
  id: number;
  name: string;
  type: number;
  description: string;
  address: string;
  countryId: number;
  provinceId: number;
  cityId: number;
  subdistrictId: number;
  latitude: number | null;
  longitude: number | null;
  bedroomCount: number;
  bathroomCount: number;
  landArea: number;
  leaseType: number;
  leaseDuration: number;
  airbnbListingLink: string;
  propertyManagerContact: string;
  notaryContact: string;
  realtorContact: string;
  value: number;
  tokenPrice: number;
  minPurchase: number;
  tokenPurchased: number;
  tokenTotal: number;
  totalInvestors: number;
  financingDuration: number;
  status: number;
  ownerId: number;
  isHotDeal: boolean;
  isSellingFast: boolean;
  isComingSoon: boolean;
  createdAt: Date;
  updatedAt: Date;
  medias: Media[];
  country: Country;
  province: Province;
  city: City;
  subdistrict: Subdistrict;
  documents: IDocument[];
  perks: Perk[];
  isNFTCreated: boolean;
  tokenAvailable: number;
  safeAddress?: string | null | undefined;
  averageDailyRate: number;
  occupanceRate: number;
  pastAPY: number;
  grossRentalIncome: number;
  netOperatingIncome: number;
  expensesAnnual: number;
  minimumRaise: number;
  customUrl?: string;
  isDraft?: boolean;
  earnings?: number;
  publishedAt?: string;
  offerType: OfferType;
}
export interface Media {
  id: number;
  publicId: string;
  url: string;
  propertyId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertyOwnerListingForm {
  title: string;
  description: string;
  propertyType: string;
  leaseDuration: string;
  price: string;
  photos: (File | null)[];
  lat: number;
  lng: number;
  address: string;
  contacts: Array<{
    name: string;
    phone: string;
    role: string;
  }>;
}

export interface IRequestSendNotification {
  type: number; // 1 = Token Purchase
  data: IDataTokenPurchase;
}

export interface IDataTokenPurchase {
  buyerName: string;
  amount: number;
  ownership: number;
  propertyId: number;
}

export interface IResponseSendNotification {
  buyerName: string;
  amount: number;
  ownership: number;
  property: {
    id: number;
    name: string;
    type: number;
    subdistrict: Subdistrict;
    city: City;
    province: Province;
    country: Country;
    long?: number;
    lat?: number;
  };
}

export enum PropertyStatus {
  PENDING = 1,
  APPROVED = 2,
  REJECTED = 3,
  PAID = 4,
  PUBLISHED = 5,
  REFUNDED = 6,
}

export interface IRequestCreatePaymentInquiry {
  id: number;
  promoCode: string | null;
}

export interface ExtendedDataProperty extends DataProperty {
  paymentHash: string | null;
}

export interface IResponseCreatePaymentInquiry {
  property: ExtendedDataProperty;
  promoCode: string;
  subtotal: number;
  discount: number;
  total: number;
}

export enum FractionalizeType {
  FRACTIONALIZE_10 = 1,
  FRACTIONALIZE_100 = 2,
  FRACTIONALIZE_1000 = 3,
  FRACTIONALIZE_1 = 4,
  FRACTIONALIZE_10000 = 5,
}

export interface IRequestCreateFractionalizeInquiry {
  id: number;
  fraction: FractionalizeType;
}

export interface IResponseCreateFractionalizeInquiry {
  property: ExtendedDataProperty;
  propertyValue: number;
  tokenAmount: number;
  tokenPrice: number;
}

export interface IRequestCreateInvestorPayment {
  id: number;
  amount: number;
}

export interface IRequestWaitlist {
  id: number;
}

export interface WaitlistMember {
  id: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    name: string;
    email: string;
    joinDate: string;
    verified: boolean;
  }
}

export interface PropertyWaitlistParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
  nameSearch?: string;
  emailSearch?: string;
  joinDateStart?: string;
  joinDateEnd?: string;
  isVerified?: boolean;
}
