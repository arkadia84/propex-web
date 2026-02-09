import React, { useMemo, useState } from "react";
import QRCode from "react-qr-code";
import Modal from "../../ui/Modal";
import { useHideHeaderModal } from "@/app/_helpers/hooksHideHeader";
import { useUser } from "@/app/_providers/UserProvider";

interface ModalAddFundsProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Called after the modal closes to show the previous notification modal again.
   */
  onShowNotif?: () => void;
  address?: string;
}

const ModalAddFunds: React.FC<ModalAddFundsProps> = ({
  isOpen,
  onClose,
  onShowNotif,
  address,
}) => {
  const { user } = useUser();
  const [copied, setCopied] = useState(false);

  const hideHeader = useHideHeaderModal();

  const walletAddress = useMemo(() => address || user?.baseAddress || "", [address, user?.baseAddress]);

  const handleCopyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleClose = () => {
    onClose();
    onShowNotif?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title=""
      hideHeader={hideHeader}
      classNameContent="max-md:min-h-screen"
    >
      <div className="flex flex-col px-5 pt-5 pb-6">
        <div className="mb-4 text-center">
          <h2 className="text-xl font-semibold text-[#344054]">Add Funds</h2>
          <p className="mt-1 text-sm text-[#36485C]">
            Scan the QR code or copy your wallet address to add funds.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <QRCode value={walletAddress || " "} size={200} level="H" />
          </div>

          <div className="w-full rounded-xl bg-background-200 p-4 text-center">
            <p className="text-sm text-secondary">Your Wallet Address</p>
            <p className="mt-1 break-all text-sm font-semibold text-foreground">
              {walletAddress || "-"}
            </p>
          </div>

          <button
            onClick={handleCopyAddress}
            disabled={!walletAddress}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-[10px] text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {copied ? "Address Copied" : "Copy Address"}
          </button>
        </div>

        <div className="mt-6 flex w-full justify-center border-t border-border pt-4">
          <button
            onClick={handleClose}
            className="w-full cursor-pointer rounded-xl border border-border px-4 py-[10px] text-sm font-semibold text-foreground transition hover:bg-background-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalAddFunds;
