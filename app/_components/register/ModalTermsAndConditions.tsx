"use client";
import React, { useState } from 'react';
import Modal from '../Modal';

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
  showProfile = true
}) => {
  const [agreed, setAgreed] = useState(false);

  const handleCreateProfile = () => {
    // Handle profile creation logic here
    if (agreed) {
      // Process form submission
      console.log("Profile created");
      setIsModalAccountCreatedOpen(true)
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
    >
      {/* User Info Card */}
      {showProfile && (
        <div className="mx-6 my-4">
          <div className="bg-[#F8F8F7] rounded-xl p-4">
            <h3 className="font-semibold text-[#222] text-sm">{name}</h3>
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
        <h4 className={`font-semibold text-[#222] mb-2 ${!showProfile ? 'my-4 mb-6' : ''}`}>Terms & Conditions</h4>
        <div className="max-h-[320px] overflow-y-auto bg-[#F8F8F7] rounded-xl p-4 text-sm text-[#222]">
          <p className="mb-4">
            Welcome to PROPEX, a digital platform for fractional real estate ownership and
            investment. By accessing or using our services, you agree to be bound by the
            following Terms and Conditions.
          </p>
          <p className="font-semibold mb-1">1. Eligibility</p>
          <p className="mb-4">
            To use PROPEX, you must be at least 18 years old and legally capable of entering
            into a binding agreement. By registering, you confirm that all information provided
            is accurate and up-to-date.
          </p>
          <p className="font-semibold mb-1">2. Account Registration</p>
          <p className="mb-4">
            When creating an account, you agree to provide true, accurate, and complete
            information. You are responsible for maintaining the confidentiality of your login
            credentials and for all activities that occur under your account.
          </p>
          <p className="font-semibold mb-1">3. Platform Usage</p>
          <p className="mb-4">
            As a user, you may:
          </p>
          <ul className='list-disc pl-4 mb-4'>
            <li>Browse listed properties and view fractional investment opportunities</li>
            <li>Purchase tokens representing fractional ownership</li>
            <li>Manage your investment portfolio or property listings (if you{"'"}re a property owner)</li>
          </ul>
          <p className="mb-4">
            PROPEX reserves the right to refuse or terminate access to any user found to be in violation of these terms.
          </p>
          <p className="font-semibold mb-1">4. Token Purchase and Ownership</p>
          <ul className='list-disc pl-4 mb-4'>
            <li>Token purchases are final and non-refundable unless otherwise stated.</li>
            <li>Ownership of tokens does not constitute legal ownership of real property, but rather an economic interest in a managed investment structure.</li>
            <li>All token transactions are recorded securely on the blockchain.</li>
          </ul>
          <p className="font-semibold mb-1">5. Property Owner Responsibilities</p>
          <p className="mb-4">
            If you list a property on PROPEX, you agree to:
          </p>
          <ul className='list-disc pl-4 mb-4'>
            <li>Provide accurate and complete property documentation</li>
            <li>Undergo any required legal and due diligence checks</li>
            <li>Comply with all local regulations and tax obligations</li>
          </ul>
          <p className="font-semibold mb-1">6. Fees and Payments</p>
          <p className="mb-4">
            Fees associated with listing, transaction, or management services will be clearly stated. By using PROPEX, you agree to pay any applicable fees.
          </p>
          <p className="font-semibold mb-1">7. Risk Acknowledgment</p>
          <p className="mb-4">
            Real estate investments carry inherent risk, including loss of capital. PROPEX does not provide financial or investment advice. You are responsible for evaluating the suitability of any investment.
          </p>
          <p className="font-semibold mb-1">8. Privacy Policy</p>
          <p className="mb-4">
            Your personal information is handled in accordance with our [Privacy Policy]. By using the platform, you consent to our data practices.
          </p>
          <p className="font-semibold mb-1">9. Modifications to the Service</p>
          <p className="mb-4">
            PROPEX may update or modify its services and these terms at any time. Users will be notified of significant changes and continued use constitutes acceptance.
          </p>
          <p className="font-semibold mb-1">10. Governing Law</p>
          <p className="mb-4">
            These Terms shall be governed by and interpreted in accordance with the laws of [Your Country/Region].
          </p>
          <p className="mb-4">
            By using the PROPEX platform, you acknowledge that you have read, understood, and agreed to these Terms and Conditions.
          </p>
        </div>
      </div>

      {/* Agreement and Buttons */}
      {showFooter ? (
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-[#D9DFDF] mt-4">
          <label className="flex items-center cursor-pointer mb-4 sm:mb-0">
            <div className="relative inline-block w-5 h-5 mr-2">
              <input
                type="checkbox"
                checked={agreed}
                onChange={() => setAgreed(!agreed)}
                className="absolute opacity-0 w-0 h-0"
              />
              <div className={`w-5 h-5 flex items-center justify-center rounded-sm border ${agreed ? 'bg-[#00272C] border-[#00272C]' : 'border-[#D9DFDF] bg-white'}`}>
                {agreed && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm">I agree to <span className="text-[#00272C]">Terms & Conditions</span></span>
          </label>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-[#00272C] text-[#00272C] rounded-lg hover:bg-gray-50 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateProfile}
              disabled={!agreed}
              className={`px-6 py-2 rounded-lg text-white font-semibold cursor-pointer ${
                agreed ? 'bg-[#00272C] hover:bg-[#001a1e]' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Create Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-end p-4 border-t border-[#D9DFDF] mt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-[#00272C] text-[#00272C] rounded-lg hover:bg-gray-50 font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      )}
    </Modal>
  );
};

export default ModalTermsAndConditions;
