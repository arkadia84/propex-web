"use client";
import {
  createContext,
  Dispatch,
  FC,
  PropsWithChildren,
  useContext,
  useEffect,
} from "react";
import { JSONSchemaType, Schema } from "ajv";
import { MinimizedStatePersistentConfig, useMinimizedState } from "../_helpers";
import { DataUserInfo } from "../_types/auth";
import { getInfo } from "../_services/auth";
import { PropertyOwnerListingForm } from "../_types/property-owner-listing";

export const persistentStateConfig: MinimizedStatePersistentConfig<GlobalState> = {
  persistentName: "global-state",
  schema: {
    type: "object",
    properties: {
      token: {type: "string", nullable: true},
      tokenGoogle: {type: "string", nullable: true},
      listingForm: {type: "object", nullable: false},
    }
  }
}

export const schema: Schema | JSONSchemaType<GlobalState> = {
  properties: {
    user: {
      type: "object",
      default: {},
      nullable: false,
    },
    token: {
      type: "string",
      default: null,
      nullable: true,
    },
    tokenGoogle: {
      type: "string",
      default: null,
      nullable: true,
    },
    listingForm: {
      type: "object",
      default: {},
      nullable: false,
    },
  },
};
export interface GlobalState {
  user: DataUserInfo | null,
  innerWidth?: number;
  innerHeight?: number;
  isModalOpen: boolean,
  token: string | null,
  tokenGoogle: string | null,
  listingForm: PropertyOwnerListingForm,
}

export const DEFAULT_LAT = -8.7333;
export const DEFAULT_LNG = 115.1667;

export const initialGlobalState: GlobalState = {
  user: null,
  isModalOpen: false,
  token: null,
  tokenGoogle: null,
  listingForm: {
    propertyType: '',
    leaseType: '',
    leaseDuration: '',
    propertyName: '',
    description: '',
    bedroom: 0,
    bathroom: 0,
    area: 0,
    airbnbLink: '',
    propertyManager: '',
    notary: '',
    realtor: '',
    photos: Array(7).fill(""),
    documents: [""],
    perks: [{
      minToken: 0,
      maxToken: 0,
      description: ""
    }],
    financingDuration: 0,
    totalAmountNeeded: 0,
    location: {
      lat: DEFAULT_LAT,
      lng: DEFAULT_LNG
    },
    address: '',
    city: '',
    country: '',
    subdistrict: '',
    region: '',
    minPurchase: 0, 
  },
};

export const initialListingForm: PropertyOwnerListingForm = {
  propertyType: '',
  leaseType: '',
  leaseDuration: '',
  propertyName: '',
  description: '',
  bedroom: 0,
  bathroom: 0,
  area: 0,
  airbnbLink: '',
  propertyManager: '',
  notary: '',
  realtor: '',
  photos: Array(7).fill(""),
  documents: [""],
  perks: [{
    minToken: 0,
    maxToken: 0,
    description: ""
  }],
  financingDuration: 0,
  totalAmountNeeded: 0,
  location: {
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG
  },
  address: '',
  city: '',
  country: '',
  subdistrict: '',
  region: '', 
  minPurchase: 0,
}

export interface InitialContext {
  state: GlobalState;
  dispatch: Dispatch<Partial<GlobalState>>;
}

export const GlobalContext = createContext<InitialContext>({
  state: initialGlobalState,
  dispatch: () => {},
});

export const useGlobalContext = () => useContext(GlobalContext);

export const GlobalContextProvider: FC<PropsWithChildren> = (props) => {
  const [state, dispatch] = useMinimizedState<GlobalState>(initialGlobalState, persistentStateConfig);

  useEffect(() => {
    dispatch({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    });
  }, []);
  
  useEffect(() => {
    console.log(state.listingForm)
  }, [state.listingForm])
          

  useEffect(() => {
    if (state.token) {
      getInfo()
        .then((res) => {
          console.log(res.data, "res data")
          dispatch({
            user: res.data
          })
        })
        .catch((err) => {
          console.log(err)
        })
    }
  }, []);

  return (
    <GlobalContext.Provider value={{ state, dispatch }}>
      {props.children}
    </GlobalContext.Provider>
  );
};
