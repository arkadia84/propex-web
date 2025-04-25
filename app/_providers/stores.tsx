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

export const persistentStateConfig: MinimizedStatePersistentConfig<GlobalState> = {
  persistentName: "global-state",
  schema: {
    type: "object",
    properties: {
      token: {type: "string", nullable: true},
      tokenGoogle: {type: "string", nullable: true},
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
  },
};
export interface GlobalState {
  user: DataUserInfo | null,
  innerWidth?: number;
  innerHeight?: number;
  isModalOpen: boolean,
  token: string | null,
  tokenGoogle: string | null,
}

export const initialGlobalState: GlobalState = {
  user: null,
  isModalOpen: false,
  token: null,
  tokenGoogle: null,
};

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
