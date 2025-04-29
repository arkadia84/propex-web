import { Config, createConfig, CreateConfigParameters, Transport } from "wagmi";
import { arbitrum, Chain, mainnet, optimism, polygon } from "wagmi/chains";

import { defaultConnectors } from "./connectors-config";
import { getDefaultTransports } from "./default-transport";

export type _chains = readonly [Chain, ...Chain[]];
export type _transports = Record<_chains[number]["id"], Transport>;

interface GetDefaultConfigParameters<chains extends _chains, transports extends _transports>
  extends Omit<
    CreateConfigParameters<chains, transports>,
    // If you use 'client' you can't use 'transports' (we force to use 'transports')
    // More info here https://wagmi.sh/core/api/createConfig#client
    // We will also use our own 'connectors' instead of letting user specifying it
    "client" | "connectors" | "chains"
  > {
  chains?: [Chain, ...Chain[]];
}

export const defaultConfig = ({
  ...wagmiParameters
}: GetDefaultConfigParameters<_chains, _transports>): Config => {
  const { transports, chains, ...restWagmiParameters } = wagmiParameters;
  const defaultChains = chains || [mainnet, polygon, optimism, arbitrum];

  const _connectors = defaultConnectors(); // Type assertion

  const _transports = transports || getDefaultTransports({ chains });

  return createConfig({
    chains: defaultChains,
    connectors: _connectors,
    transports: _transports,
    ...restWagmiParameters,
  });
};
