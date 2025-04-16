"use client";
import React, { useRef, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import Lottie from "lottie-react";
import markerAnimation from "@/app/_assets/lottieJson/marker-animation.json";
import { createRoot } from "react-dom/client";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "";

interface MapBoxLocationProps {
  lng: number;
  lat: number;
}

const MapBoxLocation: React.FC<MapBoxLocationProps> = ({ lng, lat }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRootRef = useRef<ReturnType<typeof createRoot> | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Inisialisasi map hanya sekali
    if (!mapRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [lng, lat],
        zoom: 12,
      });

      // Buat elemen marker dan render Lottie di dalamnya
      const markerEl = document.createElement("div");
      markerEl.style.width = "60px";
      markerEl.style.height = "60px";
      markerEl.style.position = "relative";
      markerEl.style.transform = "translate(-50%, -100%)";
      markerEl.style.display = "flex";
      markerEl.style.alignItems = "center";
      markerEl.style.justifyContent = "center";
      markerEl.style.pointerEvents = "none"; // agar map tetap bisa di-drag

      // Gunakan createRoot untuk React 18+
      markerRootRef.current = createRoot(markerEl);
      markerRootRef.current.render(
        <div className="w-full h-full pointer-events-none">
          <Lottie animationData={markerAnimation} loop={true} />
        </div>
      );

      // Tambahkan marker ke map
      new mapboxgl.Marker({ element: markerEl, anchor: "bottom" })
        .setLngLat([lng, lat])
        .addTo(mapRef.current);
    }

    // Cleanup
    return () => {
      // if (markerRootRef.current) {
      //   markerRootRef.current?.unmount();
      // }
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [lng, lat]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-[240px] rounded-xl overflow-hidden"
      style={{ minHeight: 240 }}
    />
  );
};

export default MapBoxLocation;
