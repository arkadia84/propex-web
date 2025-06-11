"use client";

import ProfileCard from "@/app/_components/wallet/ProfileCard";
import PropertyCard from "@/app/_components/wallet/PropertyCard";
import ReceiveTokenDialog from "@/app/_components/wallet/ReceiveTokenDialog";
import SendTokenDialog from "@/app/_components/wallet/SendTokenDialog";
import TabNavigation from "@/app/_components/wallet/TabNavigation";
import TokenCard from "@/app/_components/wallet/TokenCard";
import TransactionCard from "@/app/_components/wallet/TransactionCard";
import { propexAPI } from "@/app/_libs/axios";
import { getMultiSigWallet, getPropertyOwnerById, getListNFTMultiSig } from "@/app/_services/property";
import { DataPropertyOwner, IMultiSigWallet } from "@/app/_types/property";
import { IResponseGetListNFTMultiSig, ITransaction } from "@/app/_types/wallet";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const Wallet = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<"token" | "nft" | "transactions">("token");
  const [isLoading, setIsLoading] = useState(true);

  const [data, setData] = useState<DataPropertyOwner | null>(null);
  const [wallets, setWallets] = useState<IMultiSigWallet[] | undefined>();
  const [transactions, setTransactions] = useState<ITransaction[] | undefined>();
  const [nfts, setNfts] = useState<IResponseGetListNFTMultiSig[] | undefined>();

  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);

  const fetchData = async () => {
    try {
      const responseProperty = await getPropertyOwnerById(id);
      if (responseProperty.data) {
        setData(responseProperty.data);
      }
      const responseWallet = await getMultiSigWallet(id);
      if (responseWallet.data) {
        setWallets(responseWallet.data);
      }
      // Fetch NFT data from multisig endpoint
      const responseNFT = await getListNFTMultiSig(id);
      if (responseNFT.data) {
        setNfts(responseNFT.data);
      }
      // Fetch transactions as before
      const responseTransaction = await propexAPI.get(`/property/wallet/${id}/transactions`);
      setTransactions(responseTransaction.data);
    } catch (error) {
      console.error("Error fetching wallet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  return (
    <div className="bg-[#F8F8F7]">
      <div className="mx-auto max-w-[1120px] p-6">
        {/* Property List */}
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="mt-4 w-full max-w-lg">
              {data && (
                <ProfileCard
                  user={{ name: data.name, baseAddress: data.safeAddress || "" }}
                  amount={data.tokenPurchased}
                  isMultiSig={true}
                  onSendClick={() => setShowSendDialog(true)}
                  onReceiveClick={() => setShowReceiveDialog(true)}
                />
              )}
              <div className="mt-8">
                <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
                <div className="mt-6">
                  {activeTab === "token" && (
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
                        {isLoading ? (
                          <div className="flex items-center justify-center py-16">
                            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#00272C]"></div>
                          </div>
                        ) : nfts && nfts.length > 0 ? (
                          <div className="flex flex-col gap-4">
                            {nfts.map((nft, index) => {
                              return (
                                <PropertyCard
                                  key={nft.id}
                                  property={{
                                    id: nft.id,
                                    name: nft.name,
                                    image:
                                      nft.medias && nft.medias.length > 0
                                        ? nft.medias[0].url
                                        : "/images/placeholder.png",
                                    code: nft.nftType === 1 ? "ERC-721" : nft.nftType === 2 ? "ERC-1155" : "-",
                                    leasehold: nft.leaseDuration
                                      ? `${nft.leaseDuration} Years`
                                      : "-",
                                    location: `House in ${nft.city?.name || ""}, ${nft.country?.name || ""}`,
                                    value: nft.tokenPrice,
                                    tokensOwned: nft.nftAmount,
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
                      {isLoading ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#00272C]"></div>
                        </div>
                      ) : transactions && transactions.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          {transactions.map((transaction, index) => (
                            <TransactionCard
                              key={transaction.id}
                              transaction={transaction}
                              index={index}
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
