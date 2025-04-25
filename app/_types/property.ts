export enum LeaseType {
  FREEHOLD = 1,
  LEASEHOLD = 2,
}
export interface DataProperty {
  id:             number;
  name:           string;
  type:           number;
  description:    string;
  address:        string;
  countryId:      number;
  provinceId:     number;
  cityId:         number;
  subdistrictId:  number;
  latitude:       null;
  longitude:      null;
  bedroomCount:   number;
  bathroomCount:  number;
  landArea:       number;
  leaseDuration:  number;
  value:          number;
  tokenPrice:     number;
  minPurchase:    number;
  tokenPurchased: number;
  tokenTotal:     number;
  totalInvestors: number;
  status:         number;
  ownerId:        number;
  isHotDeal:      boolean;
  isSellingFast:  boolean;
  createdAt:      Date;
  updatedAt:      Date;
  medias:         Media[];
  country:        Country;
  province:       Province;
  city:           City;
  subdistrict:    Subdistrict;
  leaseType:      LeaseType;
  perks:          Perk[];
  documents:      IDocument[];
  realtorContact: string;
  notaryContact: string;
  propertyManagerContact: string;
  Links: ILink[]
  marketDatas: IMarketData[]
}

export interface ILink {
  id: number;
  url: string;
  propertyId?: number;
  createdAt?: string;
  updatedAt?: string;
  // Metadata akan diambil secara dinamis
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
  id:         number;
  name:       string;
  provinceId: number;
}

export interface Country {
  id:   number;
  code: string;
  name: string;
}

export interface Province {
  id:        number;
  name:      string;
  countryId: number;
}

export interface Subdistrict {
  id:     number;
  name:   string;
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
  tokenCount: number
  shares: number
  price: number
}

export interface DataPropertyOwner {
  id:                     number;
  name:                   string;
  type:                   number;
  description:            string;
  address:                string;
  countryId:              number;
  provinceId:             number;
  cityId:                 number;
  subdistrictId:          number;
  latitude:               number | null;
  longitude:              number | null;
  bedroomCount:           number;
  bathroomCount:          number;
  landArea:               number;
  leaseType:              number;
  leaseDuration:          number;
  airbnbListingLink:      string;
  propertyManagerContact: string;
  notaryContact:          string;
  realtorContact:         string;
  value:                  number;
  tokenPrice:             number;
  minPurchase:            number;
  tokenPurchased:         number;
  tokenTotal:             number;
  totalInvestors:         number;
  financingDuration:      number;
  status:                 number;
  ownerId:                number;
  isHotDeal:              boolean;
  isSellingFast:          boolean;
  createdAt:              Date;
  updatedAt:              Date;
  medias:                 Media[];
  country:                Country;
  province:               Province;
  city:                   City;
  subdistrict:            Subdistrict;
}
export interface Media {
  id:         number;
  publicId:   string;
  url:        string;
  propertyId: number;
  createdAt:  Date;
  updatedAt:  Date;
}
