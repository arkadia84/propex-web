"use client";
import { createContext, Dispatch, FC, PropsWithChildren, useContext, useEffect } from "react";
import { JSONSchemaType, Schema } from "ajv";
import { MinimizedStatePersistentConfig, useMinimizedState } from "../_helpers";
import { PropertyOwnerListingForm } from "../_types/property-owner-listing";
import { DataUserInfo } from "../_types/auth";
import { OfferType } from "../_types/property";

export const persistentStateConfig: MinimizedStatePersistentConfig<GlobalState> = {
  persistentName: "global-state",
  schema: {
    type: "object",
    properties: {
      listingForm: { type: "object", nullable: true },
      isSellerAccessingBuyerPages: { type: "boolean", nullable: true },
    },
  },
};

export const schema: Schema | JSONSchemaType<GlobalState> = {
  properties: {
    listingForm: {
      type: "object",
      default: {},
      nullable: false,
    },
    isSellerAccessingBuyerPages: {
      type: "boolean",
      nullable: true,
    },
  },
};

export interface GlobalState {
  innerWidth?: number;
  innerHeight?: number;
  isModalOpen: boolean;
  listingForm: PropertyOwnerListingForm;
  user: Partial<DataUserInfo>;
  isSellerAccessingBuyerPages?: boolean;
}

export const DEFAULT_LAT = -8.7333;
export const DEFAULT_LNG = 115.1667;

export const initialGlobalState: GlobalState = {
  isModalOpen: false,
  isSellerAccessingBuyerPages: false,
  listingForm: {
    countryId: 0,
    cityId: 0,
    provinceId: 0,
    propertyType: 0,
    offerType: OfferType.SALE,
    leaseType: "",
    leaseDuration: "",
    propertyName: "",
    description: "",
    bedroom: 0,
    bathroom: 0,
    area: 0,
    airbnbLink: "",
    propertyManager: "",
    notary: "",
    realtor: "",
    photos: Array(7).fill(""),
    documents: [
      {
        id: "",
        title: "",
        url: "",
        file: undefined,
      },
    ],
    perks: [
      {
        minToken: 0,
        maxToken: 0,
        description: "",
      },
    ],
    financingDuration: 0,
    totalAmountNeeded: 0,
    location: {
      lat: DEFAULT_LAT,
      lng: DEFAULT_LNG,
    },
    address: "",
    city: "",
    country: "",
    subdistrict: "",
    region: "",
    minPurchase: 0,
    minimumRaise: 0,
    performance: {
      averageDailyRate: 0,
      occupanceRate: 0,
      pastAPY: 0,
      grossRentalIncome: 0,
      netOperatingIncome: 0,
      expensesAnnual: 0,
    },
  },
  user: {
    id: 0,
    username: "",
    name: "",
    email: "",
    profilePicture: "",
    authProvider: "",
    role: 0,
    baseAddress: "",
    verificationToken: null,
    smartAccountId: "",
    aaEthereumId: "",
    verified: false,

    wallets: [],
    refererId: null,
    referralCode: "",
  },
};

export const initialListingForm: PropertyOwnerListingForm = {
  propertyType: 0,
  offerType: OfferType.SALE,
  countryId: 0,
  cityId: 0,
  provinceId: 0,
  leaseType: "",
  leaseDuration: "",
  propertyName: "",
  description: "",
  bedroom: 0,
  bathroom: 0,
  area: 0,
  airbnbLink: "",
  propertyManager: "",
  notary: "",
  realtor: "",
  photos: Array(7).fill(""),
  documents: [
    {
      id: "",
      title: "",
      url: "",
      file: undefined,
    },
  ],
  perks: [
    {
      minToken: 0,
      maxToken: 0,
      description: "",
    },
  ],
  financingDuration: 0,
  totalAmountNeeded: 0,
  location: {
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG,
  },
  address: "",
  city: "",
  country: "",
  subdistrict: "",
  region: "",
  minPurchase: 0,
  minimumRaise: 0,
  performance: {
    averageDailyRate: 0,
    occupanceRate: 0,
    pastAPY: 0,
    grossRentalIncome: 0,
    netOperatingIncome: 0,
    expensesAnnual: 0,
  },
};

export interface InitialContext {
  state: GlobalState;
  dispatch: Dispatch<Partial<GlobalState>>;
  clearUser: () => void;
}

export const GlobalContext = createContext<InitialContext>({
  state: initialGlobalState,
  dispatch: () => {},
  clearUser: () => {},
});

export const useGlobalContext = () => useContext(GlobalContext);

export const GlobalContextProvider: FC<PropsWithChildren> = (props) => {
  const [state, dispatch] = useMinimizedState<GlobalState>(
    initialGlobalState,
    persistentStateConfig
  );
  const clearUser = () => {
    dispatch({
      user: undefined,
    });
  };

  useEffect(() => {
    dispatch({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    });
  }, []);

  return (
    <GlobalContext.Provider value={{ state, dispatch, clearUser }}>
      {props.children}
    </GlobalContext.Provider>
  );
};
