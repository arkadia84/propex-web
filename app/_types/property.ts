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
  propertyValue:  number;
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

export interface Media {
  id:         number;
  mediaUrl:   string;
  propertyId: number;
  createdAt:  Date;
  updatedAt:  Date;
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
