import React from 'react';
import { LuLayoutGrid } from "react-icons/lu";
import Image from 'next/image';

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
  photos?: (File | string | null)[];
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[556px] md:h-[408px]",
  photos = []
}: ImageGalleryProps) => {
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

  if (validPhotos.length === 0) {
    return (
      <div className="w-full h-[372px] md:h-[400px] bg-gray-100 rounded-lg flex items-center justify-center">
        <LuLayoutGrid size={32} className="text-gray-400" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr] gap-4 mx-auto">
      {/* Main image */}
      <div className={`relative h-full ${validPhotos.length === 1 ? 'col-span-full' : ''} ${classNameContainerMainImage}`}>
        <Image
          src={validPhotos[0]}
          alt="Main Property Photo"
          fill
          className="object-cover rounded-lg h-full"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 556px"
          priority
        />
        {validPhotos.length > 1 && (
          <button className="md:hidden absolute bottom-4 right-4 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer z-10">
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
            <button className="max-md:hidden absolute bottom-4 right-0 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer z-10">
              <LuLayoutGrid size={16} />
              View All Photos
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
