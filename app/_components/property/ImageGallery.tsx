import React, { useState } from 'react';
import { LuLayoutGrid } from "react-icons/lu";
import { MdClose, MdKeyboardArrowLeft, MdKeyboardArrowRight } from 'react-icons/md';
import Image from 'next/image';

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
  photos?: (File | string | null)[];
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[556px] md:h-[408px]",
  photos = []
}: ImageGalleryProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalImageError, setModalImageError] = useState(false);

  const getPhotoUrl = (photo: File | string | null): string | null => {
    if (!photo) return null;
    if (typeof photo === 'string') {
      // Check if it's a base64 string from localStorage
      if (photo.startsWith('data:')) return photo;
      return photo; // It's a URL
    }
    if (photo instanceof File) {
      return URL.createObjectURL(photo);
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
      <div className="grid grid-cols-1 md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr] gap-4 mx-auto">
        {/* Main image */}
        <div
          className={`relative h-full ${validPhotos.length === 1 ? 'col-span-full' : ''} ${classNameContainerMainImage}`}
          onClick={() => openModal(0)}
          style={{ cursor: 'pointer' }}
        >
          <Image
            src={validPhotos[0]}
            alt="Main Property Photo"
            fill
            className="object-cover rounded-lg h-full"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
            priority
          />
          {validPhotos.length > 1 && (
            <button
              className="md:hidden absolute bottom-4 right-4 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer z-10"
              onClick={e => { e.stopPropagation(); openModal(0); }}
            >
              <LuLayoutGrid size={16} />
              View All Photos
            </button>
          )}
        </div>

        {/* Additional images */}
        {validPhotos.length > 1 && (
          <div className={`
            ${validPhotos.length <= 3 ? 'flex flex-col' : 'flex flex-row max-w-full max-md:overflow-x-auto md:grid md:grid-cols-2'} 
            gap-4 relative
          `}>
            {validPhotos.slice(1).map((url, index) => (
              <div
                key={index}
                className={`
                  relative 
                  ${validPhotos.length <= 3 ? 'w-full' : 'max-md:min-w-[273px] md:w-full'} 
                  h-[196px]
                `}
                onClick={() => openModal(index + 1)}
                style={{ cursor: 'pointer' }}
              >
                <Image
                  src={url}
                  alt={`Property Photo ${index + 2}`}
                  fill
                  className="object-cover rounded-lg"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            ))}
            {validPhotos.length > 5 && (
              <button
                className="max-md:hidden absolute bottom-4 right-0 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer z-10"
                onClick={e => { e.stopPropagation(); openModal(0); }}
              >
                <LuLayoutGrid size={16} />
                View All Photos
              </button>
            )}
          </div>
        )}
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
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 800px"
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
