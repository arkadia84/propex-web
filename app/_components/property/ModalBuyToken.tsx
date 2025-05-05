import Image from "next/image";
import { FC, useEffect, useState } from "react";
import { FiMinus, FiPlus, FiCheck } from "react-icons/fi";
import Modal from '../Modal';
import { DataProperty, IDataBuyToken, LeaseType } from "@/app/_types/property";
interface IModalBuyTokenProps {
  visible: boolean,
  setVisible: (visible: boolean) => void;
  setVisibleModalProceedPayment: (visible: boolean) => void;
  property: DataProperty,
  setDataBuyToken: (data: IDataBuyToken) => void;
}
const maxPercent = 100;

const ModalBuyToken: FC<IModalBuyTokenProps> = ({
  visible,
  setVisible,
  setVisibleModalProceedPayment,
  property,
  setDataBuyToken
}) => {
  // Dummy data
  // const price = 500.123;
  // const percent = 65;

  // State
  const [tokenCount, setTokenCount] = useState(property?.minPurchase || 0);
  const [sliderValue, setSliderValue] = useState(0);
  const [agreed, setAgreed] = useState(true);

  useEffect(() => {
    setDataBuyToken({
      tokenCount: tokenCount,
      shares: tokenCount / property?.tokenTotal * 100,
      price: property?.tokenPrice * tokenCount
    })
  }, [tokenCount])

  // Update token count and slider in sync
  const handleTokenInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Math.max(property.minPurchase, Number(e.target.value) || property.minPurchase);
    setTokenCount(val);
    setSliderValue(val * 100 / property.tokenTotal);
    // Optional: Update sliderValue if you want them to be linked
    // setSliderValue(val); // Only if slider and token are always in sync
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setSliderValue(val);
    setTokenCount(val * property.tokenTotal / 100); 
    // Optional: Update tokenCount if you want them to be linked
    // setTokenCount(val); // Only if slider and token are always in sync
  };

  return (
    <Modal
      isOpen={visible}
      onClose={() => setVisible(false)}
      title="Buy Token"
    >
      <div className="py-6 px-5 pb-0">
        {/* Property Card */}
        <div className="flex items-center gap-4 bg-white rounded-xl shadow-md border border-[#F2F2F280] p-3 mb-6">
          <div className="w-36.5 h-[107px] relative rounded-lg overflow-hidden flex-shrink-0">
            <Image
              src="/images/villa-ombak-biru.png"
              alt="Villa Ombak Biru"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="font-bold text-base text-[#222]">{property?.name}</div>
            <div className="text-[10px] text-[#6D6D6D]">
              {property?.address} <span className="mx-1">|</span> {property?.leaseType === LeaseType.LEASEHOLD ? 'Leasehold' : 'Freehold'}
            </div>
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="flex items-center gap-1 font-bold text-[#00272C] text-base">
                <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
                {property?.tokenPrice} USDC
              </span>
              <span className="text-[#6D6D6D]">/Token</span>
              <span className="mx-2 text-[#6D6D6D]">•</span>
              <span className="text-[#6D6D6D]">Minimum {property?.minPurchase} Token</span>
            </div>
            {/* Progress Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-[#6D6D6D]">
                <span>{((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2) }%</span>
                <span>{property?.tokenPurchased}/{property?.tokenTotal} Token</span>
              </div>
              <div className="w-full bg-[#E7E7E7] h-2 rounded-full mt-1">
                <div
                  className="bg-[#00272C] h-2 rounded-full"
                  style={{ width: `${((property?.tokenPurchased || 0) / (property?.tokenTotal || 0) * 100).toFixed(2)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Buy Ownership Token */}
        <div className="mb-4">
          <div className="font-semibold text-[#222] mb-2">Buy Ownership Token</div>
          <div className="flex items-center justify-center gap-12 bg-white border border-[#D9DFDF] rounded-xl px-6 py-4 mb-4">
            <button
              onClick={() => setTokenCount((prev) => Math.max(property.minPurchase, prev - 1))}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#D9DFDF] text-[#00272C] hover:bg-gray-100"
            >
              <FiMinus size={20} />
            </button>
            <input
              type="number"
              min={property?.minPurchase || 0}
              value={tokenCount}
              onChange={handleTokenInput}
              className="text-3xl font-bold font-openSans text-center w-24 outline-none border-none bg-transparent"
              style={{ appearance: 'textfield' }}
            />
            <button
              onClick={() => setTokenCount((prev) => prev + 1)}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#D9DFDF] text-[#00272C] hover:bg-gray-100"
            >
              <FiPlus size={20} />
            </button>
          </div>

          {/* Slider */}
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#6D6D6D]">Min {0}%</span>
            <span className="font-semibold text-[#222] bg-white px-3 py-1 rounded-full border border-[#D9DFDF] shadow text-sm">{sliderValue}%</span>
            <span className="text-[#6D6D6D]">Max {maxPercent}%</span>
          </div>
          <div className="w-full flex items-center">
            <input
              type="range"
              min={0}
              max={property?.tokenTotal - property?.tokenPurchased || 0 }
              step={0.01}
              value={sliderValue}
              onChange={handleSliderChange}
              className="w-full accent-[#00272C] h-[14px]"
              style={{ accentColor: "#00272C" }}
            />
          </div>
        </div>

        {/* Price & Shares */}
        <div className="bg-[#F5F5F4] rounded-lg px-5 py-4 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#222222]">Price in USDC</span>
            <span className="flex items-center gap-1 font-semibold text-[#222222]">
              <Image src="https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694" alt="usdc" width={16} height={16} />
              {property?.tokenPrice * tokenCount} USDC
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-[#222222]">Shares</span>
            <span className="font-semibold text-[#222222]">{tokenCount / property?.tokenTotal * 100}%</span>
          </div>
        </div>
      </div>
      {/* Terms & Buy Button */}
      <div className="box-shadow-footer-modal-buy-token w-full flex flex-col md:flex-row items-center justify-between gap-3 px-5 py-4">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className={`w-5 h-5 flex items-center justify-center rounded border-2 ${agreed ? 'bg-[#00272C] border-[#00272C]' : 'border-[#D9DFDF] bg-white'}`}>
            {agreed && <FiCheck className="text-white" size={16} />}
          </span>
          <span className="text-sm text-[#222]">
            I have agreed to <a href="#" className="underline text-[#00272C]">Terms & Conditions</a>
          </span>
          <input
            type="checkbox"
            checked={agreed}
            onChange={() => setAgreed((prev) => !prev)}
            className="hidden"
          />
        </label>
        <button
          className="bg-[#00272C] text-white px-8 py-3 rounded-xl font-semibold text-base disabled:opacity-60 transition-colors cursor-pointer"
          disabled={!agreed}
          onClick={() => setVisibleModalProceedPayment(true)}
        >
          Buy Token
        </button>
      </div>
    </Modal>
  );
};

export default ModalBuyToken;
