"use client";

import ProfileCard from '@/app/_components/wallet/ProfileCard';
import PropertyCard from '@/app/_components/wallet/PropertyCard';
import ReceiveTokenDialog from '@/app/_components/wallet/ReceiveTokenDialog';
import SendTokenDialog from '@/app/_components/wallet/SendTokenDialog';
import TabNavigation from '@/app/_components/wallet/TabNavigation';
import TokenCard from '@/app/_components/wallet/TokenCard';
import { RegularTransactionCard } from '@/app/_components/wallet/TransactionCard';
import { getPropertyType, toTitleCaseLocation } from '@/app/_helpers';
import { useUnifiedAuth } from '@/app/_providers/UnifiedAuthProvider';
import { getTransaction, getWallet, getListNFT, getWalletRefresh } from '@/app/_services/wallet';
import { ITransaction, IWallet, IResponseGetListNFT } from '@/app/_types/wallet';
import React, { useEffect, useState } from 'react';

const Wallet = () => {
  const [activeTab, setActiveTab] = useState<'token' | 'nft' | 'transactions'>('token');
  const [isLoading, setIsLoading] = useState(true);

  const { userInfo } = useUnifiedAuth();
  const [wallets, setWallets] = useState<IWallet[] | undefined>()
  const [transactions, setTransactions] = useState<ITransaction[] | undefined>()
  const [balance, setBalance] = useState<number | undefined>();
  const [nfts, setNfts] = useState<IResponseGetListNFT[] | undefined>();

  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        await getWalletRefresh();
        const response = await getWallet();
        if (response.data) {
          setWallets(response.data);

          const usdcWallet = response.data.find(wallet => wallet.symbol === "USDC");
          setBalance(Number(usdcWallet?.balance || 0));
        }
      } catch (error) {
        console.error("Error fetching wallet:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWallets();
  }, [])

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await getTransaction();
        if (response.data) {
          setTransactions(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, [])

  useEffect(() => {
    const fetchNFTs = async () => {
      try {
        const response = await getListNFT();
        if (response.data && response.data.data) {
          setNfts(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching NFTs:", error);
      }
    };
    fetchNFTs();
  }, []);

  return (
    <div className="bg-[#F8F8F7] min-h-screen">
      <div className="max-w-[1120px] mx-auto p-6 max-md:px-4">
        {/* Property List */}
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="w-full max-w-lg mt-4">
              {userInfo && (<ProfileCard user={userInfo} amount={balance} onSendClick={() => setShowSendDialog(true)} onReceiveClick={() => setShowReceiveDialog(true)} image="/images/bg-profile-card.png" />)}
              <div className="mt-8">
                <TabNavigation 
                  activeTab={activeTab} 
                  setActiveTab={setActiveTab}
                  tabs={[
                    { key: 'token', label: 'Token' },
                    { key: 'nft', label: 'NFT' },
                    { key: 'transactions', label: 'Transactions' },
                  ]}
                />
                <div className="mt-6">
                  {activeTab === 'token' && (
                    <div className="space-y-4">
                      {isLoading ? (
                        <div className="flex justify-center items-center py-16">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00272C]"></div>
                        </div>
                      ) : wallets && wallets.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {wallets.map((wallet, index) => (
                            <TokenCard
                              key={wallet.id}
                              token={wallet}
                              index={index}
                            />
                          ))}
                        </div>
                      ) : (
                        // Empty State
                        <div className="flex flex-col items-center justify-center py-8">
                          <h3 className="text-sm mb-1 text-gray-500">You don{"'"}t have any tokens.</h3>
                        </div>
                      )}
                    </div>
                  )}
                  {activeTab === 'nft' &&
                    <div className="space-y-4">
                      <div className="space-y-4">
                        {isLoading ? (
                          <div className="flex justify-center items-center py-16">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00272C]"></div>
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
                                    image: property.medias && property.medias.length > 0 ? property.medias[0].url : '/images/placeholder.png',
                                    code: nft.nftType === 1 ? 'ERC-721' : 'ERC-1155',
                                    leasehold: property.leaseType === 1 ? 'Freehold' : `Leasehold ${property.leaseDuration ? `(${property.leaseDuration} Years)` : ''}`,
                                    location: `${getPropertyType(property.type)} in ${toTitleCaseLocation(property.city?.name || '')}, ${toTitleCaseLocation(property.country?.name || '')}`,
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
                            <h3 className="text-sm mb-1 text-gray-500">You don{"'"}t have any NFTs.</h3>
                          </div>
                        )}
                      </div>
                    </div>}
                  {activeTab === 'transactions' && (
                    <div className="space-y-4">
                      {isLoading ? (
                        <div className="flex justify-center items-center py-16">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00272C]"></div>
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
                          <h3 className="text-sm mb-1 text-gray-500">You don{"'"}t have any transactions.</h3>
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
      <ReceiveTokenDialog
        open={showReceiveDialog}
        onOpenChange={setShowReceiveDialog}
      />
    </div>
  );
};

export default Wallet;
