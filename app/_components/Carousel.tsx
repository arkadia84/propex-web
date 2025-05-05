"use client"
import { useState } from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

type CarouselProps = {
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  items: any[];
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  renderItem: (item: any) => React.ReactNode;
  title: string;
};

const CARD_WIDTH = 240; // px
const CARD_GAP = 12;   // px (Tailwind gap-6)
const VISIBLE_CARDS = 2.5; // 2 full, 1 half

const Carousel: React.FC<CarouselProps> = ({ items, renderItem, title }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const totalPages = Math.ceil((items.length - VISIBLE_CARDS) / (VISIBLE_CARDS - 0.5)) + 1;

  // Calculate the translateX value
  const getTranslateX = () => {
    // Each page moves by 2 cards (CARD_WIDTH + CARD_GAP)
    return -(currentPage * (CARD_WIDTH + CARD_GAP) * 2);
  };

  // Navigation logic
  const canPrev = currentPage > 0;
  const canNext = currentPage < totalPages - 1;

  return (
    <section>
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      <div className="relative">
        <div className="overflow-hidden w-full">
          <div
            className="flex transition-transform duration-300"
            style={{
              width: `${items.length * (CARD_WIDTH + CARD_GAP)}px`,
              transform: `translateX(${getTranslateX()}px)`,
              gap: `${CARD_GAP}px`
            }}
          >
            {/* eslint-disable  @typescript-eslint/no-explicit-any */}
            {items.map((item: any) => (
              <div
                key={item.id}
                style={{ width: `${CARD_WIDTH}px`, minWidth: `${CARD_WIDTH}px`, maxWidth: `${CARD_WIDTH}px` }}
                className="flex-shrink-0"
              >
                {renderItem(item)}
              </div>
            ))}
          </div>
        </div>
        {/* Navigation Buttons */}
        {canPrev && (
          <button
            onClick={() => setCurrentPage(p => p - 1)}
            className="absolute top-1/2 -translate-y-1/2 left-[-32px] w-10 h-10 rounded-full bg-[#004851] text-white flex items-center justify-center shadow-md z-10 cursor-pointer"
          >
            <IoIosArrowBack size={20} />
          </button>
        )}
        {canNext && (
          <button
            onClick={() => setCurrentPage(p => p + 1)}
            className="absolute top-1/2 -translate-y-1/2 right-[-32px] w-10 h-10 rounded-full bg-[#004851] text-white flex items-center justify-center shadow-md z-10 cursor-pointer"
          >
            <IoIosArrowForward size={20} />
          </button>
        )}
      </div>
    </section>
  );
};

export default Carousel