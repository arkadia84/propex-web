"use client";

import Image from "next/image";
import { Clock, ExternalLink } from "lucide-react";
import { Button } from "@/app/_components/Button";
import { IoIosCheckmark, IoIosClose } from "react-icons/io";
import {
  ISafeTransaction,
  ITransaction,
  StatusTransaction,
  TransactionType,
} from "@/app/_types/wallet";
import { StatusBadgeTransaction } from "./StatusBadgeTransaction";
import { toast } from "react-hot-toast";
import { postApproveTransaction, postRejectTransaction } from "@/app/_services/wallet";
import { useState } from "react";
import { formatNumber } from "@/app/_helpers";
import { getUrlExplorer } from "@/app/_libs/utils";

interface TransactionCardProps {
  transaction: ISafeTransaction;
  propertyId?: string;
  fetchAllTransactions?: () => void;
  index?: number;
}

interface RegularTransactionCardProps {
  transaction: ITransaction;
}

// Component for regular wallet transactions
export function RegularTransactionCard({ transaction }: RegularTransactionCardProps) {
  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getTransactionType = () => {
    if (transaction.type === TransactionType.SEND) {
      return "Send";
    } else if (transaction.type === TransactionType.RECEIVE) {
      return "Receive";
    } else if (transaction.type === TransactionType.TOKEN_PURCHASE) {
      return "Token Purchase";
    } else if (transaction.type === TransactionType.LISTING_FEE_PAYMENT) {
      return "Listing Fee Payment";
    } else {
      return "Unknown";
    }
  };

  const handleExploreBlockchain = () => {
    if (transaction.transactionHash) {
      const url = getUrlExplorer(transaction.transactionHash);
      window.open(url, "_blank");
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex flex-row items-center">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full">
            <Image
              src="/images/logo-token-usdc.png"
              alt="token-logo"
              className="h-8 w-8"
              width={100}
              height={100}
            />
            <Image
              src="/images/logo-base.png"
              alt="overlay-token-logo"
              className="absolute right-0 bottom-0 h-3 w-3"
              width={100}
              height={100}
            />
          </div>
          <div className="ml-3">
            <h3 className="font-medium">{getTransactionType()}</h3>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xl font-semibold text-[#222222]">
            {formatNumber(transaction.amount)} USDC
          </p>
        </div>
      </div>
      <div className="mt-4 flex w-full flex-row justify-between rounded-lg bg-[#F7F9FB] px-3 py-2">
        <p className="text-xs text-[#6D6D6D]">
          {transaction.type === TransactionType.SEND ||
          transaction.type === TransactionType.LISTING_FEE_PAYMENT
            ? `Receiver: ${transaction.to?.slice(0, 6)}...${transaction.to?.slice(-4)}`
            : `From: ${transaction.from?.slice(0, 6)}...${transaction.from?.slice(-4)}`}
        </p>
        <p className="flex items-center justify-end text-xs">
          <Clock className="mr-1 h-3 w-3" />
          {formatTimestamp(transaction.createdAt)}
        </p>
      </div>
      <div className="mt-4 flex w-full flex-row items-center justify-between rounded-lg py-2">
        <div className="rounded-full bg-[#CCFFD0] px-3 py-1 text-xs font-semibold text-[#006609]">
          COMPLETED
        </div>
        {transaction.transactionHash && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            onClick={handleExploreBlockchain}
            title="View on Blockchain Explorer"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

// Component for multisig wallet transactions
export default function TransactionCard({
  transaction,
  fetchAllTransactions,
}: TransactionCardProps) {
  // Use StatusTransaction enum for status
  const isPending = transaction.status === StatusTransaction.PENDING;
  const isApproved = transaction.status === StatusTransaction.APPROVED;
  const isRejected = transaction.status === StatusTransaction.REJECTED;

  const [loadingApprove, setLoadingApprove] = useState(false);
  const [loadingReject, setLoadingReject] = useState(false);

  // Extract amount and currency from dataDecoded
  const getTransactionDetails = () => {
    let typeLabel = "Send";
    if (transaction.type === TransactionType.RECEIVE) typeLabel = "Receive";
    if (transaction.type === TransactionType.TOKEN_PURCHASE) typeLabel = "Token Purchase";
    if (transaction.type === TransactionType.LISTING_FEE_PAYMENT) typeLabel = "Listing Fee Payment";
    return {
      amount: transaction.amount || "0",
      currency: "USDC",
      recipient: transaction.to,
      sender: transaction.from,
      type: typeLabel,
    };
  };

  const details = getTransactionDetails();

  // Format timestamp
  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Get status for StatusBadge
  const getStatus = () => {
    if (isRejected) return 3; // Failed/Rejected
    if (isApproved) return 4; // Success/Approved
    if (isPending && transaction.needOwnerApproval) return 2; // Pending Approval
    return 1; // Default to Pending
  };

  const handleExploreBlockchain = () => {
    // Use transactionHash if available
    const hash = transaction.transactionHash;
    if (hash) {
      const url = getUrlExplorer(hash);
      window.open(url, "_blank");
    }
  };

  const handleApprove = async () => {
    try {
      setLoadingApprove(true);
      await postApproveTransaction({
        id: transaction.id.toString(),
      });
      toast.success("Transaction approved");
      setTimeout(() => {
        if (fetchAllTransactions) {
          fetchAllTransactions();
        }
        setLoadingApprove(false);
      }, 2000);
    } catch (error: any) {
      setLoadingApprove(false);
      console.error("Error submitting property:", error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to approve transaction");
      }
    } finally {
      setTimeout(() => {
        setLoadingApprove(false);
      }, 2000);
    }
  };

  const handleReject = async () => {
    try {
      setLoadingReject(true);
      await postRejectTransaction({
        id: transaction.id.toString(),
      });
      toast.success("Transaction rejected");
      setTimeout(() => {
        if (fetchAllTransactions) {
          fetchAllTransactions();
        }
        setLoadingReject(false);
      }, 2000);
    } catch (error: any) {
      setLoadingReject(false);
      console.error("Error submitting property:", error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to reject transaction");
      }
    } finally {
      setTimeout(() => {
        setLoadingReject(false);
      }, 2000);
    }
  };

  // Only show approve/reject if at least one approval is needed
  const showActionButtons = isPending && transaction.needOwnerApproval;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex flex-row items-center">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full">
            <Image
              src="/images/logo-token-usdc.png"
              alt="token-logo"
              className="h-8 w-8"
              width={100}
              height={100}
            />
            <Image
              src="/images/logo-base.png"
              alt="overlay-token-logo"
              className="absolute right-0 bottom-0 h-3 w-3"
              width={100}
              height={100}
            />
          </div>
          <div className="ml-3">
            <h3 className="font-medium">{details.type}</h3>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xl font-semibold text-[#222222]">
            {formatNumber(Number(details.amount))} {details.currency}
          </p>
        </div>
      </div>
      <div className="mt-4 flex w-full flex-row justify-between rounded-lg bg-[#F7F9FB] px-3 py-2">
        <p className="text-xs text-[#6D6D6D]">
          {transaction.type === TransactionType.SEND ||
          transaction.type === TransactionType.LISTING_FEE_PAYMENT
            ? `Receiver: ${details.recipient?.slice(0, 6)}...${details.recipient?.slice(-4)}`
            : `From: ${details.sender?.slice(0, 6)}...${details.sender?.slice(-4)}`}
        </p>
        <p className="flex items-center justify-end text-xs">
          <Clock className="mr-1 h-3 w-3" />
          {formatTimestamp(transaction.createdAt)}
        </p>
      </div>
      <div
        className={`mt-4 flex w-full flex-row items-center justify-between rounded-lg py-2 ${showActionButtons ? "items-start gap-2 max-md:flex-col max-md:gap-4" : ""}`}
      >
        <div className="flex h-[32px] w-full flex-row items-center justify-between gap-2">
          <StatusBadgeTransaction status={getStatus()} />
          {transaction.transactionHash && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              onClick={handleExploreBlockchain}
              title="View on Blockchain Explorer"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex flex-row items-center gap-2">
          {showActionButtons && (
            <>
              <Button
                variant="outline"
                className="max-h-[32px] rounded-xl border-[#990000] !px-4 !py-[9px] text-xs text-[#990000] hover:bg-[#990000]/10"
                onClick={handleReject}
                disabled={loadingReject || loadingApprove}
              >
                {loadingReject ? (
                  <span className="mr-1 inline-block h-4 w-4 animate-spin rounded-full border-2 border-b-2 border-red-500 align-middle"></span>
                ) : (
                  <IoIosClose className="color-red-500 mr-1 h-6 w-6" />
                )}
                Reject
              </Button>
              <Button
                className="max-h-[32px] rounded-xl border-[#00272C] bg-[#00272C] !px-4 !py-[9px] text-xs text-white hover:bg-[#00272C]/80"
                onClick={handleApprove}
                disabled={loadingApprove || loadingReject}
              >
                {loadingApprove ? (
                  <span className="mr-1 inline-block h-4 w-4 animate-spin rounded-full border-2 border-b-2 border-white align-middle"></span>
                ) : (
                  <IoIosCheckmark className="mr-1 h-6 w-6" />
                )}
                Approve
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
