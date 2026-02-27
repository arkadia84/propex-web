"use client";

import ProfileCard from "@/app/_components/wallet/ProfileCard";
import PropertyCard from "@/app/_components/wallet/PropertyCard";
import DepositOptionsDialog from "@/app/_components/wallet/DepositOptionsDialog";
import ReceiveTokenDialog from "@/app/_components/wallet/ReceiveTokenDialog";
import SendTokenDialog from "@/app/_components/wallet/SendTokenDialog";
import TabNavigation from "@/app/_components/wallet/TabNavigation";
import TokenCard from "@/app/_components/wallet/TokenCard";
import { RegularTransactionCard } from "@/app/_components/wallet/TransactionCard";
import { getPropertyType, toTitleCaseLocation } from "@/app/_helpers";
import { getTransaction, getWallet, getListNFT, getWalletRefresh } from "@/app/_services/wallet";
import { ITransaction, IWallet, IResponseGetListNFT } from "@/app/_types/wallet";
import React, { useEffect, useState, useMemo } from "react";
import { useUser } from "@/app/_providers/UserProvider";

const Wallet = () => {
  const [activeTab, setActiveTab] = useState<"token" | "nft" | "transactions">("token");

  // Separate loading states for each section
  const [isWalletLoading, setIsWalletLoading] = useState(true);
  const [isNftLoading, setIsNftLoading] = useState(true);
  const [isTransactionLoading, setIsTransactionLoading] = useState(true);

  // Use optimized user hook to avoid multiple API calls
  const { user: userInfo } = useUser();

  const [wallets, setWallets] = useState<IWallet[] | undefined>();
  const [transactions, setTransactions] = useState<ITransaction[] | undefined>();
  const [nfts, setNfts] = useState<IResponseGetListNFT[] | undefined>();

  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showDepositOptionsDialog, setShowDepositOptionsDialog] = useState(false);
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);

  // Memoize balance calculation to avoid re-computing
  const balance = useMemo(() => {
    const usdcWallet = wallets?.find((wallet) => wallet.symbol === "USDC");
    return Number(usdcWallet?.balance || 0);
  }, [wallets]);

  // Combine all API calls into a single effect with parallel execution
  useEffect(() => {
    const fetchAllData = async () => {
      // Set all loading states to true
      setIsWalletLoading(true);
      setIsNftLoading(true);
      setIsTransactionLoading(true);

      try {
        // Step 1: Refresh wallet data on backend (must complete first)
        await getWalletRefresh();

        // Step 2: Fetch all data in parallel with individual error handling
        const [walletsResult, transactionsResult, nftsResult] = await Promise.allSettled([
          getWallet(),
          getTransaction(),
          getListNFT(),
        ]);

        // Handle wallet response
        if (walletsResult.status === "fulfilled" && walletsResult.value.data) {
          setWallets(walletsResult.value.data);
        } else if (walletsResult.status === "rejected") {
        }
        setIsWalletLoading(false);

        // Handle transactions response
        if (transactionsResult.status === "fulfilled" && transactionsResult.value.data) {
          setTransactions(transactionsResult.value.data.data);
        } else if (transactionsResult.status === "rejected") {
        }
        setIsTransactionLoading(false);

        // Handle NFTs response
        if (nftsResult.status === "fulfilled" && nftsResult.value.data?.data) {
          setNfts(nftsResult.value.data.data);
        } else if (nftsResult.status === "rejected") {
        }
        setIsNftLoading(false);
      } catch (error) {
        // Ensure all loading states are reset even on error
        setIsWalletLoading(false);
        setIsNftLoading(false);
        setIsTransactionLoading(false);
      }
    };

    // Only fetch if we have user info (prevents unnecessary calls)
    if (userInfo) {
      fetchAllData();
    }
  }, [userInfo?.id]); // Only re-fetch if user changes

  return (
    <div className="min-h-screen bg-border-300">
      <div className="mx-auto max-w-[1120px] p-6 max-md:px-4">
        {/* Property List */}
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="mt-4 w-full max-w-lg">
              {userInfo && (
                <ProfileCard
                  user={userInfo}
                  amount={balance}
                  onSendClick={() => setShowSendDialog(true)}
                  onReceiveClick={() => setShowDepositOptionsDialog(true)}
                  image="/images/bg-profile-card.png"
                />
              )}
              <div className="mt-8">
                <TabNavigation
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  tabs={[
                    { key: "token", label: "Token" },
                    { key: "nft", label: "NFT" },
                    { key: "transactions", label: "Transactions" },
                  ]}
                />
                <div className="mt-6">
                  {activeTab === "token" && (
                    <div className="space-y-4">
                      {isWalletLoading ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary"></div>
                        </div>
                      ) : wallets && wallets.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {wallets.map((wallet, index) => (
                            <TokenCard key={wallet.id} token={wallet} index={index} />
                          ))}
                        </div>
                      ) : (
                        // Empty State
                        <div className="flex flex-col items-center justify-center py-8">
                          <h3 className="mb-1 text-sm text-gray-500">
                            You don{"'"}t have any tokens.
                          </h3>
                        </div>
                      )}
                    </div>
                  )}
                  {activeTab === "nft" && (
                    <div className="space-y-4">
                      <div className="space-y-4">
                        {isNftLoading ? (
                          <div className="flex items-center justify-center py-16">
                            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary"></div>
                          </div>
                        ) : nfts && nfts.length > 0 ? (
                          <div className="flex flex-col gap-4">
                            {nfts.map((nft, index) => {
                              const property = nft.property;
                              return (
                                <PropertyCard
                                  key={nft.id}
                                  property={{
                                    id: property.id,
                                    name: property.name,
                                    image:
                                      property.medias && property.medias.length > 0
                                        ? property.medias[0].url
                                        : "/images/placeholder.png",
                                    code: nft.nftType === 1 ? "ERC-721" : "ERC-1155",
                                    leasehold:
                                      property.leaseType === 1
                                        ? "Freehold"
                                        : `Leasehold ${property.leaseDuration ? `(${property.leaseDuration} Years)` : ""}`,
                                    location: `${getPropertyType(property.type)} in ${toTitleCaseLocation(property.city?.name || "")}, ${toTitleCaseLocation(property.country?.name || "")}`,
                                    value: property.tokenPrice,
                                    tokensOwned: nft.amount,
                                  }}
                                  index={index}
                                />
                              );
                            })}
                          </div>
                        ) : (
                          // Empty State
                          <div className="flex flex-col items-center justify-center py-8">
                            <h3 className="mb-1 text-sm text-gray-500">
                              You don{"'"}t have any NFTs.
                            </h3>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {activeTab === "transactions" && (
                    <div className="space-y-4">
                      {isTransactionLoading ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary"></div>
                        </div>
                      ) : transactions && transactions.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {transactions.map((transaction) => (
                            <RegularTransactionCard
                              key={transaction.id}
                              transaction={transaction}
                            />
                          ))}
                        </div>
                      ) : (
                        // Empty State
                        <div className="flex flex-col items-center justify-center py-8">
                          <h3 className="mb-1 text-sm text-gray-500">
                            You don{"'"}t have any transactions.
                          </h3>
                        </div>
                      )}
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
      />
      <DepositOptionsDialog
        open={showDepositOptionsDialog}
        onOpenChange={setShowDepositOptionsDialog}
        onSelectCryptoTransfer={() => setShowReceiveDialog(true)}
      />
      <ReceiveTokenDialog open={showReceiveDialog} onOpenChange={setShowReceiveDialog} />
    </div>
  );
};

export default Wallet;
