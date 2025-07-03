"use client";

import ProfileCard from "@/app/_components/wallet/ProfileCard";
import PropertyCard from "@/app/_components/wallet/PropertyCard";
import ReceiveTokenDialog from "@/app/_components/wallet/ReceiveTokenDialog";
import SendTokenDialog from "@/app/_components/wallet/SendTokenDialog";
import TabNavigation from "@/app/_components/wallet/TabNavigation";
import TokenCard from "@/app/_components/wallet/TokenCard";
import TransactionCard from "@/app/_components/wallet/TransactionCard";
import { getMultiSigWallet, getPropertyOwnerById, getListNFTMultiSig } from "@/app/_services/property";
import { getPendingTransaction, getHistoryTransaction } from "@/app/_services/wallet";
import { DataPropertyOwner, IMultiSigWallet } from "@/app/_types/property";
import { IResponseGetListNFTMultiSig, ISafeTransaction } from "@/app/_types/wallet";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/app/_components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPropertyType, toTitleCaseLocation } from "@/app/_helpers";

const TABS = {
  TOKEN: "token",
  NFT: "nft",
  TRANSACTIONS: "transactions",
};

interface PaginationState {
  limit: number;
  page: number;
  hasMore: boolean;
}

const Wallet = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState(TABS.TOKEN);
  const [isLoading, setIsLoading] = useState(true);

  const [data, setData] = useState<DataPropertyOwner | null>(null);
  const [wallets, setWallets] = useState<IMultiSigWallet[] | undefined>();
  const [nfts, setNfts] = useState<IResponseGetListNFTMultiSig[] | undefined>();

  const [pendingTransactions, setPendingTransactions] = useState<ISafeTransaction[]>([]);
  const [historyTransactions, setHistoryTransactions] = useState<ISafeTransaction[]>([]);

  const [pendingPagination, setPendingPagination] = useState<PaginationState>({ 
    limit: 3, 
    page: 1, 
    hasMore: true 
  });
  const [historyPagination, setHistoryPagination] = useState<PaginationState>({ 
    limit: 3, 
    page: 1, 
    hasMore: true 
  });

  const [isPendingLoading, setIsPendingLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);

  const fetchBaseData = async () => {
    try {
      setIsLoading(true);
      const propertyRes = await getPropertyOwnerById(id);
      if (propertyRes.data) setData(propertyRes.data);

      const walletRes = await getMultiSigWallet(id);
      if (walletRes.data) setWallets(walletRes.data);

      const nftRes = await getListNFTMultiSig(id);
      if (nftRes.data) setNfts(nftRes.data);
    } catch (error) {
      console.error("Error fetching base wallet data:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const fetchPendingTransactions = async (page = 1) => {
    try {
        setIsPendingLoading(true);
        
        const pendingRes = await getPendingTransaction(id, { 
          limit: pendingPagination.limit, 
          page: page 
        });
        
        if (pendingRes.data) {
            const transactions = (pendingRes.data as unknown as ISafeTransaction[]) || [];
            setPendingTransactions(transactions);
            
            // Determine if there are more pages based on array length
            const hasMore = transactions.length === pendingPagination.limit;
            setPendingPagination(prev => ({
                ...prev,
                page: page,
                hasMore
            }));
        }
    } catch (error) {
        console.error("Error fetching pending transactions:", error);
    } finally {
        setIsPendingLoading(false);
    }
  }

  const fetchHistoryTransactions = async (page = 1) => {
    try {
        setIsHistoryLoading(true);
        
        const historyRes = await getHistoryTransaction(id, { 
          limit: historyPagination.limit, 
          page: page 
        });
        
        if (historyRes.data) {
            const transactions = (historyRes.data as unknown as ISafeTransaction[]) || [];
            setHistoryTransactions(transactions);
            
            // Determine if there are more pages based on array length
            const hasMore = transactions.length === historyPagination.limit;
            setHistoryPagination(prev => ({
                ...prev,
                page: page,
                hasMore
            }));
        }
    } catch (error) {
        console.error("Error fetching history transactions:", error);
    } finally {
        setIsHistoryLoading(false);
    }
  }
  
  const fetchAllTransactions = async () => {
    await Promise.all([
      fetchPendingTransactions(1),
      fetchHistoryTransactions(1)
    ]);
  }
  
  const refreshAllTransactions = async () => {
    await Promise.all([
      fetchPendingTransactions(pendingPagination.page),
      fetchHistoryTransactions(historyPagination.page)
    ]);
  };
  
  useEffect(() => {
    fetchBaseData();
  }, [id]);

  useEffect(() => {
    if (activeTab === TABS.TRANSACTIONS) {
      fetchAllTransactions();
    }
  }, [activeTab, id]);

  const handlePendingPageChange = (page: number) => {
    fetchPendingTransactions(page);
  };
  
  const handleHistoryPageChange = (page: number) => {
    fetchHistoryTransactions(page);
  };


  return (
    <div className="bg-[#F8F8F7]">
      <div className="mx-auto max-w-[1120px] p-6">
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="mt-4 w-full max-w-lg">
              {data && (
                <ProfileCard
                  user={{ name: data.name, baseAddress: data.safeAddress || "" }}
                  amount={data.tokenAvailable}
                  isMultiSig={true}
                  onSendClick={() => setShowSendDialog(true)}
                  onReceiveClick={() => setShowReceiveDialog(true)}
                />
              )}
              <div className="mt-8">
                <TabNavigation
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  tabs={[
                    { key: TABS.TOKEN, label: "Token" },
                    { key: TABS.NFT, label: "NFT" },
                    { key: TABS.TRANSACTIONS, label: "Transactions" },
                  ]}
                />
                <div className="mt-6">
                  {activeTab === TABS.TOKEN && (
                     <div className="space-y-4">
                      {isLoading ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#00272C]"></div>
                        </div>
                      ) : wallets && wallets.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {wallets.map((wallet, index) => (
                            <TokenCard key={index} token={wallet} index={index} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-8">
                          <h3 className="mb-1 text-sm text-gray-500">
                            You don&apos;t have any tokens.
                          </h3>
                        </div>
                      )}
                    </div>
                  )}
                  {activeTab === TABS.NFT && (
                    <div className="space-y-4">
                      {isLoading ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#00272C]"></div>
                        </div>
                      ) : nfts && nfts.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {nfts.map((nft, index) => (
                            <PropertyCard
                              key={nft.id}
                              property={{
                                id: nft.id,
                                name: nft.name,
                                image: nft.medias?.[0]?.url || "/images/placeholder.png",
                                code: nft.nftType === 1 ? "ERC-721" : "ERC-1155",
                                leasehold: nft.leaseType === 1 ? "Freehold" : `Leasehold ${nft.leaseDuration ? `(${nft.leaseDuration} Years)` : ""}`,
                                location: `${getPropertyType(nft.type)} in ${toTitleCaseLocation(nft.city?.name || "")}, ${toTitleCaseLocation(nft.country?.name || "")}`,
                                value: nft.tokenPrice,
                                tokensOwned: nft.nftAmount,
                              }}
                              index={index}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-8">
                          <h3 className="mb-1 text-sm text-gray-500">
                            You don&apos;t have any NFTs.
                          </h3>
                        </div>
                      )}
                    </div>
                  )}
                  {activeTab === TABS.TRANSACTIONS && (
                    <div className="space-y-6">
                      {/* Pending Transactions */}
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Pending Transactions</h3>
                        {isPendingLoading ? (
                           <div className="flex items-center justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[#00272C]"></div></div>
                        ) : pendingTransactions.length > 0 ? (
                          <div className="space-y-4">
                            {pendingTransactions.map((transaction, index) => (
                              <TransactionCard
                                key={transaction.safeTxHash || index}
                                transaction={transaction}
                                propertyId={id}
                                fetchAllTransactions={refreshAllTransactions}
                              />
                            ))}
                            <div className="flex items-center justify-end space-x-2 mt-6">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePendingPageChange(pendingPagination.page - 1)}
                                disabled={pendingPagination.page === 1}
                                className="flex items-center gap-1"
                              >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                              </Button>
                              <span className="text-sm text-gray-600 px-3">
                                Page {pendingPagination.page}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePendingPageChange(pendingPagination.page + 1)}
                                disabled={!pendingPagination.hasMore}
                                className="flex items-center gap-1"
                              >
                                Next
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500">
                            <p>No pending transactions</p>
                          </div>
                        )}
                      </div>

                      {/* History Transactions */}
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
                        {isHistoryLoading ? (
                           <div className="flex items-center justify-center py-8"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[#00272C]"></div></div>
                        ) : historyTransactions.length > 0 ? (
                          <div className="space-y-4">
                            {historyTransactions.map((transaction, index) => (
                              <TransactionCard
                                key={transaction.safeTxHash || index}
                                transaction={transaction}
                                propertyId={id}
                                fetchAllTransactions={refreshAllTransactions}
                              />
                            ))}
                            <div className="flex items-center justify-end space-x-2 mt-6">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleHistoryPageChange(historyPagination.page - 1)}
                                disabled={historyPagination.page === 1}
                                className="flex items-center gap-1"
                              >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                              </Button>
                              <span className="text-sm text-gray-600 px-3">
                                Page {historyPagination.page}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleHistoryPageChange(historyPagination.page + 1)}
                                disabled={!historyPagination.hasMore}
                                className="flex items-center gap-1"
                              >
                                Next
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500">
                            <p>No transaction history</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
       <SendTokenDialog
        open={showSendDialog}
        onOpenChange={setShowSendDialog}
        token={wallets || []}
        isMultiSig={true}
      />
      <ReceiveTokenDialog
        address={data?.safeAddress || ""}
        isMultiSig={true}
        open={showReceiveDialog}
        onOpenChange={setShowReceiveDialog}
      />
    </div>
  );
};

export default Wallet;
