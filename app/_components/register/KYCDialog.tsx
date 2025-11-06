"use client";

import React, { useState } from "react";
import Modal from "@/app/_components/Modal";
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
  const [_isModalOpen, setIsModalOpen] = useState(false);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="KYC Verification"
    >
      <div className="px-6 py-4">
        <KYCVerification
          formData={formData}
          updateFormData={updateFormData}
          setIsModalOpen={setIsModalOpen}
        />
      </div>
    </Modal>
  );
};

export default KYCDialog;

