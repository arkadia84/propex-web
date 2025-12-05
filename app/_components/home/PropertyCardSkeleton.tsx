import React from 'react';

const PropertyCardSkeleton = () => {
  return (
    <div className="relative bg-white rounded-xl w-[240px] max-sm:w-full p-2 border border-[#F2F2F280] z-0 animate-pulse">
      {/* Status label skeleton */}
      <div className="absolute -top-2 left-4 h-6 w-20 bg-gray-200 rounded-full" />
      {/* Image skeleton */}
      <div className="relative">
        <div className="w-full h-[186px] bg-gray-200 rounded-xl" />
        {/* Image dots skeleton */}
        <div className="absolute bottom-2 right-2 flex gap-1">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="w-2 h-2 bg-gray-300 rounded-full" />
          ))}
        </div>
        {/* Avatars skeleton */}
        <div className="absolute -bottom-2 left-2 flex items-center mt-3 -space-x-[10px]">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="w-[30px] h-[30px] bg-gray-300 rounded-full border border-white" />
          ))}
          <div className="text-xs bg-gray-200 py-1 px-2 border border-white rounded-full w-12 h-6" />
        </div>
      </div>
      <div className="px-3 mt-4">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
      </div>
      <div className="px-1 mt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col bg-gray-100 w-full rounded-lg px-2 py-2 gap-1">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-1" />
            <div className="h-3 bg-gray-100 rounded w-1/3" />
          </div>
          <div className="flex flex-col border border-[#D9DFDF] rounded-lg py-[5px] px-[6px] pr-4 items-center w-full">
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-1" />
            <div className="h-4 bg-gray-100 rounded w-2/3" />
          </div>
        </div>
        {/* Progress Bar Skeleton */}
        <div className="mt-3 flex items-center gap-2">
          <div className="w-full bg-gray-200 h-[6px] rounded-full">
            <div className="bg-gray-300 h-[6px] rounded-full w-1/2" />
          </div>
          <div className="h-3 w-8 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
};

export default PropertyCardSkeleton; 