import Image from "next/image";
import React from "react";
import Modal from "../Modal";
import { useGlobalContext } from "@/app/_providers/stores";
import { useRouter } from "next/navigation";
interface ModalAccountCreatedProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalAccountCreated: React.FC<ModalAccountCreatedProps> = ({
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const { state } = useGlobalContext();
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="">
      <div className="flex flex-col px-5 pt-5 pb-0">
        {/* Green Image/Illustration */}
        <div className="w-full rounded-2xl overflow-hidden mb-6">
          <Image
            src="/images/success-modal.png" // sediakan gambar hijau ini di public/images/
            alt="Account Created"
            width={600}
            height={229}
            className="w-full h-[229px] object-cover"
            priority
          />
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-[#344054] mb-2 mt-4">
          Your account has been created
        </h2>
        <p className="text-[#36485C] mb-6 text-sm">
          You{"'"}re all set to explore and invest in property-backed tokens with ease and security.
        </p>

        {/* User Card */}
        <div className="w-full mb-4">
          <div className="bg-white rounded-xl shadow-md px-4 py-3 flex flex-col border border-[#ECECEC]">
            <span className="font-bold text-[#222222] text-sm">{state.user?.name}</span>
            <div>
              <span className="text-[#6D6D6D] text-[10px]">{state.user?.email}</span>
              <span className="text-[#D9DFDF] text-sm mx-2">|</span>
              <span className="text-[#6D6D6D] text-[10px]">{state.user?.role}</span>
            </div>
          </div>
        </div>

        <div className="w-full flex flex-col sm:flex-row items-center justify-between p-4 border-t border-[#D9DFDF] mt-4">
          <div className="w-full flex gap-4 justify-end">
            <button
              onClick={() => {
                if (state.user?.role === 2) {
                  router.push("/owner/property");
                } else {
                  router.push("/");
                }
              }}
              className={`px-6 py-2 rounded-lg text-white font-semibold bg-[#00272C] hover:bg-[#001a1e]`}
            >
              Start
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalAccountCreated;
