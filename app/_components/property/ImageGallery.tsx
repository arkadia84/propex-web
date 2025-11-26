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
  const [modalImageError, setModalImageError] = useState(false);

  // === Mobile swipe real-time movement ===
  const touchStartX = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const [dragX, setDragX] = useState(0);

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

  const prevImage = () => {
    setModalImageError(false);
    setActiveIndex((prev) => (prev - 1 + allValidPhotos.length) % allValidPhotos.length);
  };

  const nextImage = () => {
    setModalImageError(false);
    setActiveIndex((prev) => (prev + 1) % allValidPhotos.length);
  };

  useEffect(() => {
    onIndexChange?.(activeIndex);
  }, [activeIndex, onIndexChange]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    dragOffset.current = 0;
    setDragX(0);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.touches[0].clientX - touchStartX.current;
    dragOffset.current = delta;
    setDragX(delta);
  };

  const onTouchEnd = () => {
    const threshold = 50;
    const delta = dragOffset.current;

    if (delta < -threshold) nextImage();
    else if (delta > threshold) prevImage();

    setDragX(0);
    touchStartX.current = null;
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
      {/* ========= MOBILE VERSION: CAROUSEL ========= */}
      {useMobileHero && (
        <div className="relative w-full overflow-hidden md:hidden">
          <div
            className="flex"
            style={{
              transform: `translateX(calc(-${activeIndex * 100}% + ${dragX}px))`,
              transition: dragX === 0 ? "transform 0.25s ease-out" : "none",
            }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {allValidPhotos.map((url, idx) => (
              <div key={idx} className="min-w-full flex-shrink-0" onClick={() => openModal(idx)}>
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

      {/* ========= DESKTOP ========= */}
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

      {/* ========= MODAL ========= */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <button
              className="absolute top-6 right-6 z-50 rounded-full bg-black/40 p-1 text-3xl text-white hover:bg-black/70"
              onClick={(e) => {
                e.stopPropagation();
                closeModal();
              }}
            >
              <MdClose />
            </button>

            {/* Arrow Prev */}
            <button
              className="absolute left-4 z-50 hidden rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 md:block"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
            >
              <MdKeyboardArrowLeft />
            </button>

            {/* IMAGE */}
            <div className="relative flex h-[60v] max-h-[80vh] w-[90vw] max-w-[1200px] items-center justify-center">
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

            {/* DOTS */}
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

            {/* Arrow Next */}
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
