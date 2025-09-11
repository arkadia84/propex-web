"use client";
import React, { useState, useEffect, useRef } from "react";
import { FiMapPin } from "react-icons/fi";
import { Label } from "@radix-ui/react-label";
import { Input } from "../../Input";
import dynamic from "next/dynamic";
import { PropertyOwnerListingForm } from "@/app/_types/property-owner-listing";
const MapBoxLocation = dynamic(
  () => import("@/app/_components/property-owner/listings/MapBoxLocation"),
  { ssr: false }
);

interface SectionLocationProps {
  onPrev: () => void;
  onNext: (form: PropertyOwnerListingForm) => void;
  form: PropertyOwnerListingForm;
  setForm: (form: PropertyOwnerListingForm) => void;
  disabledProps?: boolean;
  handleSaveAsDraft: () => void;
  isLoading: boolean;
  isDraft?: boolean;
}

interface Suggestion {
  mapbox_id: string;
  name?: string;
  full_address?: string;
  place_formatted?: string;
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

const SectionLocation: React.FC<SectionLocationProps> = ({
  onPrev,
  onNext,
  form,
  setForm,
  disabledProps,
  handleSaveAsDraft,
  isLoading,
  isDraft,
}) => {
  const [searchLocation, setSearchLocation] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Update lat/lng when user clicks on map or searches
  const handleMapChange = ({ lat, lng }: { lat: number; lng: number }) => {
    if (disabledProps) return;
    setForm({ ...form, location: { lat, lng } });
  };

  // Handle address update from map
  const handleAddressChange = (address: string) => {
    if (disabledProps) return;
    setSearchLocation(address);
  };

  // Search location using Mapbox Search Box API (not used for suggestions, only for direct search)
  const handleSearch = async (e?: React.FormEvent) => {
    if (disabledProps) return;
    if (e) e.preventDefault();
    if (!searchLocation) return;
    // Use suggest endpoint for search as well
    try {
      const res = await fetch(
        `https://api.mapbox.com/search/searchbox/v1/suggest?q=${encodeURIComponent(searchLocation)}&access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&session_token=${process.env.NEXT_PUBLIC_MAPBOX_SESSION_TOKEN}`
      );
      const data = await res.json();
      if (data.suggestions && data.suggestions.length > 0) {
        // Fetch detail for the first suggestion
        const selected = data.suggestions[0];
        await handleSuggestionClick(selected);
      }
    } catch {
      // Handle error
    }
  };

  // Fetch suggestions from Mapbox Search Box API as user types (debounced)
  useEffect(() => {
    if (disabledProps) return;
    if (!searchLocation) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.mapbox.com/search/searchbox/v1/suggest?q=${encodeURIComponent(searchLocation)}&access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&session_token=${process.env.NEXT_PUBLIC_MAPBOX_SESSION_TOKEN}&proximity=${form.location.lng},${form.location.lat}&country=ID`
        );
        const data = await res.json();
        setSuggestions(data.suggestions || []);
        // setShowSuggestions(true);
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchLocation, disabledProps]);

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

  // Fetch detail for a suggestion (retrieve endpoint)
  const fetchSuggestionDetail = async (suggestion: Suggestion) => {
    try {
      const res = await fetch(
        `https://api.mapbox.com/search/searchbox/v1/retrieve/${suggestion.mapbox_id}?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&session_token=${process.env.NEXT_PUBLIC_MAPBOX_SESSION_TOKEN}`
      );
      const data = await res.json();
      return data && data.features && data.features[0];
    } catch {
      return null;
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = async (suggestion: Suggestion) => {
    if (disabledProps) return;
    setSearchLocation(
      suggestion.name || suggestion.full_address || suggestion.place_formatted || ""
    );
    setShowSuggestions(false);
    // Fetch detail
    const detail = await fetchSuggestionDetail(suggestion);
    if (detail && detail.geometry && detail.geometry.coordinates) {
      const [lng, lat] = detail.geometry.coordinates;
      setForm({ ...form, location: { lat, lng } });
    }
  };

  // Restore getLocationDetails for reverse geocoding
  const getLocationDetails = async () => {
    if (disabledProps) return;
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${form.location.lng},${form.location.lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&language=id`
      );
      const data: MapboxResponse = await response.json();
      if (data.features && data.features.length > 0) {
        const mainFeature = data.features[0];
        const city =
          data.features.find((f: MapboxFeature) => f.place_type.includes("place"))?.text || "";
        const country =
          data.features.find((f: MapboxFeature) => f.place_type.includes("country"))?.text || "";
        const subdistrict = data.features.find((f) => f.place_type.includes("locality"))?.text;
        const region = data.features.find(
          (f) => f.place_type.includes("region") || f.place_type.includes("state")
        )?.text;
        const addressParts = [mainFeature.text, subdistrict, city, region, country].filter(Boolean);
        const address = addressParts.join(", ");
        const updatedForm = {
          ...form,
          address: address,
          city: city,
          country: country,
          region: region || "",
          subdistrict: subdistrict || "",
        };
        setForm(updatedForm);
        onNext(updatedForm);
      }
    } catch (error) {
      console.error("Error fetching location details:", error);
    }
  };

  const handleNext = () => {
    if (disabledProps) {
      onNext(form);
      return;
    } else if (form.location.lng && form.location.lat) {
      getLocationDetails();
    }
  };

  if (!isMounted) return <>loading..</>;

  return (
    <div className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Location</h2>
      <div>
        <form
          onSubmit={handleSearch}
          className={`relative mb-4 flex items-center gap-4 rounded-lg border border-[#D9DFDF] bg-white px-4 py-2 ${disabledProps ? "opacity-60" : ""}`}
        >
          <div className="h-5 w-5">
            <FiMapPin className="text-[#6D6D6D]" size={20} />
          </div>
          <div className="flex w-full flex-1 items-center gap-2">
            <div className="flex-1">
              <Label className="text-xs text-[#6D6D6D]" htmlFor="selectLocation">
                Select Location
              </Label>
              <Input
                id="selectLocation"
                name="selectLocation"
                placeholder="Search for location or click on the map below"
                value={searchLocation}
                onFocus={disabledProps ? undefined : () => setShowSuggestions(true)}
                onChange={
                  disabledProps
                    ? () => {}
                    : (e) => {
                        setSearchLocation(e.target.value);
                        setShowSuggestions(true);
                      }
                }
                className="h-auto border-none bg-transparent !px-0 !py-0 py-1 text-base shadow-none !ring-0 !ring-offset-0 !outline-none placeholder:text-[#D9D9D9]"
                onKeyDown={
                  disabledProps
                    ? undefined
                    : (e) => {
                        if (e.key === "Enter") handleSearch();
                      }
                }
                autoComplete="off"
                disabled={disabledProps}
              />
            </div>
          </div>
          {/* Suggestion dropdown */}
          {showSuggestions && suggestions.length > 0 && !disabledProps && (
            <div
              className="absolute right-0 bottom-0 left-0 z-30 mt-1 max-h-60 translate-y-full overflow-y-auto rounded-lg border border-[#D9DFDF] bg-white shadow-lg"
              ref={wrapperRef}
            >
              {suggestions.map((suggestion, idx) => (
                <div
                  key={suggestion.mapbox_id || idx}
                  className="cursor-pointer px-4 py-2 text-sm hover:bg-gray-100"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="font-semibold text-black">
                    {suggestion.name || suggestion.full_address || suggestion.place_formatted}
                  </div>
                  <div className="text-xs text-gray-500">
                    {suggestion.full_address || suggestion.place_formatted || suggestion.name}
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>
        <div
          className={`overflow-hidden rounded-xl border border-[#D9DFDF] bg-white ${disabledProps ? "pointer-events-none opacity-60" : ""}`}
        >
          <div className="relative h-[320px] w-full">
            <MapBoxLocation
              lat={form.location.lat}
              lng={form.location.lng}
              onChange={handleMapChange}
              onAddressChange={handleAddressChange}
              disabled={disabledProps}
            />
          </div>
        </div>
      </div>
      <hr className="my-6 border-[#D9DFDF]" />
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          className={`cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
          onClick={onPrev}
        >
          Previous<span className="max-md:hidden"> : About Property</span>
        </button>
        <div className="flex gap-2">
          {isDraft && (
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-[#00272C] px-6 py-2 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs"
              onClick={handleSaveAsDraft}
              disabled={isLoading}
            >
              {isLoading ? "Saving..." : "Save as draft"}
            </button>
          )}
          <button
            type="button"
            className={`cursor-pointer rounded-xl bg-[#00272C] px-6 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 max-md:text-xs`}
            onClick={handleNext}
          >
            Next: Contacts
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionLocation;
