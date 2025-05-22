"use client";
import React, { useState, useEffect } from 'react';
import { Input } from '@/app/_components/Input';
import { IoBedOutline } from 'react-icons/io5';
import { LuBath } from 'react-icons/lu';
import IconArea from '@/app/_assets/svg/IconArea';
import Image from 'next/image';
import { Label } from '@/app/_components/Label';
import { FaCheck } from 'react-icons/fa';
import { MdErrorOutline } from 'react-icons/md';
import ModalProceedPayment from '@/app/_components/property-owner/payment/ModalProceedPayment';
import ModalNotif from '@/app/_components/property-owner/payment/ModalNotif';
import { IModalNotif } from '@/app/_types/modalNotif';
import ModalFractionalizeProperty from '@/app/_components/property-owner/payment/ModalFractionalizeProperty';
import { createPaymentInquiry, getPropertyOwnerById, createPayment, createFractionalizeInquiry, createFractionalizeExecute } from '@/app/_services/property';
import { DataPropertyOwner, FractionalizeType, IRequestCreateFractionalizeInquiry, IRequestCreatePaymentInquiry, LeaseType } from '@/app/_types/property';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';

function USDCIcon() {
  return (
    <Image
      src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694"
      alt="USDC"
      className="inline w-4 h-4 align-middle mr-1"
      width={16}
      height={16}
    />
  );
}

const getPropertyTypeString = (type: number): string => {
  switch (type) {
    case 1:
      return "Apartment";
    case 2:
      return "Hotel";
    case 3:
      return "Land";
    default:
      return "Unknown";
  }
};

