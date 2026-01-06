"use client";
import React, { useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import Lottie from "lottie-react";
import markerAnimation from "@/app/_assets/lottieJson/marker-animation.json";
import { createRoot } from "react-dom/client";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "";

interface MapBoxLocationProps {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
  onAddressChange?: (address: string) => void;
  disabled?: boolean;
}

const MapBoxLocation: React.FC<MapBoxLocationProps> = ({
  lat,
  lng,
  onChange,
  onAddressChange,
  disabled = false,
}) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const lottieDivRef = useRef<HTMLDivElement | null>(null);
  const isInitialMount = useRef(true);

  // Initialize map and marker
  useEffect(() => {
    if (!mapContainer.current) return;
    if (!mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [lng, lat],
        zoom: 12,
        interactive: !disabled, // Disable map interactions if disabled
        fitBoundsOptions: {
          padding: 0,
        },
      });

      // Ensure map resizes to container
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.resize();
        }
      }, 100);

      // Create a div for Lottie
      const lottieDiv = document.createElement("div");
      lottieDiv.style.width = "60px";
      lottieDiv.style.height = "60px";
      lottieDiv.style.display = "flex";
      lottieDiv.style.alignItems = "center";
      lottieDiv.style.justifyContent = "center";
      lottieDiv.style.pointerEvents = "none";
      lottieDivRef.current = lottieDiv;

      // Render Lottie animation into the div
      const root = createRoot(lottieDiv);
      root.render(
        <Lottie animationData={markerAnimation} loop={true} style={{ width: 60, height: 60 }} />
      );

      // Add marker at (lng, lat) with Lottie element
      markerRef.current = new mapboxgl.Marker({ element: lottieDiv, draggable: false })
        .setLngLat([lng, lat])
        .addTo(mapRef.current);

      // Only update lat/lng when map is dragged, not zoomed
      mapRef.current.on("dragend", async () => {
        if (!mapRef.current || disabled) return;
        const center = mapRef.current.getCenter();
        markerRef.current?.setLngLat([center.lng, center.lat]);
        onChange({ lat: center.lat, lng: center.lng });

        // Reverse geocoding to get address
        try {
          const response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${center.lng},${center.lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}&language=id`
          );
          const data = await response.json();
          if (data.features && data.features.length > 0) {
            const mainFeature = data.features[0];
            const city =
              data.features.find((f: { place_type: string[] }) => f.place_type.includes("place"))
                ?.text || "";
            const country =
              data.features.find((f: { place_type: string[] }) => f.place_type.includes("country"))
                ?.text || "";
            const subdistrict = data.features.find((f: { place_type: string[] }) =>
              f.place_type.includes("locality")
            )?.text;
            const region = data.features.find(
              (f: { place_type: string[] }) =>
                f.place_type.includes("region") || f.place_type.includes("state")
            )?.text;
            const addressParts = [mainFeature.text, subdistrict, city, region, country].filter(
              Boolean
            );
            const address = addressParts.join(", ");
            onAddressChange?.(address);
          }
        } catch (error) {}
      });

      // Add resize observer to handle container size changes
      const resizeObserver = new ResizeObserver(() => {
        if (mapRef.current) {
          mapRef.current.resize();
        }
      });

      if (mapContainer.current) {
        resizeObserver.observe(mapContainer.current);
      }

      // Store resize observer for cleanup
      (mapRef.current as any)._resizeObserver = resizeObserver;
    }
    // Cleanup
    return () => {
      if (mapRef.current && (mapRef.current as any)._resizeObserver) {
        (mapRef.current as any)._resizeObserver.disconnect();
      }
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      lottieDivRef.current = null;
    };
  }, [disabled]);

  // Update center and marker when lat/lng changes from outside
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    mapRef.current.setCenter([lng, lat]);
    markerRef.current.setLngLat([lng, lat]);
  }, [lat, lng]);

  return (
    <div
      className={`relative h-full w-full ${disabled ? "pointer-events-none opacity-60" : ""}`}
      style={{ minHeight: 240, width: "100%" }}
    >
      <div ref={mapContainer} className="h-full w-full" style={{ width: "100%", height: "100%" }} />
      {/* Marker is now a real Mapbox marker with Lottie animation */}
    </div>
  );
};

export default MapBoxLocation;
