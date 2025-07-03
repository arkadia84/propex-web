"use client";

import Image from 'next/image';
import { Clock, ExternalLink } from 'lucide-react';
import { Button } from '@/app/_components/Button';
import { IoIosCheckmark, IoIosClose } from 'react-icons/io';
import { ISafeTransaction, ITransaction, TransactionType } from '@/app/_types/wallet';
import { StatusBadgeTransaction } from './StatusBadgeTransaction';
import { toast } from 'sonner';
import { postApproveTransaction, postRejectTransaction } from '@/app/_services/wallet';
import { useState } from 'react';

interface TransactionCardProps {
    transaction: ISafeTransaction;
    propertyId?: string;
    fetchAllTransactions?: () => void;
    index?: number;
}

interface RegularTransactionCardProps {
    transaction: ITransaction;
}

const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET;

// Component for regular wallet transactions
export function RegularTransactionCard({ transaction }: RegularTransactionCardProps) {
    const formatTimestamp = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const getTransactionType = () => {
        if (transaction.type === TransactionType.SEND) {
            return 'Send';
        } else if (transaction.type === TransactionType.RECEIVE) {
            return 'Receive';
        } else if (transaction.type === TransactionType.TOKEN_PURCHASE) {
            return 'Token Purchase';
        } else {
            return 'Unknown';
        }
    };

    const handleExploreBlockchain = () => {
        if (transaction.transactionHash) {
            const url = `https://jiffyscan.xyz/userOpHash/${transaction.transactionHash}`;
            window.open(url, '_blank');
        }
    };

    return (
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 p-4">
            <div className="flex items-center justify-between">
                <div className="flex flex-row items-center">
                    <div className="relative w-8 h-8 rounded-full flex items-center justify-center">
                        <Image src="/images/logo-token-usdc.png" alt="token-logo" className="h-8 w-8" width={100} height={100} />
                        <Image src="/images/logo-base.png" alt="overlay-token-logo" className="absolute bottom-0 right-0 h-3 w-3" width={100} height={100} />
                    </div>
                    <div className="ml-3">
                        <h3 className="font-medium">{getTransactionType()}</h3>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-xl font-semibold text-[#222222]">
                        {transaction.amount} USDC
                    </p>
                </div>
            </div>
            <div className="flex flex-row w-full justify-between bg-[#F7F9FB] py-2 px-3 rounded-lg mt-4">
                <p className="text-xs text-[#6D6D6D]">
                    {transaction.type === 1 
                        ? `Receiver: ${transaction.to?.slice(0, 6)}...${transaction.to?.slice(-4)}`
                        : `From: ${transaction.from?.slice(0, 6)}...${transaction.from?.slice(-4)}`
                    }
                </p>
                <p className="text-xs flex items-center justify-end">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTimestamp(transaction.createdAt)}
                </p>
            </div>
            <div className="flex flex-row w-full justify-between py-2 rounded-lg mt-4 items-center">
                <div className="px-3 py-1 text-xs font-semibold rounded-full bg-[#CCFFD0] text-[#006609]">
                    COMPLETED
                </div>
                {transaction.transactionHash && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-6 w-6 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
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
export default function TransactionCard({ transaction, propertyId, fetchAllTransactions }: TransactionCardProps) {
    const isExecuted = transaction.isExecuted;
    const isPending = !isExecuted;
    
    const [loadingApprove, setLoadingApprove] = useState(false);
    const [loadingReject, setLoadingReject] = useState(false);
    
    // Extract amount and currency from dataDecoded
    const getTransactionDetails = () => {
        if (transaction.dataDecoded?.method === 'transfer' && transaction.dataDecoded.parameters) {
            const valueParam = transaction.dataDecoded.parameters.find(p => p.name === 'value');
            const toParam = transaction.dataDecoded.parameters.find(p => p.name === 'to');
            
            if (valueParam && toParam) {
                // Convert wei to a more readable format (assuming USDC has 6 decimals)
                const amount = parseFloat(valueParam.value) / 1000000; // USDC has 6 decimals
                return {
                    amount: amount.toFixed(2),
                    currency: 'USDC',
                    recipient: toParam.value,
                    type: 'send'
                };
            }
        }
        
        // Fallback for other transaction types
        return {
            amount: transaction.value || '0',
            currency: 'ETH',
            recipient: transaction.to,
            type: 'send'
        };
    };

    const details = getTransactionDetails();
    
    // Format timestamp
    const formatTimestamp = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    // Get status for StatusBadge
    const getStatus = () => {
        if (isExecuted && !transaction.isSuccessful) return 3; // Failed
        if (isExecuted && transaction.isSuccessful) return 4; // Success
        if (transaction.confirmations?.[0]?.owner === adminWallet) return 1; // Pending
        if (transaction.confirmations?.[0]?.owner !== adminWallet) return 2; // Pending waiting for admin
        return 1; // Pending
    };

    const handleExploreBlockchain = () => {
        // Use transactionHash if available, otherwise use safeTxHash
        const hash = transaction.transactionHash || transaction.safeTxHash;
        if (hash) {
            const url = `https://jiffyscan.xyz/userOpHash/${hash}`;
            window.open(url, '_blank');
        }
    };

    const handleApprove = async () => {
        try {
            setLoadingApprove(true);
            console.log(propertyId, transaction.safeTxHash);
            await postApproveTransaction({
                id: String(propertyId),
                hash: transaction.safeTxHash
            });
            toast.success('Transaction approved');
            setTimeout(() => {
                if (fetchAllTransactions) {
                    fetchAllTransactions();
                }
                setLoadingApprove(false);
            }, 2000);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            setLoadingApprove(false);
            console.error('Error submitting property:', error);
            if (error?.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Failed to approve transaction');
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
                id: String(propertyId),
            });
            toast.success('Transaction rejected');
            setTimeout(() => {
                if (fetchAllTransactions) {
                    fetchAllTransactions();
                }
                setLoadingReject(false);
            }, 2000);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            setLoadingReject(false);
            console.error('Error submitting property:', error);
            if (error?.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Failed to reject transaction');
            }
        } finally {
            setTimeout(() => {
                setLoadingReject(false);
            }, 2000);
        }
    };

    return (
        <div
            className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 p-4"
        >
            <div className="flex items-center justify-between">
                <div className="flex flex-row items-center">
                    <div className="relative w-8 h-8 rounded-full flex items-center justify-center">
                        <Image src="/images/logo-token-usdc.png" alt="token-logo" className="h-8 w-8" width={100} height={100} />
                        <Image src="/images/logo-base.png" alt="overlay-token-logo" className="absolute bottom-0 right-0 h-3 w-3" width={100} height={100} />
                    </div>
                    <div className="ml-3">
                        <h3 className="font-medium">{details.type === 'send' ? 'Send' : 'Receive'}</h3>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-xl font-semibold text-[#222222]">
                        {details.amount} {details.currency}
                    </p>
                </div>
            </div>
            <div className="flex flex-row w-full justify-between bg-[#F7F9FB] py-2 px-3 rounded-lg mt-4">
                <p className="text-xs text-[#6D6D6D]">
                    {details.type === 'send'
                        ? `Receiver: ${details.recipient?.slice(0, 6)}...${details.recipient?.slice(-4)}`
                        : `From: ${transaction.proposer?.slice(0, 6)}...${transaction.proposer?.slice(-4)}`
                    }
                </p>
                <p className="text-xs flex items-center justify-end">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTimestamp(transaction.submissionDate)}
                </p>
            </div>
            <div className="flex flex-row w-full justify-between py-2 rounded-lg mt-4 items-center">
                <StatusBadgeTransaction status={getStatus()} />
                <div className="flex flex-row gap-2 items-center">
                    {(transaction.transactionHash || transaction.safeTxHash) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="p-1 h-6 w-6 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                            onClick={handleExploreBlockchain}
                            title="View on Blockchain Explorer"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </Button>
                    )}
                    {isPending && adminWallet === transaction.confirmations?.[0]?.owner && (
                        <>
                        <Button
                            variant="outline"
                            className="text-xs border-red-500 text-red-500 hover:bg-red-500/10 rounded-xl max-h-[25px] !px-2"
                            onClick={handleReject}
                            disabled={loadingReject || loadingApprove}
                        >
                            {loadingReject ? (
                                <span className="animate-spin mr-1 w-4 h-4 border-2 border-b-2 border-red-500 rounded-full inline-block align-middle"></span>
                            ) : (
                                <IoIosClose className="w-6 h-6 mr-1 color-red-500" />
                            )}
                            Reject
                        </Button>
                        <Button
                            className="text-xs text-white max-h-[25px] rounded-xl !px-2"
                            onClick={handleApprove}
                            disabled={loadingApprove || loadingReject}
                        >
                            {loadingApprove ? (
                                <span className="animate-spin mr-1 w-4 h-4 border-2 border-b-2 border-white rounded-full inline-block align-middle"></span>
                            ) : (
                                <IoIosCheckmark className="w-6 h-6 mr-1" />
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