import React from "react";
import IconClock from "@/app/_assets/svg/IconClock";
import IconSold from "@/app/_assets/svg/IconSold";
import IconBought from "@/app/_assets/svg/IconBought";
import IconSale from "@/app/_assets/svg/IconSale";
import IconMint from "@/app/_assets/svg/IconMint";
import { shortenAddress } from "@/app/_libs/utils";
import { PropertyTimeline, TimelineStatus } from "@/app/_types/property";

// Conditional Mapping
const statusColors: Record<TimelineStatus, string> = {
  [TimelineStatus.MINTED]: "bg-[#F6FFDC] text-[#454D10]",
  [TimelineStatus.LISTED]: "bg-[#CCEEFF] text-[#004B66]",
  [TimelineStatus.PURCHASED]: "bg-[#CCFFD0] text-[#006609]",
  [TimelineStatus.SOLD]: "bg-[#FFD9D9] text-[#990000]",
};
const titles: Record<TimelineStatus, (amount?: number) => string> = {
  [TimelineStatus.MINTED]: () => "Property Minted",
  [TimelineStatus.LISTED]: (amount) => `Set for sale at ${amount} USD`,
  [TimelineStatus.PURCHASED]: (amount) => `Bought for ${amount} USDT`,
  [TimelineStatus.SOLD]: () => "Property Sold Out",
};
const icons: Record<TimelineStatus, React.ReactNode> = {
  [TimelineStatus.MINTED]: <IconMint />,
  [TimelineStatus.LISTED]: <IconSale />,
  [TimelineStatus.PURCHASED]: <IconBought />,
  [TimelineStatus.SOLD]: <IconSold />,
};

type Props = {
  timeline?: Array<PropertyTimeline>
}

export default function SectionTimeline({ timeline  }: Props) {
  

  const renderAddress = (status: TimelineStatus, address: string) => {
    const prefix = status === TimelineStatus.PURCHASED ? "Receiver: " : "From: ";

    return `${prefix} ${shortenAddress(address)}`;
  }


  return (
    <div className="flex w-full flex-col">
      <h2 className="mb-6 text-lg font-semibold">Property Timeline</h2>
      <div className="space-y-4">
        {timeline?.map((item, idx) => (
          <div
            key={idx}
            className="border border-[#D9DFDF] rounded-lg p-4 shadow-sm bg-white space-y-3"
          >
            {/* Row 1: title + status */}
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                {icons[item.status]}
                <span className="font-medium">{titles[item.status](item.amount)}</span>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[item.status]}`}
              >
                {TimelineStatus[item.status]}
              </span>
            </div>

            {/* Row 2: description + timestamp */}
            <div className="flex justify-between items-center mt-1 px-3 py-2 rounded-lg text-sm text-gray-500 bg-[#F7F9FB]">
              <span>{renderAddress(item.status, item.address)}</span>
              <div className="flex items-center gap-2">
                  <IconClock />
                {item.timestamp}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
