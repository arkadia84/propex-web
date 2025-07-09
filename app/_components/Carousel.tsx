"use client"
import { useEffect, useState } from "react";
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
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      <div className="relative">
        <div className="overflow-hidden w-full">
          <div
            className="flex transition-transform duration-300"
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
          <button
            onClick={() => setCurrentPage((p) => p - 1)}
            className="absolute top-1/2 -translate-y-1/2 left-[-16px] md:left-[-32px] w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#004851] text-white flex items-center justify-center shadow-md z-10"
          >
            <IoIosArrowBack size={20} />
          </button>
        )}
        {canNext && (
          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            className="absolute top-1/2 -translate-y-1/2 right-[-16px] md:right-[-32px] w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#004851] text-white flex items-center justify-center shadow-md z-10"
          >
            <IoIosArrowForward size={20} />
          </button>
        )}
      </div>
    </section>
  );
}