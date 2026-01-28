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
  TOKEN_PURCHASE = 3,
  LISTING_FEE_PAYMENT = 4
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

export interface ITransferFundsV2 {
  walletId: number;
  to: string;
  amount: number;
  verificationToken: string;
  otp: string;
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
  nftType: number;
  nftAmount: number;
  nftAddress: string;
}

export interface IResponseGetListNFTMultiSig {
  id: number;
  type: number;
  address: string;
  amount: number;
  createdAt: string;
  property: {
    id: number;
    name: string;
    type: number;
    country: {
      id: number;
      code: string;
      name: string;
    },
    province: {
      id: number;
      name: string;
      countryId: number;
    },
    city: {
      id: number;
      name: string;
      provinceId: number;
    },
    subdistrict: {
      id: number;
      name: string;
      cityId: number;
    },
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
    ownerId: number;
  };
}

export enum StatusTransaction {
  PENDING = 1,
  APPROVED = 2,
  REJECTED = 3,
}

export interface ISafeTransaction {
  id: number;
  transactionHash: string;
  type: TransactionType;
  from: string;
  to: string;
  amount: number;
  needAdminApproval: boolean;
  needOwnerApproval: boolean;
  status: StatusTransaction;
  propertyId: number;
  createdAt: string;
  updatedAt: string;
  property: {
    id: number;
    ownerId: number;
  };
}