import IconCoins from '@/app/_assets/svg/IconCoins';
import React, { FC } from 'react';
import { useTranslations } from 'next-intl';

interface PurchaseNotification {
  id: string;
  buyer: string;
  tokens: number;
  percentage: number;
  property: string;
  location: string;
  propertyId: number;
}

interface INotifPurchaseProps {
  notification: PurchaseNotification,
  onPropertySelect?: (id: number) => void;
}

const NotifPurchase:FC<INotifPurchaseProps> = ({
  notification,
  onPropertySelect
}) => {
  const t = useTranslations("section_map");
  return (
    <div 
      key={notification.id}
      className="bg-white rounded-xl shadow-lg p-3 mb-2 flex items-center gap-4 animate-fadeIn border border-[#F2F2F280]"
    >
      <div className="flex-shrink-0">
        <div className='w-8 h-8'>
          <IconCoins />
        </div>
      </div>
      <div className="flex-grow">
        <p className="text-sm max-md:text-xs">
          <span className="font-openSans-semibold">{notification.buyer}</span> {t("just_purchased")}{' '}
          <span className="font-openSans-semibold">{notification.tokens} {t("tokens")}</span> {t("worth")}{' '}
          <span className="font-openSans-semibold">{notification.percentage}%</span>
          <span>{' '}{t("ownership_of_a_villa_in")}{' '} {notification.location}</span>
        </p>
      </div>
      <button 
        className="bg-white text-[#00272C] border border-[#00272C] px-4 py-[10px] max-md:px-4 max-md:py-2 rounded-lg text-xs whitespace-nowrap cursor-pointer"
        onClick={() => {
          if (onPropertySelect) {
            onPropertySelect(notification.propertyId);
          }
        }}
      >
        <span className='flex items-center gap-2'>
          <span>{t("view")}</span>
          <span className="max-md:hidden">{t("property")}</span>
        </span>
      </button>
    </div>
  )
}

export default NotifPurchase
