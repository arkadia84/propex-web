import IconCoins from '@/app/_assets/svg/IconCoins';
import React, { FC } from 'react'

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
          <span className="font-openSans font-semibold">{notification.buyer}</span> just purchased{' '}
          <span className="font-openSans font-semibold">{notification.tokens} tokens</span> worth{' '}
          <span className="font-openSans font-semibold">{notification.percentage}%</span>
          <span>{' '} ownership of a Villa in{' '} {notification.location}</span>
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
        <span className='flex items-center gap-1'>
          <span>View</span>
          <span className="max-md:hidden">Property</span>
        </span>
      </button>
    </div>
  )
}

export default NotifPurchase
