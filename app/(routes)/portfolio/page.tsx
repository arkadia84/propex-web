"use client"
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FiUsers } from 'react-icons/fi';
import IconArrowUp from '@/app/_assets/svg/IconArrowUp';
import { useRouter } from 'next/navigation';
import { getListPortfolio, getPortfolioStats } from '@/app/_services/portfolio';
import { PortfolioItem, IResponsePortfolioStats } from '@/app/_types/portfolio';

const MyPortfolio = () => {
  const router = useRouter();
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [portfolioStats, setPortfolioStats] = useState<IResponsePortfolioStats | null>(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const [res, stats] = await Promise.all([
          getListPortfolio(),
          getPortfolioStats(),
        ]);
        setPortfolio(res.data.data);
        setPortfolioStats(stats.data);
      } catch {
        setPortfolio([]);
        setPortfolioStats(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  const tabCounts = [
    {
      id: 1,
      label: "Properties",
      count: portfolioStats?.propCount ?? 0,
    },
    {
      id: 2,
      label: "Total Value",
      count: portfolioStats?.totalValue ?? 0,
    },
  ];

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1120px] mx-auto p-6">
        {/* Header */}
        <h1 className="text-2xl font-openSans font-semibold mb-6">My Portfolio</h1>

        <div className='mb-6'>
          <div className="flex gap-6 py-3 px-6 bg-[#F7F9FB] rounded-xl max-w-[263px]">
            {tabCounts.map((tab, i) => (
              <div
                key={tab.id}
                className={`pb-2 flex flex-col items-center gap-1 ${i === tabCounts.length - 1 ? '' : 'border-r border-[#D9DFDF] pr-6'}`}
              >
                <span className={`text-sm text-[#6D6D6D]`}>
                  {tab.label}
                </span>
                <span className="text-black font-semibold">
                  {tab.label === 'Total Value' ? `$${tab.count.toLocaleString()}` : `${tab.count} Properties`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Property List */}
        <div className="space-y-4">
          {
            portfolio.length > 0 ?
              portfolio.map((item) => {
                const property = item.property;
                const mainImage = property.medias[0]?.url || '/images/placeholder.png';
                const avatars = property.ownerships.map((o) => o.user.profilePicture || '/images/buyer1.png');
                return (
                  <div
                    key={item.id}
                    className="flex max-md:flex-col items-center bg-white rounded-xl shadow-sm border border-[#D9DFDF] p-4"
                  >
                    {/* Gambar Properti */}
                    <div className="max-md:w-[288px] w-[320px] h-[167px] relative flex-shrink-0">
                      <Image
                        src={mainImage}
                        alt={property.name}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-lg"
                      />
                    </div>
    
                    {/* Informasi Properti */}
                    <div className="max-md:mt-2 flex-1 px-4">
                      <h2 className="text-[#222222] font-openSans font-semibold">{property.name}</h2>
                      <p className="text-sm text-[#6D6D6D]">
                        {/* You can add more info here if needed */}
                        {property.city.name}, {property.country.name} | {property.leaseType === 1 ? 'Freehold' : 'Leasehold'}
                      </p>
    
                      {/* Nilai Properti */}
                      <div className="flex items-center gap-4 mt-4">
                        <div className='bg-[#F7F9FB] py-2 px-3 flex gap-3 rounded-lg items-center'>
                          <div>
                            <p className="text-xs text-[#6D6D6D]">Value</p>
                            <p className="max-md:text-xs text-sm font-openSans font-semibold">${property.tokenPrice.toLocaleString()}</p>
                          </div>
                          <div className='h-[39px] w-[1px] bg-[#D9DFDF]'></div>
                          <div>
                            <p className="text-xs text-[#6D6D6D] whitespace-nowrap">You Own</p>
                            <p className='text-[#6D6D6D] text-xs'>
                              <span className="font-openSans font-semibold text-[#222222]">{item.amount} Tokens</span>
                            </p>
                          </div>
                        </div>
                        <div className='flex rounded-full py-[5.5px] pl-2 pr-4 border border-[#D9DFDF] gap-2 items-center'>
                          <div className='w-7 h-7 bg-[#00272C] rounded-full p-2'>
                            <div className='w-3 h-3'>
                              <IconArrowUp />
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#6D6D6D]">ADR</p>
                            <p className="text-sm font-openSans font-semibold">-</p>
                          </div>
                        </div>
                      </div>
    
                      <div className='flex justify-between mt-4'>
                        {/* Avatars */}
                        <div className="flex items-center -space-x-[10px]">
                          {avatars.map((avatar: string, index: number) => (
                            <Image
                              key={index}
                              src={avatar}
                              alt={`Buyer ${index + 1}`}
                              width={30}
                              height={30}
                              className="w-[30px] h-[30px] rounded-full border border-white"
                            />
                          ))}
                          <div className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] !font-openSans font-semibold">
                            <FiUsers />
                            {property.totalInvestors}
                          </div>
                        </div>
    
                        {/* Tombol View DAO */}
                        <button
                          className="bg-[#00272C] text-white px-6 py-[9.5px] rounded-xl text-sm whitespace-nowrap font-openSans font-semibold cursor-pointer"
                          onClick={() => router.push(`/dao/${property.id}`)}
                        >
                          View DAO
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            :
            <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-lg min-h-[70vh]">
              <div className="mb-6">
                <Image
                  src="/images/icon-empty.png" 
                  alt="No listings" 
                  width={189}
                  height={221}
                  className='w-[189px] h-[221px] pointer-events-none'
                />
              </div>
              <h3 className="max-md:text-xl text-2xl font-semibold mb-1">You don{"'"}t have any properties</h3>
              <p className="text-base text-gray-500 mb-6">Start buying properties with PROPEX</p>
              <button
                className="bg-[#00272C] text-white px-6 py-2 rounded-xl h-[48px] font-semibold cursor-pointer"
                onClick={() => router.push('/home')}
              >
                Browse Properties
              </button>
            </div> 
          }
        </div>
      </div>
    </div>
  );
};

export default MyPortfolio;
