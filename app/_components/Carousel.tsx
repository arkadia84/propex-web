"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

type CarouselProps = {
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  items: any[];
  /* eslint-disable  @typescript-eslint/no-explicit-any */
  renderItem: (item: any) => React.ReactNode;
  title: string;
};

const GAP = 12; // gap between cards

export default function Carousel({ items, renderItem, title }: CarouselProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [cardWidth, setCardWidth] = useState(240); // default
  const [visibleCards, setVisibleCards] = useState(2.5);

  // Update card layout on resize
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 480) {
        setCardWidth(width - 100); // full width minus padding
        setVisibleCards(1);
      } else if (width < 768) {
        setCardWidth(180);
        setVisibleCards(1.5);
      } else {
        setCardWidth(240);
        setVisibleCards(2.5);
      }
    };

    handleResize(); // initial run
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Hitung maxPageIndex (bukan totalPages)
  let maxPageIndex = 0;
  if (visibleCards === 1) {
    maxPageIndex = items.length - 1;
  } else {
    maxPageIndex = items.length > visibleCards ? Math.ceil((items.length - visibleCards) / 2) : 0;
  }
  const canNext = currentPage < maxPageIndex;
  const canPrev = currentPage > 0;

  const getTranslateX = () => {
    return -(currentPage * (cardWidth + GAP) * Math.floor(visibleCards));
  };

  return (
    <section className="w-full">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="relative">
        <div className="w-full overflow-hidden">
          <div className="flex items-center gap-3 overflow-auto lg:hidden">
            {items.map((item: any) => (
              <div
                key={item.id}
                style={{
                  width: `${cardWidth}px`,
                  minWidth: `${cardWidth}px`,
                  maxWidth: `${cardWidth}px`,
                }}
                className="flex-shrink-0"
              >
                {renderItem(item)}
              </div>
            ))}
          </div>
          <div
            className="flex transition-transform duration-300 max-lg:hidden"
            style={{
              width: `${items.length * (cardWidth + GAP)}px`,
              transform: `translateX(${getTranslateX()}px)`,
              gap: `${GAP}px`,
            }}
          >
            {items.map((item: any) => (
              <div
                key={item.id}
                style={{
                  width: `${cardWidth}px`,
                  minWidth: `${cardWidth}px`,
                  maxWidth: `${cardWidth}px`,
                }}
                className="flex-shrink-0"
              >
                {renderItem(item)}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        {canPrev && (
          <motion.button
            onClick={() => setCurrentPage((p) => p - 1)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute top-1/2 left-0 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#00272C] text-white shadow-md hover:bg-[#003740] max-lg:hidden md:h-10 md:w-10"
          >
            <IoIosArrowBack size={20} />
          </motion.button>
        )}
        {canNext && (
          <motion.button
            onClick={() => setCurrentPage((p) => p + 1)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute top-1/2 right-0 z-10 flex h-8 w-8 translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#00272C] text-white shadow-md hover:bg-[#003740] max-lg:hidden md:h-10 md:w-10"
          >
            <IoIosArrowForward size={20} />
          </motion.button>
        )}
      </div>
    </section>
  );
}
