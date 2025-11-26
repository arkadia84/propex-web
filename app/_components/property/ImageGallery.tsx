"use client";
import { cn } from "@/app/_libs/utils";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React, { useState } from "react";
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
  const [modalImageError, setModalImageError] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const scrollTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const getPhotoUrl = (
    photo: File | string | { id: string | number; url: string } | null
  ): string | null => {
    if (!photo) return null;
    if (typeof photo === "string") return photo;
    if (photo instanceof File) return URL.createObjectURL(photo);
    if ("url" in photo) return photo.url;
    return null;
  };

  const validPhotos = photos
    .map((photo) => getPhotoUrl(photo))
    .filter((url): url is string => url !== null)
    .slice(0, 5);

  const allValidPhotos = photos
    .map((photo) => getPhotoUrl(photo))
    .filter((url): url is string => url !== null);

  const openModal = (index: number) => {
    setModalImageError(false);
    setActiveIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setTouchEnd(e.touches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.touches[0].clientX);
  };

  const onTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;

    const distance = touchStart - touchEnd;

    if (distance > minSwipeDistance) {
      nextImage(); // swipe left
    }
    if (distance < -minSwipeDistance) {
      prevImage(); // swipe right
    }

    // prevent repeated triggering during next renders
    setTouchStart(null);
    setTouchEnd(null);
  };

  const prevImage = () => {
    setModalImageError(false);
    setActiveIndex((prev) => (prev - 1 + allValidPhotos.length) % allValidPhotos.length);
  };

  const nextImage = () => {
    setModalImageError(false);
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
      {/* MOBILE HERO IMAGE CAROUSEL */}
      {useMobileHero && (
        <div className="relative w-full md:hidden">
          <div
            className="flex w-full snap-x snap-mandatory overflow-x-auto"
            onScroll={(e) => {
              const container = e.currentTarget;

              if (scrollTimeout.current) clearTimeout(scrollTimeout.current);

              // When scroll stops for 120ms → update index ONCE
              scrollTimeout.current = setTimeout(() => {
                const index = Math.round(container.scrollLeft / container.offsetWidth);
                setActiveIndex(index);
                onIndexChange?.(index);
              }, 120);
            }}
          >
            {allValidPhotos.map((url, idx) => (
              <div
                key={idx}
                className="min-w-full flex-shrink-0 snap-center"
                onClick={() => openModal(idx)}
              >
                <Image
                  src={handleImage(url)}
                  alt={`Photo ${idx + 1}`}
                  width={1200}
                  height={800}
                  className="w-full object-cover"
                  style={{ height: `calc(100vh / 3)` }}
                />
              </div>
            ))}
          </div>

          {/* BackButton */}
          {BackButtonSlot && (
            <div className="absolute top-0 left-0 z-20 flex w-full flex-col px-6 pt-6">
              {BackButtonSlot}
            </div>
          )}
        </div>
      )}

      {/* DESKTOP GRID */}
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
            sizes="(max-width: 1024px) 100vw, (max-width: 1200px) 50vw, 556px"
            priority
          />
        </div>

        <div className={`${validPhotos.length <= 3 ? "flex flex-col" : "grid grid-cols-2"} gap-4`}>
          {validPhotos.slice(1).map((url, index) => (
            <div
              key={index}
              className="relative h-[196px] w-full cursor-pointer"
              onClick={() => openModal(index + 1)}
            >
              <Image
                src={handleImage(url)}
                alt={`Property Photo ${index + 2}`}
                fill
                className="rounded-lg object-cover"
                sizes="33vw"
              />
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
          >
            <button
              className="absolute top-6 right-6 z-50 cursor-pointer rounded-full bg-black/40 p-1 text-3xl text-white hover:bg-black/70 lg:p-2"
              onClick={(e) => {
                e.stopPropagation();
                closeModal();
              }}
            >
              <MdClose className="max-lg:size-5" />
            </button>

            <button
              className="absolute left-4 z-50 cursor-pointer rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 max-md:hidden md:left-12"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
            >
              <MdKeyboardArrowLeft />
            </button>

            <div
              className="relative flex h-[60v] max-h-[80vh] w-[90vw] max-w-[1200px] flex-col items-center justify-center gap-4"
              style={{ touchAction: "pan-y" }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {modalImageError ? (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-gray-200">
                  <LuLayoutGrid size={48} className="mb-2 text-gray-400" />
                  <span className="font-semibold text-gray-500">Image not available</span>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={allValidPhotos[activeIndex]}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className="relative h-[560px] w-full lg:h-[800px]"
                  >
                    <Image
                      src={allValidPhotos[activeIndex]}
                      alt={`Modal Photo ${activeIndex + 1}`}
                      fill
                      className="rounded-lg object-contain"
                      sizes="(max-width: 1280px) 100vw, 1200px"
                      onError={() => setModalImageError(true)}
                    />
                  </motion.div>
                </AnimatePresence>
              )}

              <div className="z-10 flex items-center gap-1">
                {allValidPhotos.map((image, idx) => (
                  <motion.button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    whileHover={{ scale: 1.3 }}
                    whileTap={{ scale: 0.8 }}
                    className={cn(
                      idx === activeIndex ? "bg-white" : "bg-white/60",
                      "min-h-1.5 min-w-1.5 cursor-pointer rounded-full"
                    )}
                  />
                ))}
              </div>
            </div>

            <button
              className="absolute right-4 z-50 cursor-pointer rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 max-md:hidden md:right-12"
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
