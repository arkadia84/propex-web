"use client";

import ProfileCard from "@/app/_components/wallet/ProfileCard";
import PropertyCard from "@/app/_components/wallet/PropertyCard";
import ReceiveTokenDialog from "@/app/_components/wallet/ReceiveTokenDialog";
import PendingSendTokenDialog from "@/app/_components/wallet/PendingSendTokenDialog";
import TabNavigation from "@/app/_components/wallet/TabNavigation";
import TokenCard from "@/app/_components/wallet/TokenCard";
import TransactionCard from "@/app/_components/wallet/TransactionCard";
import { Pagination } from "@/app/_components/ui/pagination";
import {
  getMultiSigWallet,
  getPropertyOwnerById,
  getListNFTMultiSig,
} from "@/app/_services/property";
import { getHistoryTransaction } from "@/app/_services/wallet";
import { DataPropertyOwner, IMultiSigWallet } from "@/app/_types/property";
import { IResponseGetListNFTMultiSig, ISafeTransaction } from "@/app/_types/wallet";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getPropertyType, toTitleCaseLocation } from "@/app/_helpers";

const TABS = {
  TOKEN: "token",
  NFT: "nft",
  TRANSACTIONS: "transactions",
};

const Wallet = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState(TABS.TOKEN);
  const [isLoading, setIsLoading] = useState(true);

  const [data, setData] = useState<DataPropertyOwner | null>(null);
  const [wallets, setWallets] = useState<IMultiSigWallet[] | undefined>();
  const [nfts, setNfts] = useState<IResponseGetListNFTMultiSig[] | undefined>();

  const [transactions, setTransactions] = useState<ISafeTransaction[]>([]);
  const [pagination, setPagination] = useState<{ page: number; limit: number; total: number }>({
    page: 1,
    limit: 3,
    total: 0,
  });
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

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
      if (nftRes.data) setNfts(nftRes.data.data);
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactions = async (page = 1) => {
    try {
      setIsLoadingTransactions(true);
      const res = await getHistoryTransaction(id, { limit: pagination.limit, page });
      if (res.data) {
        // res.data.data is already an array of ISafeTransaction
        const txs = Array.isArray(res.data.data)
          ? (res.data.data as unknown as ISafeTransaction[])
          : [];
        setTransactions(txs);
        setPagination({
          page: res.data.page || page,
          limit: res.data.limit || pagination.limit,
          total: res.data.total || txs.length,
        });
      }
    } catch (error) {
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchBaseData();
  }, [id]);

  useEffect(() => {
    if (activeTab === TABS.TRANSACTIONS) {
      fetchTransactions(1);
    }
  }, [activeTab, id]);

  const handlePageChange = (page: number) => {
    fetchTransactions(page);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F7]">
      <div className="mx-auto max-w-[1120px] p-6 max-md:px-4">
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
                  image={data.medias?.[0]?.url || "/images/bg-profile-card.png"}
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
                                name: nft.property.name,
                                image: nft.property.medias?.[0]?.url || "/images/placeholder.png",
                                code: nft.type === 1 ? "ERC-721" : "ERC-1155",
                                leasehold:
                                  nft.property.leaseType === 1
                                    ? "Freehold"
                                    : `Leasehold ${nft.property.leaseDuration ? `(${nft.property.leaseDuration} Years)` : ""}`,
                                location: `${getPropertyType(nft.property.type)} in ${toTitleCaseLocation(nft.property.city?.name || "")}, ${toTitleCaseLocation(nft.property.country?.name || "")}`,
                                value: nft.property.tokenPrice,
                                tokensOwned: nft.amount,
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
                      <div>
                        {isLoadingTransactions ? (
                          <div className="flex items-center justify-center py-8">
                            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[#00272C]"></div>
                          </div>
                        ) : transactions.length > 0 ? (
                          <div className="space-y-4">
                            {transactions.map((transaction, index) => (
                              <TransactionCard
                                key={transaction.id || index}
                                transaction={transaction}
                                propertyId={id}
                                fetchAllTransactions={fetchTransactions}
                              />
                            ))}
                            <Pagination
                              currentPage={pagination.page}
                              totalPages={Math.ceil(pagination.total / pagination.limit)}
                              onPageChange={handlePageChange}
                            />
                          </div>
                        ) : (
                          <div className="py-8 text-center text-gray-500">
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
      <PendingSendTokenDialog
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
