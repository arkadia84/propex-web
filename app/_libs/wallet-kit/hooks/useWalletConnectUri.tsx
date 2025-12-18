import { useEffect, useState } from "react";
import { Connector, useAccount, useConnect, useDisconnect } from "wagmi";

import { useWalletConnectConnector } from "./connectors";

type Props = {
  enabled?: boolean;
};

export function useWalletConnectUri(
  { enabled }: Props = {
    enabled: true,
  }
) {
  const [uri, setUri] = useState<string | undefined>(undefined);

  const connector: Connector = useWalletConnectConnector();

  const { isConnected } = useAccount();
  const { connectAsync } = useConnect();
  const { disconnectAsync } = useDisconnect();
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!enabled) return;

    async function handleMessage(message: any) {
      const { type, data } = message;
      if (type === "display_uri") {
        setUri(data);
      }
      /*
        // This has the URI as well, but we're probably better off using the one in the display_uri event
        if (type === 'connecting') {
          const p = await connector.getProvider();
          const uri = p.signer.uri; 
          setConnectorUri(uri);
        }
        */
    }
    async function handleDisconnect() {
      if (connector) connectWallet(connector);
    }

    async function connectWallet(connector: Connector) {
      const result = await connectAsync({ connector });
      if (result) return result;
      return false;
    }

    async function connectWalletConnect(connector: Connector) {
      try {
        setUri(undefined);
        await connectWallet(connector);
      } catch (error: any) {
        await disconnectAsync({
          connector,
        });
        if (error.code) {
          switch (error.code) {
            case 4001:
              connectWalletConnect(connector); // Regenerate QR code
              break;
            default:
              setError("Failed to connect, please refresh the page and try again.");
              setTimeout(() => {
                setError(undefined);
              }, 5000);
              break;
          }
        }
      }
    }
    if (isConnected) {
      setUri(undefined);
    } else {
      if (!connector || uri) return;
      if (connector && !isConnected) {
        connectWalletConnect(connector);
        connector.emitter.on("message", handleMessage);
        connector.emitter.on("disconnect", handleDisconnect);
        return () => {
          connector.emitter.off("message", handleMessage);
          connector.emitter.off("disconnect", handleDisconnect);
        };
      }
    }
  }, [enabled, connector, isConnected]);

  return {
    uri,
    error,
  };
}
