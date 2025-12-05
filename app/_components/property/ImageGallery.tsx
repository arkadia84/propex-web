"use client";
import { cn } from "@/app/_libs/utils";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import { LuLayoutGrid } from "react-icons/lu";
import { MdClose, MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
  photos?: (File | string | { id: string | number; url: string } | null)[];
  useMobileHero?: boolean;
  onIndexChange?: (index: number) => void;
  BackButtonSlot?: React.ReactNode;
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[556px] md:h-[408px]",
  photos = [],
  useMobileHero = false,
  onIndexChange,
  BackButtonSlot,
}: ImageGalleryProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const touchStartX = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [slideWidth, setSlideWidth] = useState(0);

  const modalTouchStartX = useRef<number | null>(null);
  const modalDragOffset = useRef(0);

  const getPhotoUrl = (
    photo: File | string | { id: string | number; url: string } | null
  ): string | null => {
    if (!photo) return null;
    if (typeof photo === "string") return photo;
    if (photo instanceof File) return URL.createObjectURL(photo);
    if ("url" in photo) return photo.url;
    return null;
  };

  const allValidPhotos = photos
    .map((photo) => getPhotoUrl(photo))
    .filter((url): url is string => url !== null);

  const validPhotos = allValidPhotos.slice(0, 5);

  useEffect(() => {
    onIndexChange?.(activeIndex);
  }, [activeIndex]);

  // FIX: measure slide width on mount AND on index change
  useEffect(() => {
    if (!containerRef.current) return;
    setSlideWidth(containerRef.current.offsetWidth);
  }, [useMobileHero, activeIndex]);

  // === MOBILE SWIPE LOGIC ===
  const onTouchStart = (e: React.TouchEvent) => {
    if (!useMobileHero) return;
    touchStartX.current = e.touches[0].clientX;
    dragOffset.current = 0;
    setDragX(0);
    setIsDragging(true);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!useMobileHero) return;
    if (touchStartX.current === null) return;

    const delta = e.touches[0].clientX - touchStartX.current;
    dragOffset.current = delta;
    setDragX(delta);
  };

  const onTouchEnd = () => {
    if (!useMobileHero) return;

    const delta = dragOffset.current;
    const threshold = slideWidth * 0.15;

    if (delta < -threshold) {
      setActiveIndex((prev) => (prev + 1) % allValidPhotos.length);
    } else if (delta > threshold) {
      setActiveIndex((prev) => (prev === 0 ? allValidPhotos.length - 1 : prev - 1));
    }

    setDragX(0);
    setIsDragging(false);
    touchStartX.current = null;
    dragOffset.current = 0;
  };

  // === MODAL SWIPE LOGIC ===
  const onModalTouchStart = (e: React.TouchEvent) => {
    modalTouchStartX.current = e.touches[0].clientX;
  };

  const onModalTouchMove = (e: React.TouchEvent) => {
    if (modalTouchStartX.current === null) return;
    modalDragOffset.current = e.touches[0].clientX - modalTouchStartX.current;
  };

  const onModalTouchEnd = () => {
    const delta = modalDragOffset.current;
    const threshold = 50;

    if (delta < -threshold) nextImage();
    else if (delta > threshold) prevImage();

    modalTouchStartX.current = null;
    modalDragOffset.current = 0;
  };

  const openModal = (index: number) => {
    setActiveIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const prevImage = () => {
    setActiveIndex((prev) => (prev === 0 ? allValidPhotos.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setActiveIndex((prev) => (prev + 1) % allValidPhotos.length);
  };

  if (validPhotos.length === 0) {
    return (
      <div className="flex h-[372px] w-full items-center justify-center rounded-lg bg-gray-100 md:h-[400px]">
        <LuLayoutGrid size={32} className="text-gray-400" />
      </div>
    );
  }

  const handleImage = (url: string) => {
    if (url.startsWith("http") || url.startsWith("blob:")) return url;
    return "/images/no-image.png";
  };

  return (
    <>
      {/* === MOBILE CAROUSEL === */}
      {useMobileHero && (
        <div ref={containerRef} className="relative w-full overflow-hidden md:hidden">
          <div
            className="flex"
            style={{
              transform: `translateX(${-(activeIndex * slideWidth) + dragX}px)`,
              transition: isDragging ? "none" : "transform 0.25s ease-out",
            }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {allValidPhotos.map((url, idx) => (
              <div
                key={idx}
                className="w-screen max-w-screen flex-shrink-0"
                onClick={() => openModal(idx)}
              >
                <Image
                  src={handleImage(url)}
                  alt={`Photo ${idx + 1}`}
                  width={1200}
                  height={800}
                  className="w-full object-cover"
                  style={{ height: "calc(100vh / 3)" }}
                />
              </div>
            ))}
          </div>

          {BackButtonSlot && (
            <div className="pointer-events-none absolute top-0 left-0 z-20 flex w-full px-6 pt-6">
              <div className="pointer-events-auto">{BackButtonSlot}</div>
            </div>
          )}
        </div>
      )}

      {/* === DESKTOP === */}
      <div className="mx-auto hidden gap-4 md:grid md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr]">
        <div
          className={`relative ${validPhotos.length === 1 ? "col-span-full" : ""} ${classNameContainerMainImage}`}
          onClick={() => openModal(0)}
          style={{ cursor: "pointer" }}
        >
          <Image
            src={handleImage(validPhotos[0])}
            alt="Main Property Photo"
            fill
            className="rounded-lg object-cover"
            priority
          />
        </div>

        <div className={`${validPhotos.length <= 3 ? "flex flex-col" : "grid grid-cols-2"} gap-4`}>
          {validPhotos.slice(1).map((url, idx) => (
            <div
              key={idx}
              className="relative h-[196px] cursor-pointer"
              onClick={() => openModal(idx + 1)}
            >
              <Image src={handleImage(url)} alt="" fill className="rounded-lg object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* === MODAL === */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            {/* Close */}
            <button
              className="absolute top-6 right-6 z-50 rounded-full bg-black/40 p-1 text-3xl text-white hover:bg-black/70"
              onClick={(e) => {
                e.stopPropagation();
                closeModal();
              }}
            >
              <MdClose />
            </button>

            {/* Prev */}
            <button
              className="absolute left-4 z-50 hidden rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 md:block"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
            >
              <MdKeyboardArrowLeft />
            </button>

            {/* Main Image */}
            <div
              className="relative flex max-h-[80vh] w-[90vw] max-w-[1200px] items-center justify-center"
              onTouchStart={(e) => {
                e.stopPropagation();
                onModalTouchStart(e);
              }}
              onTouchMove={(e) => {
                e.stopPropagation();
                onModalTouchMove(e);
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                onModalTouchEnd();
              }}
            >
              <motion.div
                key={allValidPhotos[activeIndex]}
                className="relative h-[560px] w-full lg:h-[800px]"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src={allValidPhotos[activeIndex]}
                  alt=""
                  fill
                  className="rounded-lg object-contain"
                />
              </motion.div>
            </div>

            {/* Dots */}
            <div className="absolute bottom-8 z-50 flex items-center gap-1">
              {allValidPhotos.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    idx === activeIndex ? "bg-white" : "bg-white/60",
                    "h-2 w-2 rounded-full"
                  )}
                />
              ))}
            </div>

            {/* Next */}
            <button
              className="absolute right-4 z-50 hidden rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 md:block"
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
            >
              <MdKeyboardArrowRight />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ImageGallery;
