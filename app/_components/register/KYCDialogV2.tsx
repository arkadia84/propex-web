"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Modal from "@/app/_components/ui/Modal";
import { requestVerification } from "@/app/_services/verification";
import { useUser } from "@/app/_providers/UserProvider";
import { toast } from "react-hot-toast";
import { getSession } from "next-auth/react";
import { SOCKET_BASE_URL } from "@/app/_config/appConfig";
import { io, Socket } from "socket.io-client";

interface KYCDialogV2Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccessVerification: () => void;
  formData?: {
    isVerified: boolean;
  };
}

const DIDIT_WS_BASE = "wss://verification.didit.me/ws/session_status/";
const DIDIT_ORIGIN = "https://verify.didit.me";

export const KYCDialogV2: React.FC<KYCDialogV2Props> = ({
  isOpen,
  onClose,
  onSuccessVerification,
}) => {
  const { user, refetchUser } = useUser();
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasHandledRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const verificationSocketRef = useRef<Socket | null>(null);

  const handleSuccess = useCallback(() => {
    if (hasHandledRef.current) return;
    hasHandledRef.current = true;

    refetchUser();
    onSuccessVerification();
  }, [onSuccessVerification, refetchUser]);

  useEffect(() => {
    if (isOpen && user) {
      hasHandledRef.current = false;

      const fetchVerificationUrl = async () => {
        setIsLoading(true);
        setError(null);
        setVerificationUrl(null);
        setSessionToken(null);

        try {
          if (!user.email) {
            throw new Error("User email is required for verification");
          }

          const response = await requestVerification({
            userId: user.id,
            email: user.email,
            phoneNumber: "",
          });

          if (response.data) {
            setVerificationUrl(response.data.url);
            setSessionToken(response.data.tokenId);
          } else {
            throw new Error("No verification URL returned from API");
          }
        } catch (err: any) {
          const errorMessage =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load verification session";
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setIsLoading(false);
        }
      };

      fetchVerificationUrl();
    } else if (!isOpen) {
      setVerificationUrl(null);
      setSessionToken(null);
      setError(null);
      setIsLoading(false);
      hasHandledRef.current = false;

      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (verificationSocketRef.current) {
        verificationSocketRef.current.disconnect();
        verificationSocketRef.current.removeAllListeners();
        verificationSocketRef.current = null;
      }
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen || !sessionToken) return;

    const wsUrl = `${DIDIT_WS_BASE}?session_token=${sessionToken}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      console.log(event);
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const status = data?.status || data?.session_status;

        if (status === "Approved" || status === "approved") {
          handleSuccess();
        }
      } catch {
        // ignore non-JSON messages
      }
    };

    ws.onerror = () => {
      // WebSocket failed — postMessage fallback is still active
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [isOpen, sessionToken, handleSuccess]);

  // Backend verification socket: when Didit webhook fires, BE sends verification:success
  useEffect(() => {
    if (!isOpen || !sessionToken || !SOCKET_BASE_URL) return;

    let mounted = true;

    (async () => {
      const session = await getSession();
      const token = session?.accessToken;
      if (!token || !mounted) return;

      const socket = io(`${SOCKET_BASE_URL}/verification`, {
        query: { tokenId: sessionToken },
        auth: { token },
      });

      if (!mounted) {
        socket.disconnect();
        return;
      }

      verificationSocketRef.current = socket;

      socket.on("verification:ready", () => {
        // Connected and bound to this user's verification
      });

      socket.on("verification:success", (data: { status?: string }) => {
        if (data?.status === "approved") {
          handleSuccess();
        }
      });

      socket.on("verification:error", (data: { message?: string }) => {
        toast.error(data?.message ?? "Verification error");
      });
    })();

    return () => {
      mounted = false;
      if (verificationSocketRef.current) {
        verificationSocketRef.current.disconnect();
        verificationSocketRef.current.removeAllListeners();
        verificationSocketRef.current = null;
      }
    };
  }, [isOpen, sessionToken, handleSuccess]);

  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== DIDIT_ORIGIN) return;

      let payload: any = event.data;
      if (typeof payload === "string") {
        try {
          payload = JSON.parse(payload);
        } catch {
          return;
        }
      }

      const type = payload?.type;
      const status = payload?.status;

      const isCompleteEvent =
        type === "didit:verification:complete" || type === "verification_complete";

      if (isCompleteEvent && (status === "Approved" || status === "approved" || !status)) {
        handleSuccess();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isOpen, handleSuccess]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="KYC Verification">
      <div className="px-6 py-4">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-sm text-secondary">Loading verification session...</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-8">
            <p className="mb-4 text-sm text-red-600">{error}</p>
            <button
              onClick={onClose}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-[#003740]"
            >
              Close
            </button>
          </div>
        )}

        {verificationUrl && !isLoading && !error && (
          <div className="w-full">
            <iframe
              src={verificationUrl}
              className="h-[600px] w-full rounded-lg border border-border"
              title="KYC Verification"
              allow="camera; microphone; fullscreen; autoplay; encrypted-media"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default KYCDialogV2;
