"use client";

import React from "react";
import Modal from "@/app/_components/ui/Modal";
import { KYCVerification } from "@/app/_components/register/KYCVerification";

interface KYCDialogProps {
  isOpen: boolean;
  onClose: () => void;
  formData?: {
    isVerified: boolean;
  };
  updateFormData?: (data: Partial<{ isVerified: boolean }>) => void;
}

export const KYCDialog: React.FC<KYCDialogProps> = ({
  isOpen,
  onClose,
  formData = { isVerified: false },
  updateFormData = () => {},
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="KYC Verification">
      <div className="px-6 py-4">
        <KYCVerification formData={formData} onClose={onClose} updateFormData={updateFormData} />
      </div>
    </Modal>
  );
};

export default KYCDialog;
