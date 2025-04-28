"use client";
import React, { useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import Lottie from "lottie-react";
import markerAnimation from '@/app/_assets/lottieJson/marker-animation.json';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "";

interface MapBoxLocationProps {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
}

const MapBoxLocation: React.FC<MapBoxLocationProps> = ({ lat, lng, onChange }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;
    if (!mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [lng, lat],
        zoom: 12,
      });
      // Update lat/lng when map is moved
      mapRef.current.on('moveend', () => {
        if (!mapRef.current) return;
        const center = mapRef.current.getCenter();
        onChange({ lat: center.lat, lng: center.lng });
      });
    }
    // Cleanup
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Update center when lat/lng changes from outside
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setCenter([lng, lat]);
    }
  }, [lat, lng]);

  return (
    <div className="relative w-full h-[320px] rounded-xl overflow-hidden" style={{ minHeight: 240 }}>
      <div ref={mapContainer} className="absolute inset-0 w-full h-full z-0" />
      {/* Centered Lottie marker */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10" style={{ transform: 'translate(-50%, -100%)' }}>
        <Lottie animationData={markerAnimation} loop={true} style={{ width: 60, height: 60 }} />
      </div>
    </div>
  );
};

export default MapBoxLocation; 