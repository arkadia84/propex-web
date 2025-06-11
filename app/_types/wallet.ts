export interface IWallet {
  id: number;
  network: string;
  address: string;
  symbol: string;
  decimals: number;
  balance: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export enum TransactionType {
  SEND = 1,
  RECEIVE = 2,
}

export interface ITransaction {
  id: number;
  transactionHash: string;
  type: TransactionType;
  from: string;
  to: string;
  amount: number;
  walletId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITransferFunds {
  walletId: number;
  to: string;
  amount: number;
}

export interface IResponseGetListNFT {
  id: number;
  transactionHash: string;
  amount: number;
  propertyId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  property: {
    id: number;
    name: string;
    type: number;
    country: {
      id: number;
      code: string;
      name: string;
    };
    province: {
      id: number;
      name: string;
      countryId: number;
    };
    city: {
      id: number;
      name: string;
      provinceId: number;
    };
    subdistrict: {
      id: number;
      name: string;
      cityId: number;
    };
    leaseType: number;
    leaseDuration: number;
    medias: {
      id: number;
      publicId: string;
      url: string;
      propertyId: number;
      createdAt: string;
      updatedAt: string;
    }[];
    tokenPrice: number;
  };
}

export interface IResponseGetListNFTMultiSig {
  id: number;
  name: string;
  type: number;
  country: {
    id: number;
    code: string; 
    name: string;
  };
  province: {
    id: number;
    name: string;
    countryId: number;
  };
  city: {
    id: number;
    name: string;
    provinceId: number;
  };
  subdistrict: {
    id: number;
    name: string;
    cityId: number;
  };
  leaseType: number;
  leaseDuration: number;
  medias: {
    id: number;
    publicId: string;
    url: string;
    propertyId: number;
    createdAt: string;
    updatedAt: string;
  }[];
  tokenPrice: number;
  nftType: number;
  nftAmount: number;
  nftAddress: string;
  createdAt: string;
  updatedAt: string;
}