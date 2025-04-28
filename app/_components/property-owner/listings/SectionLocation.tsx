"use client"
import React, { useState, useEffect } from 'react';
import { FiMapPin } from 'react-icons/fi';
import { Label } from '@radix-ui/react-label';
import { Input } from '../../Input';
import dynamic from 'next/dynamic';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
const MapBoxLocation = dynamic(() => import("@/app/_components/property-owner/listings/MapBoxLocation"), { ssr: false })

interface SectionLocationProps {
  onPrev: () => void;
  onNext: () => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
}

const SectionLocation: React.FC<SectionLocationProps> = ({ onPrev, onNext, form, setForm }) => {
  const [searchLocation, setSearchLocation] = useState('');
  // const [lat, setLat] = useState(DEFAULT_LAT);
  // const [lng, setLng] = useState(DEFAULT_LNG);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Update lat/lng when user clicks on map or searches
  const handleMapChange = ({ lat, lng }: { lat: number; lng: number }) => {
    setForm({ ...form, location: { lat, lng } });
  };  

  // Search location using Mapbox Geocoding API
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchLocation) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchLocation)}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`
      );
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center;
        setForm({ ...form, location: { lat, lng } });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <>loading..</>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Location</h2>
      <div>
        <form onSubmit={handleSearch} className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white mb-4`}>
          <div className="w-5 h-5">
            <FiMapPin className="text-[#6D6D6D]" size={20} />
          </div>
          <div className="w-full flex-1 flex gap-2 items-center">
            <div className="flex-1">
              <Label className="text-[#6D6D6D] text-xs" htmlFor="selectLocation">Select Location</Label>
              <Input
                id="selectLocation"
                name="selectLocation"
                placeholder="Search for location or click on the map below"
                value={searchLocation}
                onChange={e => setSearchLocation(e.target.value)}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
              />
            </div>
            <button type="submit" className="px-4 py-2 bg-[#00272C] text-white rounded" disabled={isLoading}>
              {isLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
        <div className="rounded-xl overflow-hidden border border-[#D9DFDF] bg-white">
          <div className="w-full h-[320px] relative">
            <MapBoxLocation
              lat={form.location.lat}
              lng={form.location.lng}
              onChange={handleMapChange}
            />
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="flex justify-between mt-8">
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold" onClick={onPrev}>
          Previous: About Property
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold" onClick={onNext}>
          Next: Contacts
        </button>
      </div>
    </div>
  );
};

export default SectionLocation; 