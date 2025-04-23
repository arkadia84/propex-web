export interface DataCountry {
  id:   number
  code: string
  name: string
}

export interface DataProvice {
  id: number,
  name: string,
  countryId: number
}

export interface DataCity {
  id: number,
  name: string,
  provinceId: number
}

export interface DataSubDistrict {
  id: number,
  name: string,
  cityId: number
}