export default function PaymentPage() {
  const { id } = useParams();
  const [property, setProperty] = useState<DataPropertyOwner>();
  const [isLoading, setIsLoading] = useState(true);
  const [promo, setPromo] = useState('');
  const [promoStatus, setPromoStatus] = useState<'idle' | 'valid' | 'invalid' | 'checking'>('idle');
  const [promoInfo, setPromoInfo] = useState<{ name: string; percent: number } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [listingFee] = useState(1500);
  const [promoValue, setPromoValue] = useState(0);
  const [total, setTotal] = useState(listingFee);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalNotifOpen, setIsModalNotifOpen] = useState(false);
  const [modalNotifData, setModalNotifData] = useState<IModalNotif>({
    type: 'success',
    title: 'Your payment has been received',
    description: 'An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.',
  });
  const [isModalFractionalizeOpen, setIsModalFractionalizeOpen] = useState(false);
  const [isFractionalize, setIsFractionalize] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await getPropertyOwnerById(id as string);
        setProperty(response.data);
      } catch (error) {
        console.error('Error fetching property:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const handlePromoBlur = async () => {
    if (promo.trim() === '') {
      setPromoStatus('idle');
      setPromoInfo(null);
      setPromoError('');
      setPromoValue(0);
      setTotal(listingFee);
      return;
    }
    setPromoStatus('checking');
    setPromoError('');
    setPromoInfo(null);
    setPromoValue(0);
    try {
      const data: IRequestCreatePaymentInquiry = {
        id: property?.id as number,
        promoCode: promo,
      };
      const response = await createPaymentInquiry(data);
      if (response && response.data) {
        setPromoStatus(response.data.discount > 0 ? 'valid' : 'invalid');
        setPromoValue(response.data.discount || 0);
        if (isNaN(response.data.discount)) {
          setTotal(listingFee);
        } else {
          setTotal(response.data.total);
        }
        if (response.data.discount > 0) {
          setPromoInfo({ name: response.data.promoCode, percent: Math.round((response.data.discount / response.data.subtotal) * 100) });
          setPromoError('');
        } else {
          setPromoInfo(null);
          setPromoError('Promo code is invalid or expired');
        }
      } else {
        setPromoStatus('invalid');
        setPromoInfo(null);
        setPromoError('Promo code is invalid or expired');
        setPromoValue(0);
        setTotal(listingFee);
      }
    } catch {
      setPromoStatus('invalid');
      setPromoInfo(null);
      setPromoError('Promo code is invalid or expired');
      setPromoValue(0);
      setTotal(listingFee);
    }
  };

  const handleProceedPayment = async () => {
    try {
      if (!property) {
        toast.error('Property not found');
        return;
      }
      const data: IRequestCreatePaymentInquiry = {
        id: property.id as number,
        promoCode: promo ? promo : null ,
      };
      const response = await createPaymentInquiry(data);
      if (isNaN(response.data.discount)) {
        setTotal(listingFee);
      } else {
        setTotal(response.data.total);
      }
      setIsModalOpen(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Payment failed');
      }
    };
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleConfirmPayment = async () => {
    setIsFractionalize(false);
    try {
      if (!property) {
        toast.error('Property not found');
        return;
      }
      const data: IRequestCreatePaymentInquiry = {
        id: property.id as number,
        promoCode: promo ? promo : null,
      };
      await createPayment(data);
      setIsModalOpen(false);
      setModalNotifData({
        type: 'success',
        title: 'Your payment has been received',
        description: 'An ERC-721 Token of your property has been successfully minted to your wallet. You need to fractionalized the token to ERC-1155 token to start listing your property in Propex.',
      });
      setIsModalNotifOpen(true);
    } catch (error: unknown) {
      setIsModalOpen(false);
      let message = 'Payment failed';
      if (typeof error === 'object' && error && 'response' in error && (error as { response?: { data?: { message?: string } } }).response?.data?.message) {
        message = (error as { response?: { data?: { message?: string } } }).response?.data?.message as string;
      }
      setModalNotifData({
        type: 'error',
        title: 'Payment Failed',
        description: message,
      });
      setIsModalNotifOpen(true);
    }
  };

  const handleFractionalize = async (type: FractionalizeType) => {
    setIsFractionalize(true);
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

  const handleOpenFractionalize = () => {
    setIsModalFractionalizeOpen(true);
    setIsModalNotifOpen(false);
  };

  if (isLoading) {
    return <div className="min-h-screen bg-white py-8 flex items-center justify-center">Loading...</div>;
  }

  if (!property) {
    return <div className="min-h-screen bg-white py-8 flex items-center justify-center">Property not found</div>;
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <h1 className="text-2xl font-bold text-center mb-8">Payment</h1>
      <div className="max-w-[516px] mx-auto">
        {/* Card */}
        <div className="rounded-xl payment-card-property p-2 mb-8">
          {/* Property Info */}
          <div className="flex w-full gap-3 items-center mb-4 payment-card-property-active p-2 rounded-xl">
            <Image
              src={property.medias?.[0]?.url || '/images/placeholder.png'}
              alt={property.name}
              className="min-w-[146px] h-[111px] object-cover rounded-lg"
              width={146}
              height={111}
            />
            <div className="w-full">
              <div className="font-bold text-sm">{property.name}</div>
              <div className="text-[10px] text-[#6D6D6D] mb-2">
                {getPropertyTypeString(property.type)} in {property.city?.name}, {property.country?.name} | {property.leaseType === LeaseType.FREEHOLD ? "Freehold" : "Leasehold"}
              </div>
              <div className="text-base font-bold mb-2">${property.value?.toLocaleString()}</div>
              <div className="w-full flex gap-2 text-xs text-[#222]">
                <div className="flex items-center justify-center gap-1 bg-[#F5F5F4] rounded-lg px-3 py-2">
                  <div className="w-4 h-4">
                     <IoBedOutline />
                  </div>
                  {property.bedroomCount}
                </div>
                <div className="flex items-center justify-center gap-1 bg-[#F5F5F4] rounded-lg px-3 py-2">
                  <div className="w-4 h-4">
                    <LuBath />
                  </div>
                  {property.bathroomCount}
                </div>
                <div className="flex items-center justify-center gap-1 bg-[#F5F5F4] rounded-lg px-3 py-2">
                  <div className="w-4 h-4">
                    <IconArea />
                  </div>
                  {property.landArea} m2
                </div>
              </div>
            </div>
          </div>
          {/* Promo Code */}
          <div className="col-span-2 relative">
            <div className={`border rounded-lg px-4 py-2 flex items-center gap-4 bg-white transition-all duration-200 ${promoStatus === 'valid' ? 'border-[#006609]' : promoStatus === 'invalid' ? 'border-red-500' : 'border-[#D9DFDF]'}`}>
              <div className="w-full flex-1">
                <Label className="text-[#6D6D6D] text-xs" htmlFor="promoCode">Promo Code</Label>
                <Input
                  id="promoCode"
                  name="promoCode"
                  placeholder="Input Promo Code"
                  value={promo}
                  onChange={e => { setPromo(e.target.value); setPromoStatus('idle'); setPromoError(''); setPromoInfo(null); setPromoValue(0); }}
                  onBlur={handlePromoBlur}
                  className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                />
              </div>
              {promoStatus === 'valid' && (
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#006609] absolute right-4 top-1/3 -translate-y-1/3">
                  <FaCheck className="text-white" size={10} />
                </span>
              )}
              {promoStatus === 'invalid' && (
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-500 absolute right-4 top-1/3 -translate-y-1/3">
                  <MdErrorOutline className="text-white text-lg" size={16} />
                </span>
              )}
            </div>
            {promoStatus === 'valid' && promoInfo && (
              <div className="text-[#6D6D6D] text-sm">{promoInfo.name} - {promoInfo.percent}% Discount</div>
            )}
            {promoStatus === 'invalid' && promoError && (
              <div className="text-red-500 text-sm">{promoError}</div>
            )}
          </div>
          {/* Fee Summary */}
          <div className="bg-[#F5F5F4] rounded-lg px-4 py-3 mb-4 mt-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[#222] text-xs">Listing Fee</span>
              <span className="font-semibold text-xs flex items-center"><USDCIcon /> {listingFee.toLocaleString()} USDC</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[#222] text-xs">Promo</span>
              <span className={`font-semibold text-xs flex items-center ${promoValue > 0 ? 'text-[#006609]' : ''}`}>{promoValue > 0 ? <><USDCIcon />-{promoValue.toLocaleString()} USDC</> : '-'}</span>
            </div>
            <div className="flex justify-between items-center border-t border-[#E5E5E5] pt-2 mt-2">
              <span className="text-[#222] font-semibold text-xs">Total</span>
              <span className="font-bold flex items-center text-xs"><USDCIcon /> {total.toLocaleString()} USDC</span>
            </div>
          </div>
          <button
            onClick={handleProceedPayment}
            className="w-full bg-[#00272C] text-white py-[10px] rounded-xl font-semibold text-base mt-2 hover:bg-[#00363d] transition cursor-pointer"
          >
            Proceed Payment
          </button>
        </div>
        {/* Terms & Conditions */}
        <div className="bg-[#F7F9FB] rounded-xl p-6">
          <div className="font-semibold">Payment Terms & Conditions</div>
          <hr className="border-t border-[#D9DFDF] my-4" />
          <ul className="text-xs text-[#222] list-disc pl-5 space-y-1">
            <li>All payments made in RWA cryptocurrency are final and non-refundable.</li>
            <li>Listing fees are based on the crypto-to-fiat rate at the time of payment.</li>
            <li>You are responsible for:
              <ul className="list-disc pl-5">
                <li>Entering the correct wallet address</li>
                <li>Sending the exact amount</li>
                <li>Covering network (gas) fees</li>
              </ul>
            </li>
            <li>We are not liable for failed, delayed, or misdirected transactions.</li>
            <li>Your property listing will go live after payment confirmation on the blockchain.</li>
            <li>By paying with RWA crypto, you accept the risks of blockchain technology.</li>
            <li>For payment issues, please contact support immediately.</li>
          </ul>
        </div>
      </div>
      <ModalProceedPayment
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        amount={total}
        onProceed={handleConfirmPayment}
      />
      <ModalNotif
        isOpen={isModalNotifOpen}
        onClose={() => setIsModalNotifOpen(false)}
        data={modalNotifData}
        onFractionalize={handleOpenFractionalize}
        isFractionalize={isFractionalize}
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
}
