"use client"
import React, { useState, useEffect, useRef } from 'react';
import { FiMapPin } from 'react-icons/fi';
import { Label } from '@radix-ui/react-label';
import { Input } from '../../Input';
import dynamic from 'next/dynamic';
import { PropertyOwnerListingForm } from '@/app/_types/property-owner-listing';
const MapBoxLocation = dynamic(() => import("@/app/_components/property-owner/listings/MapBoxLocation"), { ssr: false })

interface SectionLocationProps {
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
}

interface MapboxFeature {
  place_type: string[];
  text: string;
  place_name: string;
  center: number[];
  id?: string;
  context?: {
    text: string;
    id: string;
  }[];
}

interface MapboxResponse {
  features: MapboxFeature[];
}

const SectionLocation: React.FC<SectionLocationProps> = ({ onPrev, onNext, form, setForm }) => {
  const [searchLocation, setSearchLocation] = useState('');
  // const [lat, setLat] = useState(DEFAULT_LAT);
  // const [lng, setLng] = useState(DEFAULT_LNG);
  const [isMounted, setIsMounted] = useState(false);
  const [suggestions, setSuggestions] = useState<MapboxFeature[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Update lat/lng when user clicks on map or searches
  const handleMapChange = ({ lat, lng }: { lat: number; lng: number }) => {
    setForm({ ...form, location: { lat, lng } });
  };  

  // Search location using Mapbox Geocoding API
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchLocation) return;
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchLocation)}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`
      );
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center;
        setForm({ ...form, location: { lat, lng } });
      }
    } catch {
      // Handle error
    }
  };

  // Fetch suggestions from Mapbox as user types (debounced)
  useEffect(() => {
    if (!searchLocation) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchLocation)}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`
        );
        const data: MapboxResponse = await res.json();
        setSuggestions(data.features || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchLocation]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Reverse geocoding using Mapbox
    
  }, [form.location.lng, form.location.lat]);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getLocationDetails = async () => {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${form.location.lng},${form.location.lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&language=id`
      );
      const data: MapboxResponse = await response.json();
      
      if (data.features && data.features.length > 0) {
        // Get the most detailed feature (usually the first one)
        const mainFeature = data.features[0];
        
        // Find city and country
        const city = data.features.find((f: MapboxFeature) => 
          f.place_type.includes('place')
        )?.text || '';

        const country = data.features.find((f: MapboxFeature) => 
          f.place_type.includes('country')
        )?.text || '';

        // Get district and region from context if available
        const subdistrict = data.features.find(f => 
          f.place_type.includes('locality')
        )?.text;

        const region = data.features.find(f => 
          f.place_type.includes('region') || 
          f.place_type.includes('state')
        )?.text;

        // Construct the full address
        const addressParts = [
          mainFeature.text, // Street/POI name
          subdistrict,         // District/Area
          city,            // City
          region,          // State/Province
          country,         // Country
        ].filter(Boolean); // Remove empty/undefined values

        const address = addressParts.join(', ');

        console.log(data.features, "data.features")

        // Create updated form with all location details
        const updatedForm = {
          ...form,
          address: address,
          city: city,
          country: country,
          region: region || '',
          subdistrict: subdistrict || ''
        };

        // Update form state
        setForm(updatedForm);

        // Pass the updated form directly to onNext
        onNext(updatedForm);
      }
    } catch (error) {
      console.error('Error fetching location details:', error);
    }
  };

  const handleNext = () => {
    if (form.location.lng && form.location.lat) {
      getLocationDetails();
    }
  }

  // Handle suggestion click
  const handleSuggestionClick = (feature: MapboxFeature) => {
    console.log(feature, "feature")
    setSearchLocation(feature.place_name);
    setForm({ ...form, location: { lat: feature.center[1], lng: feature.center[0] } });
    setShowSuggestions(false);
  };

  if (!isMounted) return <>loading..</>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold mb-4">Location</h2>
      <div>
        <form onSubmit={handleSearch} className={`border rounded-lg px-4 py-2 border-[#D9DFDF] flex items-center gap-4 bg-white mb-4 relative`}>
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
                onChange={e => {
                  setSearchLocation(e.target.value);
                  setShowSuggestions(true);
                }}
                className="border-none !ring-0 !ring-offset-0 !outline-none shadow-none !px-0 !py-0 py-1 placeholder:text-[#D9D9D9] h-auto bg-transparent text-base"
                onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
                autoComplete="off"
              />
            </div>
          </div>
          {/* Suggestion dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-30 left-0 right-0 bottom-0 translate-y-full mt-1 bg-white border border-[#D9DFDF] rounded-lg shadow-lg max-h-60 overflow-y-auto" ref={wrapperRef}>
              {suggestions.map((feature, idx) => (
                <div
                  key={feature.id ?? feature.place_name + idx}
                  className="px-4 py-2 cursor-pointer hover:bg-gray-100 text-sm"
                  onClick={() => handleSuggestionClick(feature)}
                >
                  {feature.place_name}
                </div>
              ))}
            </div>
          )}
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
        <button type="button" className="border border-[#00272C] text-black px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={onPrev}>
          Previous: About Property
        </button>
        <button type="button" className="bg-[#00272C] text-white px-6 py-2 rounded-xl font-semibold cursor-pointer max-md:text-xs" onClick={() => handleNext()}>
          Next: Contacts
        </button>
      </div>
    </div>
  );
};

export default SectionLocation; 