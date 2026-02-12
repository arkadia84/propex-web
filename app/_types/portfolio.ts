export interface PortfolioMedia {
  id: number;
  publicId: string;
  url: string;
  propertyId: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioUser {
  id: number;
  name: string | null;
  profilePicture: string | null;
}

export interface PortfolioOwnership {
  user: PortfolioUser;
}

export interface PortfolioCountry {
  id: number;
  code: string;
  name: string;
}

export interface PortfolioProvince {
  id: number;
  name: string;
  countryId: number;
}

export interface PortfolioCity {
  id: number;
  name: string;
  provinceId: number;
}

export interface PortfolioSubdistrict {
  id: number;
  name: string;
  cityId: number;
}

export interface PortfolioProperty {
  id: number;
  name: string;
  type: number;
  country: PortfolioCountry;
  province: PortfolioProvince;
  city: PortfolioCity;
  subdistrict: PortfolioSubdistrict;
  leaseType: number;
  leaseDuration: number;
  medias: PortfolioMedia[];
  tokenPrice: number;
  tokenPurchased: number;
  tokenTotal: number;
  totalInvestors: number;
  ownerships: PortfolioOwnership[];
  isArchive: boolean;
}

export interface PortfolioItem {
  id: number;
  transactionHash: string;
  amount: number;
  propertyId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  property: PortfolioProperty;
  tokenPrice: number;
  tokenPurchased: number;
  tokenTotal: number;
  totalInvestors: number;
  earnings?: number;
}

export interface IResponsePortfolioStats {
  propCount: number;
  totalValue: number;
}