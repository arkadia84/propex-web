import React from 'react';
import { LuLayoutGrid } from "react-icons/lu";

interface ImageGalleryProps {
  classNameContainerMainImage?: string;
}

const ImageGallery = ({
  classNameContainerMainImage = "w-full h-[372px] md:w-[406px] lg:w-[556px] md:h-[400px]"
}: ImageGalleryProps) => {
  const images = [
    "/images/summer-breeze-resort4.png",
    "/images/summer-breeze-resort3.png",
    "/images/summer-breeze-resort.png",
    "/images/blue-lotus-villa.png",
    "/images/villa-ombak-biru.png",
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[406px_1fr] lg:grid-cols-[556px_1fr] gap-4 mx-auto">
      {/* Gambar utama */}
      <div className={`relative ${classNameContainerMainImage}`}>
        <img
          src={images[0]}
          alt="Main Villa"
          className="w-full h-full object-cover rounded-lg"
        />
        {/* Tombol View All Photos */}
        <button className="md:hidden absolute bottom-4 right-4 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer">
          <LuLayoutGrid size={16} />
          View All Photos
        </button>
      </div>

      {/* Gambar kecil */}
      <div className="flex flex-row max-w-full max-md:overflow-x-auto md:grid md:grid-cols-2 gap-2 relative">
        {images.slice(1).map((image, index) => (
          <div key={index} className="max-md:min-w-[273px] md:w-full h-[196px]">
            <img
              src={image}
              alt={`Villa ${index + 1}`}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
        ))}
        {/* Tombol View All Photos */}
        <button className="max-md:hidden absolute bottom-4 right-0 bg-white text-black px-[15px] py-[11px] rounded-xl text-sm flex gap-2.25 items-center font-openSans font-semibold border border-[#D9DFDF] cursor-pointer">
          <LuLayoutGrid size={16} />
          View All Photos
        </button>
      </div>
    </div>
  );
};

export default ImageGallery;
