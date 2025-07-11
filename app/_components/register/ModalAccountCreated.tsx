import Image from "next/image";
import React from "react";
import Modal from "../Modal";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";
import { useRouter } from "next/navigation";
interface ModalAccountCreatedProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalAccountCreated: React.FC<ModalAccountCreatedProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { state } = useGlobalContext();
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="">
      <div className="flex flex-col px-5 pt-5 pb-0">
        {/* Green Image/Illustration */}
        <div className="mb-6 w-full overflow-hidden rounded-2xl">
          <Image
            src="/images/success-modal.png" // sediakan gambar hijau ini di public/images/
            alt="Account Created"
            width={600}
            height={229}
            className="h-[229px] w-full object-cover"
            priority
          />
        </div>

        {/* Title */}
        <h2 className="mt-4 mb-2 text-xl font-semibold text-[#344054]">
          Your account has been created
        </h2>
        <p className="mb-6 text-sm text-[#36485C]">
          You{"'"}re all set to explore and invest in property-backed tokens with ease and security.
        </p>

        {/* User Card */}
        <div className="mb-4 w-full">
          <div className="flex flex-col rounded-xl border border-[#ECECEC] bg-white px-4 py-3 shadow-md">
            <span className="text-sm font-bold text-[#222222]">{state.user?.name}</span>
            <div>
              <span className="text-[10px] text-[#6D6D6D]">{state.user?.email}</span>
              <span className="mx-2 text-sm text-[#D9DFDF]">|</span>
              <span className="text-[10px] text-[#6D6D6D]">{Number(state.user?.role) === 2 ? "Property Owner" : "Investor"}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex w-full flex-col items-center justify-between border-t border-[#D9DFDF] p-4 sm:flex-row">
          <div className="flex w-full justify-end gap-4">
            <button
              onClick={() => {
                if (state.user?.role === 2) {
                  router.push("/owner/property");
                } else {
                  router.push("/home");
                }
              }}
              className={`rounded-lg bg-[#00272C] px-6 py-2 font-semibold text-white hover:bg-[#001a1e] cursor-pointer`}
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
