import React, { useState } from 'react';
import { LuLayoutGrid } from "react-icons/lu";
import { MdClose, MdKeyboardArrowLeft, MdKeyboardArrowRight } from 'react-icons/md';
import Image from 'next/image';

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
  photos?: (File | string | { id: string | number; url: string } | null)[];
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[556px] md:h-[408px]",
  photos = []
}: ImageGalleryProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalImageError, setModalImageError] = useState(false);

  const getPhotoUrl = (photo: File | string | { id: string | number; url: string } | null): string | null => {
    if (!photo) return null;
    if (typeof photo === 'string') {
      // Check if it's a base64 string from localStorage
      if (photo.startsWith('data:')) return photo;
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
    .map(photo => getPhotoUrl(photo))
    .filter((url): url is string => url !== null)
    .slice(0, 5);

  // For modal, show all valid photos
  const allValidPhotos = photos
    .map(photo => getPhotoUrl(photo))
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
      <div className="w-full h-[372px] md:h-[400px] bg-gray-100 rounded-lg flex items-center justify-center">
        <LuLayoutGrid size={32} className="text-gray-400" />
      </div>
    );
  }

  return (
    <>
      {/* Mobile View: Horizontal scrollable slider including main image */}
      <div className="md:hidden flex gap-4 overflow-x-auto pb-2 -mx-4 px-4">
        {allValidPhotos.map((url, index) => (
          <div
            key={index}
            className="relative min-w-[273px] h-[196px] flex-shrink-0 cursor-pointer"
            onClick={() => openModal(index)}
          >
            <Image
              src={url && typeof url === "string" && url.startsWith("http") ? url : "https://placehold.co/600x400?text=No+Image"}
              alt={`Property Photo ${index + 1}`}
              fill
              className="object-cover rounded-lg"
              sizes="100vw"
            />
          </div>
        ))}
      </div>

      {/* Desktop View: Grid with main + additional photos */}
      <div className="hidden md:grid md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr] gap-4 mx-auto">
        {/* Main image */}
        <div
          className={`relative ${validPhotos.length === 1 ? 'col-span-full' : ''} ${classNameContainerMainImage}`}
          onClick={() => openModal(0)}
          style={{ cursor: 'pointer' }}
        >
          <Image
            src={validPhotos[0] && typeof validPhotos[0] === "string" && validPhotos[0].startsWith("http") ? validPhotos[0] : "https://placehold.co/600x400?text=No+Image"}
            alt="Main Property Photo"
            fill
            className="object-cover rounded-lg"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
            priority
          />
        </div>

        {/* Additional images */}
        <div className={`${validPhotos.length <= 3 ? 'flex flex-col' : 'grid grid-cols-2'
          } gap-4`}>
          {validPhotos.slice(1).map((url, index) => (
            <div
              key={index}
              className="relative w-full h-[196px] cursor-pointer"
              onClick={() => openModal(index + 1)}
            >
              <Image
                src={url && typeof url === "string" && url.startsWith("http") ? url : "https://placehold.co/600x400?text=No+Image"}
                alt={`Property Photo ${index + 2}`}
                fill
                className="object-cover rounded-lg"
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
            className="absolute top-6 right-6 text-white text-3xl z-50 bg-black/40 rounded-full p-2 hover:bg-black/70 cursor-pointer"
            onClick={e => { e.stopPropagation(); closeModal(); }}
            aria-label="Close"
          >
            <MdClose />
          </button>
          <button
            className="absolute left-4 md:left-12 text-white text-4xl z-50 bg-black/40 rounded-full p-2 hover:bg-black/70 cursor-pointer"
            onClick={prevImage}
            aria-label="Previous"
          >
            <MdKeyboardArrowLeft />
          </button>
          <div className="relative w-[90vw] max-w-3xl h-[60vw] max-h-[80vh] flex items-center justify-center">
            {modalImageError ? (
              <div className="flex flex-col items-center justify-center w-full h-full bg-gray-200 rounded-lg">
                <LuLayoutGrid size={48} className="text-gray-400 mb-2" />
                <span className="text-gray-500 font-semibold">Image not available</span>
              </div>
            ) : (
              <Image
                src={allValidPhotos[activeIndex]}
                alt={`Enlarged Property Photo ${activeIndex + 1}`}
                fill
                className="object-contain rounded-lg"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
                onError={() => setModalImageError(true)}
              />
            )}
          </div>
          <button
            className="absolute right-4 md:right-12 text-white text-4xl z-50 bg-black/40 rounded-full p-2 hover:bg-black/70 cursor-pointer"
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
