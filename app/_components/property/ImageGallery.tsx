import React, { useState } from "react";
import { LuLayoutGrid } from "react-icons/lu";
import { MdClose, MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import Image from "next/image";

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
  photos?: (File | string | { id: string | number; url: string } | null)[];
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[556px] md:h-[408px]",
  photos = [],
}: ImageGalleryProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalImageError, setModalImageError] = useState(false);

  const getPhotoUrl = (
    photo: File | string | { id: string | number; url: string } | null
  ): string | null => {
    if (!photo) return null;
    if (typeof photo === "string") {
      // Check if it's a base64 string from localStorage
      if (photo.startsWith("data:")) return photo;
      return photo; // It's a URL
    }
    if (photo instanceof File) {
      return URL.createObjectURL(photo);
    }
    if (typeof photo === "object" && "url" in photo) {
      console.log(photo.url, "photo.url");
      return photo.url;
    }
    return null;
  };

  // Filter out null values and get only the first 5 photos
  const validPhotos = photos
    .map((photo) => getPhotoUrl(photo))
    .filter((url): url is string => url !== null)
    .slice(0, 5);

  console.log(validPhotos, "validPhotos");

  // For modal, show all valid photos
  const allValidPhotos = photos
    .map((photo) => getPhotoUrl(photo))
    .filter((url): url is string => url !== null);

  const openModal = (index: number) => {
    setActiveIndex(index);
    setModalImageError(false);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const prevImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setModalImageError(false);
    setActiveIndex((prev) => (prev - 1 + allValidPhotos.length) % allValidPhotos.length);
  };
  const nextImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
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

  function handleImage(url: string) {
    if (url && typeof url === "string" && url.startsWith("http")) {
      return url;
    }
    if (url && typeof url === "string" && url.startsWith("blob:")) {
      console.log(url, "url");
      return url;
    }
    return "https://placehold.co/600x400?text=No+Image";
  }

  return (
    <>
      {/* Mobile View: Horizontal scrollable slider including main image */}
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 md:hidden">
        {allValidPhotos.map((url, index) => (
          <div
            key={index}
            className="relative h-[196px] min-w-[273px] flex-shrink-0 cursor-pointer"
            onClick={() => openModal(index)}
          >
            <Image
              src={handleImage(url)}
              alt={`Property Photo ${index + 1}`}
              fill
              className="rounded-lg object-cover"
              sizes="100vw"
            />
          </div>
        ))}
      </div>

      {/* Desktop View: Grid with main + additional photos */}
      <div className="mx-auto hidden gap-4 md:grid md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr]">
        {/* Main image */}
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
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
            priority
          />
        </div>

        {/* Additional images */}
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

      {/* Modal Gallery */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <button
            className="absolute top-6 right-6 z-50 cursor-pointer rounded-full bg-black/40 p-2 text-3xl text-white hover:bg-black/70"
            onClick={(e) => {
              e.stopPropagation();
              closeModal();
            }}
            aria-label="Close"
          >
            <MdClose />
          </button>
          <button
            className="absolute left-4 z-50 cursor-pointer rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 md:left-12"
            onClick={prevImage}
            aria-label="Previous"
          >
            <MdKeyboardArrowLeft />
          </button>
          <div className="relative flex h-[60vw] max-h-[80vh] w-[90vw] max-w-3xl items-center justify-center">
            {modalImageError ? (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-gray-200">
                <LuLayoutGrid size={48} className="mb-2 text-gray-400" />
                <span className="font-semibold text-gray-500">Image not available</span>
              </div>
            ) : (
              <Image
                src={handleImage(allValidPhotos[activeIndex])}
                alt={`Enlarged Property Photo ${activeIndex + 1}`}
                fill
                className="rounded-lg object-contain"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
                onError={() => setModalImageError(true)}
              />
            )}
          </div>
          <button
            className="absolute right-4 z-50 cursor-pointer rounded-full bg-black/40 p-2 text-4xl text-white hover:bg-black/70 md:right-12"
            onClick={nextImage}
            aria-label="Next"
          >
            <MdKeyboardArrowRight />
          </button>
        </div>
      )}
    </>
  );
};

export default ImageGallery;
