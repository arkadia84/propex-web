"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/app/_components/ui/Modal";
import { requestVerification } from "@/app/_services/verification";
import { useUser } from "@/app/_providers/UserProvider";
import { toast } from "react-hot-toast";

interface KYCDialogV2Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccessVerification: () => void;
  formData?: {
    isVerified: boolean;
  };
}

export const KYCDialogV2: React.FC<KYCDialogV2Props> = ({
  isOpen,
  onClose,
  onSuccessVerification,
}) => {
  const { user } = useUser();
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      const fetchVerificationUrl = async () => {
        setIsLoading(true);
        setError(null);
        setVerificationUrl(null);

        try {
          if (!user.email) {
            throw new Error("User email is required for verification");
          }

          // Phone number might not be available in user data, using empty string as fallback
          const response = await requestVerification({
            userId: user.id,
            email: user.email,
            phoneNumber: "", // API requires this field, but it may not be available in user data
          });

          if (response.data) {
            setVerificationUrl(response.data.url);
          } else {
            throw new Error("No verification URL returned from API");
          }
        } catch (err: any) {
          const errorMessage =
            err?.response?.data?.message || err?.message || "Failed to load verification session";
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setIsLoading(false);
        }
      };

      fetchVerificationUrl();
    } else if (!isOpen) {
      // Reset state when modal closes
      setVerificationUrl(null);
      setError(null);
      setIsLoading(false);
    }
  }, [isOpen, user]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://verify.didit.me') return;
      
      if (event.data?.type === 'verification_complete') {
        onSuccessVerification();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onClose]);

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
