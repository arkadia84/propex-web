import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IconClock from "@/app/_assets/svg/IconClock";
import IconSold from "@/app/_assets/svg/IconSold";
import IconBought from "@/app/_assets/svg/IconBought";
import IconSale from "@/app/_assets/svg/IconSale";
import IconMint from "@/app/_assets/svg/IconMint";
import { cn, shortenAddress } from "@/app/_libs/utils";
import { PropertyTimeline, TimelineStatus } from "@/app/_types/property";
import { formatNumber, parseFormattedNumber } from "@/app/_helpers";
import { FiExternalLink } from "react-icons/fi";

// Conditional Mapping
const statusColors: Record<TimelineStatus, string> = {
  [TimelineStatus.MINTED]: "bg-[#F6FFDC] text-[#454D10]",
  [TimelineStatus.LISTED]: "bg-[#CCEEFF] text-[#004B66]",
  [TimelineStatus.PURCHASED]: "bg-[#CCFFD0] text-[#006609]",
  [TimelineStatus.SOLD]: "bg-[#FFD9D9] text-[#990000]",
};
const titles: Record<TimelineStatus, (amount?: string) => string> = {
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

const Dots: React.FC = () => (
  <div className="flex flex-col space-y-2">
    <span className="w-1.5 h-1.5 bg-[#D9D9D9] rounded-full"></span>
    <span className="w-1.5 h-1.5 bg-[#D9D9D9] rounded-full"></span>
    <span className="w-1.5 h-1.5 bg-[#D9D9D9] rounded-full"></span>
  </div>
);

const TimelineCard: React.FC<{ item: PropertyTimeline }> = ({item}) => {
  const renderAddress = (status: TimelineStatus, address: string) => {
    const prefix = status === TimelineStatus.PURCHASED ? "Tx Hash: " : "From: ";

    return `${prefix} ${shortenAddress(address)}`;
  }

  const handleExploreBlockchain = () => {
    if (item.status !== TimelineStatus.PURCHASED) {
      return;
    }
    if (item.address) {
      const url = `https://jiffyscan.xyz/userOpHash/${item.address}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div
      className="border border-[#D9DFDF] rounded-lg p-4 shadow-sm bg-white space-y-3"
    >
      {/* Row 1: title + status */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          {icons[item.status]}
          <span className="font-medium">
            {titles[item.status](formatNumber(parseFormattedNumber(String(item.amount))))}
          </span>
        </div>
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[item.status]}`}
        >
          {TimelineStatus[item.status]}
        </span>
      </div>

      {/* Row 2: description + timestamp */}
      <div className="flex justify-between items-center px-3 py-2 rounded-lg text-sm text-gray-500 bg-[#F7F9FB]">
        <span
          onClick={handleExploreBlockchain}
          className={
            cn(
              'flex flex-row items-center gap-1',
              item.status === TimelineStatus.PURCHASED? "cursor-pointer" : "cursor-not-allowed",
              'hover:underline hover:text-primary'
            )
          }
        >
          {item.status === TimelineStatus.PURCHASED && <FiExternalLink />} {renderAddress(item.status, item.address)}
        </span>
        <div className="flex items-center gap-2">
            <IconClock />
          {item.timestamp}
        </div>
      </div>
    </div>
  )
}

type Props = {
  timeline?: Array<PropertyTimeline>
}

export default function SectionTimeline({ timeline  }: Props) {
  const [open, setOpen] = useState(false);

  const { firstItems, hiddenItems, lastItems } = useMemo(() => {
    if (timeline) {
      const secondLast = timeline.slice(-2);
      if (timeline.length >= 6 ) {
        return {
          firstItems: timeline.slice(0, 4),
          hiddenItems: timeline.slice(4, timeline.length - 2),
          lastItems: secondLast,
        }
      } else {
        return {
          firstItems: timeline.slice(0, timeline.length - 2),
          hiddenItems: [],
          lastItems: secondLast,
        }
      }
    } else {
      return {
        firstItems: [],
        hiddenItems: [],
        lastItems: [],
      }
    }
  }, [timeline])
  
  return (
    <div className="flex w-full flex-col">
      <h2 className="mb-6 text-lg font-semibold">Property Timeline</h2>

      <div className="max-h-[80vh] overflow-y-auto pr-6">
        <div className="space-y-4">
          {firstItems.map((item, idx) => (
            <TimelineCard key={idx} item={item} />
          ))}
        </div>

        {hiddenItems.length > 0 ?
          <div className="py-4">
            <button
              onClick={() => setOpen(!open)}
              className="flex w-full justify-center items-center rounded cursor-pointer transition duration-100 ease-in-out hover:bg-gray-100"
            >
              {!open && <Dots />}
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="w-full space-y-4"
                >
                  {hiddenItems.map((item, idx) => (
                    <TimelineCard key={idx} item={item} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div> :
          <div className="pt-4" />
        }

        <div className="space-y-4">
          {lastItems.map((item, idx) => (
            <TimelineCard key={idx} item={item} />
          ))}
        </div>
      </div>
    </div>

  );
};
