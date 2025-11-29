"use client";
import React, { useState } from "react";
import Modal from "../Modal";

interface ModalTermsAndConditionsProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  email: string;
  name: string;
  userType?: string;
  setIsModalAccountCreatedOpen: (isModalOpen: boolean) => void;
  showFooter?: boolean;
  showProfile?: boolean;
}

const ModalTermsAndConditions: React.FC<ModalTermsAndConditionsProps> = ({
  title = "Create your Profile",
  isOpen,
  onClose,
  email,
  name,
  userType = "Buyer",
  setIsModalAccountCreatedOpen,
  showFooter = true,
  showProfile = true,
}) => {
  const [agreed, setAgreed] = useState(false);

  const handleCreateProfile = () => {
    // Handle profile creation logic here
    if (agreed) {
      // Process form submission
      console.log("Profile created");
      setIsModalAccountCreatedOpen(true);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      {/* User Info Card */}
      {showProfile && (
        <div className="mx-6 my-4">
          <div className="rounded-xl bg-[#F8F8F7] p-4">
            <h3 className="text-sm font-semibold text-[#222]">{name}</h3>
            <div className="flex items-center text-[10px] text-[#6D6D6D]">
              <span>{email}</span>
              <span className="mx-2 text-[#D9DFDF]">|</span>
              <span>{userType}</span>
            </div>
          </div>
        </div>
      )}

      {/* Terms & Conditions */}
      <div className="mx-6">
        <h4 className={`mb-2 font-semibold text-[#222] ${!showProfile ? "my-4 mb-6" : ""}`}>
          Terms & Conditions
        </h4>
        <div className="max-h-[320px] overflow-y-auto rounded-xl bg-[#F8F8F7] p-4 text-sm text-[#222]">
          <p className="mb-4">
            Welcome to PROPEX, a digital platform for fractional real estate ownership and
            investment. By accessing or using our services, you agree to be bound by the following
            Terms and Conditions.
          </p>
          <p className="mb-1 font-semibold">1. Eligibility</p>
          <p className="mb-4">
            To use PROPEX, you must be at least 18 years old and legally capable of entering into a
            binding agreement. By registering, you confirm that all information provided is accurate
            and up-to-date.
          </p>
          <p className="mb-1 font-semibold">2. Account Registration</p>
          <p className="mb-4">
            When creating an account, you agree to provide true, accurate, and complete information.
            You are responsible for maintaining the confidentiality of your login credentials and
            for all activities that occur under your account.
          </p>
          <p className="mb-1 font-semibold">3. Platform Usage</p>
          <p className="mb-4">As a user, you may:</p>
          <ul className="mb-4 list-disc pl-4">
            <li>Browse listed properties and view fractional investment opportunities</li>
            <li>Purchase tokens representing fractional ownership</li>
            <li>
              Manage your investment portfolio or property listings (if you{"'"}re a property owner)
            </li>
          </ul>
          <p className="mb-4">
            PROPEX reserves the right to refuse or terminate access to any user found to be in
            violation of these terms.
          </p>
          <p className="mb-1 font-semibold">4. Token Purchase and Ownership</p>
          <ul className="mb-4 list-disc pl-4">
            <li>Token purchases are final and non-refundable unless otherwise stated.</li>
            <li>
              Ownership of tokens does not constitute legal ownership of real property, but rather
              an economic interest in a managed investment structure.
            </li>
            <li>All token transactions are recorded securely on the blockchain.</li>
          </ul>
          <p className="mb-1 font-semibold">5. Property Owner Responsibilities</p>
          <p className="mb-4">If you list a property on PROPEX, you agree to:</p>
          <ul className="mb-4 list-disc pl-4">
            <li>Provide accurate and complete property documentation</li>
            <li>Undergo any required legal and due diligence checks</li>
            <li>Comply with all local regulations and tax obligations</li>
          </ul>
          <p className="mb-1 font-semibold">6. Fees and Payments</p>
          <p className="mb-4">
            Fees associated with listing, transaction, or management services will be clearly
            stated. By using PROPEX, you agree to pay any applicable fees.
          </p>
          <p className="mb-1 font-semibold">7. Risk Acknowledgment</p>
          <p className="mb-4">
            Real estate investments carry inherent risk, including loss of capital. PROPEX does not
            provide financial or investment advice. You are responsible for evaluating the
            suitability of any investment.
          </p>
          <p className="mb-1 font-semibold">8. Privacy Policy</p>
          <p className="mb-4">
            Your personal information is handled in accordance with our [Privacy Policy]. By using
            the platform, you consent to our data practices.
          </p>
          <p className="mb-1 font-semibold">9. Modifications to the Service</p>
          <p className="mb-4">
            PROPEX may update or modify its services and these terms at any time. Users will be
            notified of significant changes and continued use constitutes acceptance.
          </p>
          <p className="mb-1 font-semibold">10. Governing Law</p>
          <p className="mb-4">
            These Terms shall be governed by and interpreted in accordance with the laws of [Your
            Country/Region].
          </p>
          <p className="mb-4">
            By using the PROPEX platform, you acknowledge that you have read, understood, and agreed
            to these Terms and Conditions.
          </p>
        </div>
      </div>

      {/* Agreement and Buttons */}
      {showFooter ? (
        <div className="mt-4 flex flex-col items-center justify-between border-t border-[#D9DFDF] p-4 sm:flex-row">
          <label className="mb-4 flex cursor-pointer items-center sm:mb-0">
            <div className="relative mr-2 inline-block h-5 w-5">
              <input
                type="checkbox"
                checked={agreed}
                onChange={() => setAgreed(!agreed)}
                className="absolute h-0 w-0 opacity-0"
              />
              <div
                className={`flex h-5 w-5 items-center justify-center rounded-sm border ${agreed ? "border-[#00272C] bg-[#00272C]" : "border-[#D9DFDF] bg-white"}`}
              >
                {agreed && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm">
              I agree to <span className="text-[#00272C]">Terms & Conditions</span>
            </span>
          </label>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#00272C] px-6 py-2 font-semibold text-[#00272C] hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateProfile}
              disabled={!agreed}
              className={`cursor-pointer rounded-lg px-6 py-2 font-semibold text-white ${
                agreed ? "bg-[#00272C] hover:bg-[#001a1e]" : "cursor-not-allowed bg-gray-400"
              }`}
            >
              Create Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-end border-t border-[#D9DFDF] p-4 sm:flex-row">
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#00272C] px-6 py-2 font-semibold text-[#00272C] hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      )}
    </Modal>
  );
};

export default ModalTermsAndConditions;
