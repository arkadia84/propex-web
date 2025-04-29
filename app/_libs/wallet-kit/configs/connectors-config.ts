import { CreateConnectorFn, injected } from "wagmi";

export const defaultConnectors = (): CreateConnectorFn[] => {
  const connectors: CreateConnectorFn[] = [];

  connectors.push(injected({ target: "metaMask" }));

  return connectors;
};
