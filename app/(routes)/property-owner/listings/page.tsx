"use client"
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AiOutlinePieChart } from 'react-icons/ai';
import { LuPen } from 'react-icons/lu';
import { createFractionalizeExecute, createFractionalizeInquiry, getListPropertyOwner } from '@/app/_services/property';
import { DataPropertyOwner, FractionalizeType, IRequestCreateFractionalizeInquiry, PropertyStatus } from '@/app/_types/property';
import { useRouter } from 'next/navigation';
import WalletIcon from "@/app/_assets/svg/wallet-icon.svg";
import { MdPayment } from 'react-icons/md';
import ModalNotif from '@/app/_components/property-owner/payment/ModalNotif';
import ModalFractionalizeProperty from '@/app/_components/property-owner/payment/ModalFractionalizeProperty';
import { IModalNotif } from '@/app/_types/modalNotif';
// Data untuk tab
const tabs = [
  { id: 'active', label: 'Active Listings', count: 0 },
  { id: 'pending', label: 'Pending Listings', count: 0 },
  { id: 'rejected', label: 'Rejected Listings', count: 0 },
];

const MyListings = () => {
  const router = useRouter();

  const [listings, setListings] = useState<DataPropertyOwner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tabCounts, setTabCounts] = useState(tabs);
  const [isModalNotifOpen, setIsModalNotifOpen] = useState(false);
  const [isModalFractionalizeOpen, setIsModalFractionalizeOpen] = useState(false);
  const [modalNotifData, setModalNotifData] = useState<IModalNotif>({
    type: 'success',
    title: 'Your payment has been received',
    description: 'An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.',
  });
  const [property, setProperty] = useState<DataPropertyOwner>({} as DataPropertyOwner);
  
  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await getListPropertyOwner();
        if (response.data) {
          setListings(response.data.data);
          
          // Update tab counts based on status
          const activeCount = response.data.data.filter(item => item.status === PropertyStatus.PUBLISHED).length;
          const pendingCount = response.data.data.filter(item => item.status === PropertyStatus.PENDING).length;
          const rejectedCount = response.data.data.filter(item => item.status === PropertyStatus.REJECTED).length;
          
          setTabCounts([
            { ...tabs[0], count: activeCount },
            { ...tabs[1], count: pendingCount },
            { ...tabs[2], count: rejectedCount }
          ]);
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, []);

  const getStatusBadge = (status: number) => {
    switch (status) {
      case PropertyStatus.PENDING:
        return (
          <div className="text-xs rounded-full font-semibold bg-yellow-100 text-yellow-800 px-3 py-1 rounded inline-block">
            PENDING
          </div>
        );
      case PropertyStatus.APPROVED:
        return (
          <div className="text-xs rounded-full font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded inline-block">
            APPROVED
          </div>
        );
      case PropertyStatus.REJECTED:
        return (
          <div className="text-xs rounded-full font-semibold bg-red-100 text-red-800 px-3 py-1 rounded inline-block">
            REJECTED
          </div>
        );
      case PropertyStatus.PAID:
        return (
          <div className="text-xs rounded-full font-semibold bg-green-100 text-green-800 px-3 py-1 rounded inline-block">
            PAID
          </div>
        );
      case PropertyStatus.PUBLISHED:
        return (
          <div className="text-xs rounded-full font-semibold bg-green-100 text-green-800 px-3 py-1 rounded inline-block">
            ACTIVE
          </div>
        );
      default:
        return null;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const handleOpenFractionalize = async (listing: DataPropertyOwner) => {
    setIsModalFractionalizeOpen(true);
    setProperty(listing);
  };

  const handleFractionalize = async (type: FractionalizeType) => {
    try {
      setIsModalFractionalizeOpen(false)
      const data: IRequestCreateFractionalizeInquiry = {
        id: property?.id as number,
        fraction: type === FractionalizeType.FRACTIONALIZE_10 ? FractionalizeType.FRACTIONALIZE_10 : type === FractionalizeType.FRACTIONALIZE_100 ? FractionalizeType.FRACTIONALIZE_100 : FractionalizeType.FRACTIONALIZE_1000,
      };
      const response = await createFractionalizeInquiry(data);

      await createFractionalizeExecute(data);
      
      setModalNotifData({
        type: 'success',
        title: 'Fractionalize Success',
        description: `Your property has been successfully fractionalized ${response.data.tokenAmount} ERC-1155 tokens`,
      });
      setIsModalNotifOpen(true);
    } catch (error) {
      let message = 'Fractionalize failed';
      if (typeof error === 'object' && error && 'response' in error && (error as { response?: { data?: { message?: string } } }).response?.data?.message) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data?.message as string;
      }
      setModalNotifData({
        type: 'error',
        title: 'Fractionalize Failed',
        description: message,
      });
      setIsModalNotifOpen(true);
    }
  };

  return (
    <div style={{ height: `calc(100vh - 72px)` }} className="bg-white p-6">
      <div className="max-w-[1120px] mx-auto">
        {/* Header with button */}
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold">My Listings</h1>
        </div>
        
        {/* Listings Info */}
        <div className="flex max-md:flex-col max-md:items-start items-end justify-between mb-5">
          <div className="flex gap-6 py-3 px-6 bg-[#F7F9FB] rounded-xl">
            {tabCounts.map((tab, idx) => (
              <div
                key={tab.id}
                className={`pb-2 flex flex-col items-center gap-1 ${idx === tabCounts.length - 1 ? '' : 'border-r border-[#D9DFDF] pr-6'}`}
              >
                <span className={`text-sm text-[#6D6D6D]`}>
                  {tab.label}
                </span>
                <span className="text-black font-semibold">
                  {tab.count} Listings
                </span>
              </div>
            ))}
          </div>
          {
            listings.length > 0 && (
              <button
                className="bg-[#00272C] text-white px-6 py-2 rounded-xl h-[48px] font-semibold cursor-pointer max-md:mt-2"
                onClick={() => router.push('/property-owner/listings/create')}
              >
                List your Properties
              </button>
            )
          }
        </div>

        {/* Listings Content */}
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00272C]"></div>
          </div>
        ) : listings.length > 0 ? (
          <div className="flex flex-col gap-4 pb-8">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="flex max-md:flex-col rounded-xl box-shadow-card-modal-buy-token p-2 gap-3 w-full h-full"
              >
                {/* Property Image */}
                <div className="max-md:w-[288px] w-[320px] h-[149px]">
                  <Image
                    src={listing.medias[0]?.url || "/images/placeholder-property.jpg"}
                    alt={listing.name}
                    width={320}
                    height={149}
                    className="rounded-xl object-cover w-[320px] h-[149px]"
                  />
                </div>

                {/* Property Details */}
                <div className="flex flex-col w-full">
                  <div className='mb-4'>
                    <div className='flex gap-3 items-center mb-3'>
                      {getStatusBadge(listing.status)}
                      <div className="text-xs font-semibold text-[#6D6D6D]">
                        {
                          listing.status === PropertyStatus.PUBLISHED ? (
                            listing.isNFTCreated ? `LISTED (ERC-1155)` : 'UNLISTED (ERC-721)'
                          ) : (
                            ''
                          )
                        }
                      </div>
                    </div>

                    <h2 className="font-semibold mb-1">{listing.name}</h2>
                    <p className="text-xs text-[#6D6D6D]">
                      {listing.address} | {listing.leaseType === 1 ? 'Freehold' : `Leasehold (${listing.leaseDuration} Years)`}
                    </p>
                  </div>

                  <div className="flex max-md:flex-col max-md:items-start justify-between items-end">
                    <div className={`flex gap-3 bg-[#F7F9FB] py-2 px-3 rounded-lg`}>
                      {/* Value */}
                      <div className='border-r border-[#D9DFDF] pr-3'>
                        <p className="text-xs text-[#6D6D6D]">Value</p>
                        <p className="font-semibold text-sm text-[#222222]">{formatCurrency(listing.value)}</p>
                      </div>

                      {/* Tokenization if active */}
                      {listing.status === PropertyStatus.PUBLISHED && (
                        <div className='border-r border-[#D9DFDF] pr-3'>
                          <p className="text-xs text-[#6D6D6D]">Tokenization</p>
                          <p className="font-semibold text-sm text-[#222222]">{listing.tokenTotal} Tokens</p>
                        </div>
                      )}

                      {/* Fundraising Duration */}
                      <div>
                        <p className="text-xs text-[#6D6D6D]">Fundraising Duration</p>
                        <p className="font-semibold text-sm text-[#222222]">{listing.financingDuration} Days</p>
                      </div>
                    </div>
                    <div className='max-md:mt-2'>
                      {/* Action Buttons */}
                      {(listing.status === PropertyStatus.PENDING) && (
                        <div className="flex space-x-2">
                          <button
                            className="border border-[#00272C] text-black px-4 py-[9.5px] rounded-[10px] flex items-center gap-2 text-sm font-semibold cursor-pointer"
                            onClick={() => router.push(`/property-owner/listings/edit/${listing.id}`)}
                          >
                            <LuPen size={16} /> Edit
                          </button>
                        </div>
                      )}
                      {(listing.status === PropertyStatus.APPROVED) && (
                          <button
                            className="border border-[#00272C] text-black px-4 py-[9.5px] rounded-[10px] flex items-center gap-2 text-sm font-semibold cursor-pointer"
                            onClick={() => router.push(`/property-owner/payment/${listing.id}`)}
                          >
                            <MdPayment size={16} /> Payment
                          </button>
                        )
                      }
                      {(listing.status === PropertyStatus.PAID) && (
                          <button
                            className="border border-[#00272C] text-black px-4 py-[9.5px] rounded-[10px] flex items-center gap-2 text-sm font-semibold cursor-pointer"
                            onClick={() => handleOpenFractionalize(listing)}
                          >
                            <AiOutlinePieChart size={16} /> Fractionalize
                          </button>
                        )
                      }
                      {(listing.status === PropertyStatus.PUBLISHED) && (
                        <button
                          className="border border-[#00272C] text-black px-4 py-[9.5px] rounded-[10px] flex items-center gap-2 text-sm font-semibold cursor-pointer"
                          onClick={() => router.push(`/wallet`)}
                        >
                          <Image src={WalletIcon} alt="wallet-icon" className="w-4 h-4" /> View Wallet
                        </button>
                      )}
                      {(listing.status === PropertyStatus.REJECTED) && (
                        <button
                          className="border border-[#00272C] text-black px-4 py-[9.5px] rounded-[10px] flex items-center gap-2 text-sm font-semibold cursor-pointer"
                          onClick={() => router.push(`/property-owner/listings/edit/${listing.id}`)}
                        >
                          <LuPen /> Revise
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Empty State
          <div className="flex flex-col items-center justify-center py-4 bg-gray-50 rounded-lg min-h-[45vh]">
            <div className="mb-6">
              <Image
                src="/images/icon-empty.png" 
                alt="No listings" 
                width={189} 
                height={221}
                className='w-[189px] h-[221px] pointer-events-none'
              />
            </div>
            <h3 className="text-lg font-medium mb-1">You don{"'"}t have any listing</h3>
            <p className="text-sm text-gray-500 mb-6">List your property now</p>
            <button
              className="bg-[#00272C] text-white px-6 py-2 rounded-xl h-[48px] font-semibold cursor-pointer"
              onClick={() => router.push('/property-owner/listings/create')}
            >
              List your Properties
            </button>
          </div>
        )}
      </div>
      <ModalNotif
        isOpen={isModalNotifOpen}
        onClose={() => setIsModalNotifOpen(false)}
        data={modalNotifData}
        onFractionalize={() => setIsModalNotifOpen(false)}
        isFractionalize={true}
      />
      <ModalFractionalizeProperty
        isOpen={isModalFractionalizeOpen}
        onClose={() => setIsModalFractionalizeOpen(false)}
        onFractionalize={handleFractionalize}
        price={property.value}
        address={"0x123...1sa1"}
        propertyName={property.name}
      />
    </div>
  );
};

export default MyListings;
