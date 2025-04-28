"use client";

import ProfileCard from '@/app/_components/wallet/ProfileCard';
import PropertyCard from '@/app/_components/wallet/PropertyCard';
import TabNavigation from '@/app/_components/wallet/TabNavigation';
import TokenCard from '@/app/_components/wallet/TokenCard';
import TransactionCard from '@/app/_components/wallet/TransactionCard';
import React, { useState } from 'react';

const properties = [
  {
    id: 1,
    name: 'Villa Ombak Biru',
    image: 'https://images.pexels.com/photos/2476632/pexels-photo-2476632.jpeg',
    code: 'ERC-1155',
    leasehold: '20 Years',
    location: 'House in Canggu, Indonesia',
    value: 132000,
    tokensOwned: 48
  },
  {
    id: 2,
    name: 'Villa Omah Agung',
    image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg',
    code: 'ERC-1155',
    leasehold: '20 Years',
    location: 'House in Canggu, Indonesia',
    value: 322000,
    tokensOwned: 12
  }
];

const transactions = [
  {
    id: 1,
    type: 'send',
    amount: 1124.21,
    currency: 'USDC',
    recipient: '0x5D23...1D70',
    timestamp: '23:12:12'
  },
  {
    id: 2,
    type: 'receive',
    amount: 1124.21,
    currency: 'USDC',
    sender: '0x5D23...1D70',
    timestamp: '23:12:12'
  }
];

const tokens = [
  {
    id: 1,
    symbol: 'USDC',
    amount: '11,123.15',
    value: '11,230.23',
    icon: '💰'
  },
  {
    id: 2,
    symbol: 'ETH',
    amount: '2.23',
    value: '11,230.23',
    icon: '⚡'
  },
  {
    id: 3,
    symbol: 'ETH',
    amount: '2.23',
    value: '11,230.23',
    icon: '⚡'
  }
];

const Wallet = () => {
  const [activeTab, setActiveTab] = useState<'token' | 'nft' | 'transactions'>('token');

  return (
    <div className="min-h-screen bg-[#F8F8F7]">
      <div className="max-w-[1120px] mx-auto p-6">
        {/* Property List */}
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="w-full max-w-lg mt-4">
              <ProfileCard />
              <div className="mt-8">
                <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
                <div className="mt-6">
                  {activeTab === 'token' && (
                    <div className="space-y-4">
                      {tokens.map((token, index) => (
                        <TokenCard
                          key={token.id}
                          token={token}
                          index={index}
                        />
                      ))}
                    </div>
                  )}
                  {activeTab === 'nft' &&
                    <div className="space-y-4">
                      {properties.map((property, index) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          index={index}
                        />
                      ))}
                    </div>}
                  {activeTab === 'transactions' && (
                    <div className="space-y-4">
                      {transactions.map((transaction, index) => (
                        <TransactionCard
                          key={transaction.id}
                          transaction={transaction}
                          index={index}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
