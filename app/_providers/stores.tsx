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
import { useMinimizedState } from "../_helpers";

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
  },
};
export interface GlobalState {
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string;
  } | null,
  innerWidth?: number;
  innerHeight?: number;
  isModalOpen: boolean,
  token: string | null,
}

export const initialGlobalState: GlobalState = {
  user: null,
  isModalOpen: false,
  token: null,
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
  const [state, dispatch] = useMinimizedState<GlobalState>(initialGlobalState);

  useEffect(() => {
    dispatch({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    });
  }, []);

  return (
    <GlobalContext.Provider value={{ state, dispatch }}>
      {props.children}
    </GlobalContext.Provider>
  );
};
