"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import Map, {
  Marker,
  Popup,
  NavigationControl,
  MapRef,
  ViewStateChangeEvent,
} from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import PopupCardMap from "./PopupCardMap";
import IconResort from "@/app/_assets/svg/IconResort";
import IconHouse from "@/app/_assets/svg/IconHouse";
import IconApartment from "@/app/_assets/svg/IconApartment";
import Lottie from "lottie-react";
import coinAnimation from "@/app/_assets/lottieJson/coin-animation.json";
import NotifPurchase from "./NotifPurchase";

// Interface untuk notifikasi pembelian

interface PurchaseNotification {
  id: string;
  buyer: string;
  tokens: number;
  percentage: number;
  property: string;
  location: string;
  propertyId: number;
}

// Definisikan interface untuk properti (sama seperti sebelumnya)
interface PropertyStatus {
  title: string;
  icon?: React.ReactNode;
}

interface Property {
  id: number;
  title: string;
  location: string;
  ownership: string;
  pricePerToken: number;
  value: number;
  soldPercentage: number;
  minToken: number;
  status: PropertyStatus;
  image: string[];
  avatars: string[];
  extraBuyers: number;
  coordinates?: number[]; // [longitude, latitude]
  soldAmount: number;
  totalTokens: number;
  type: "resort" | "house" | "apartment";
}

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: number;
  onPropertySelect?: (id: number) => void;
  isMinimized: boolean;
}

// ===== Constants (avoid recreating per render) =====

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
const POPUP_OFFSET: [number, number] = [0, 15];
const RANDOM_PURCHASE_INTERVAL_MS = 10_000;
const COIN_ANIMATION_LIFETIME_MS = 3_000;
const NOTIFICATION_LIFETIME_MS = 5_000;

const RANDOM_BUYERS = [
  "John Doe",
  "Jane Smith",
  "Alex Johnson",
  "Maria Garcia",
  "Sam Lee",
];

// ===== Component =====

const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  selectedPropertyId,
  onPropertySelect,
  isMinimized,
}) => {
  const [viewState, setViewState] = useState(() => ({
    longitude: 115.1889,
    latitude: -8.4095,
    zoom: 11,
    bearing: 0,
    pitch: 0,
  }));

  const mapRef = useRef<MapRef | null>(null);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  // State untuk notifikasi pembelian
  const [notifications, setNotifications] = useState<PurchaseNotification[]>(
    []
  );
  // State untuk animasi koin
  const [activeAnimations, setActiveAnimations] = useState<
    { id: number; coordinates: number[] }[]
  >([]);

  const propertiesRef = useRef<Property[]>(properties);
  useEffect(() => {
    propertiesRef.current = properties;
  }, [properties]);

  useEffect(() => {
    if (!mapRef.current) return;
    const id = window.setTimeout(() => {
      mapRef.current?.resize();
    }, 100);

    return () => window.clearTimeout(id);
  }, [isMinimized]);

  useEffect(() => {
    if (!selectedPropertyId) return;

    const property = propertiesRef.current.find(
      (p) => p.id === selectedPropertyId
    );
    if (!property) return;

    setSelectedProperty(property);

    if (property.coordinates) {
      const [lng, lat] = property.coordinates;
      setViewState((prev) => ({
        ...prev,
        longitude: lng,
        latitude: lat,
        zoom: 13,
      }));
    }
  }, [selectedPropertyId]);

  const renderTypeIcon = useCallback(
    (id: number, type: "resort" | "house" | "apartment") => {
      const color = id === selectedProperty?.id ? "#FFFFFF" : "#00272C";

      if (type === "resort") {
        return (
          <div className="h-4 w-4">
            <IconResort color={color} />
          </div>
        );
      }
      if (type === "house") {
        return (
          <div className="h-4 w-4">
            <IconHouse color={color} />
          </div>
        );
      }
      return (
        <div className="h-4 w-4">
          <IconApartment color={color} />
        </div>
      );
    },
    [selectedProperty?.id]
  );

  useEffect(() => {
    if (!propertiesRef.current.length) return;

    const intervalId = window.setInterval(() => {
      const list = propertiesRef.current;
      if (!list.length) return;

      const randomIndex = Math.floor(Math.random() * list.length);
      const property = list[randomIndex];

      const tokens = Math.floor(Math.random() * 10) + 1;
      const percentage = ((tokens / property.totalTokens) * 100).toFixed(2);
      const buyer =
        RANDOM_BUYERS[Math.floor(Math.random() * RANDOM_BUYERS.length)];

      const newNotification: PurchaseNotification = {
        id: Date.now().toString(),
        buyer,
        tokens,
        percentage: parseFloat(percentage),
        property: property.title,
        location: property.location,
        propertyId: property.id,
      };

      // Tambahkan ke daftar notifikasi
      setNotifications((prev) => [...prev, newNotification]);

      // Tambahkan animasi koin
      if (property.coordinates) {
        setActiveAnimations((prev) => [
          ...prev,
          {
            id: property.id,
            coordinates: property.coordinates || [0, 0],
          },
        ]);

        // Hapus animasi setelah 3 detik
        setTimeout(() => {
          setActiveAnimations((prev) =>
            prev.filter((a) => a.id !== property.id)
          );
        }, COIN_ANIMATION_LIFETIME_MS);
      }
    }, RANDOM_PURCHASE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!notifications.length) return;

    const timeoutId = window.setTimeout(() => {
      setNotifications((prev) => prev.slice(1));
    }, NOTIFICATION_LIFETIME_MS);

    return () => window.clearTimeout(timeoutId);
  }, [notifications[0]?.id, notifications.length]);

  const handleMove = useCallback(
    (evt: ViewStateChangeEvent) => {
      setViewState(evt.viewState);
    },
    [setViewState]
  );

  const propertiesWithCoords = useMemo(
    () => properties.filter((p) => p.coordinates),
    [properties]
  );

  const isAnimationActive = useCallback(
    (propertyId: number) =>
      activeAnimations.some((animation) => animation.id === propertyId),
    [activeAnimations]
  );

  return (
    <div className="relative h-full w-full">
      {/* Purchase Notifications */}
      {notifications.length > 0 && (
        <div className="absolute left-1/2 top-4 z-20 w-[80%] max-w-[550px] -translate-x-1/2 max-md:w-[95%]">
          {notifications.map((notification) => (
            <NotifPurchase
              notification={notification}
              key={notification.id}
              onPropertySelect={onPropertySelect}
            />
          ))}
        </div>
      )}

      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_TOKEN}
        {...viewState}
        onMove={handleMove}
        mapStyle="mapbox://styles/mapbox/outdoors-v11"
        style={{ width: "100%", height: "100vh" }}
      >
        <NavigationControl position="top-right" />

        {propertiesWithCoords.map((property) => {
          const [lng, lat] = property.coordinates as [number, number];
          const isSelected = selectedProperty?.id === property.id;

          return (
            <Marker
              key={property.id}
              longitude={lng}
              latitude={lat}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelectedProperty(property);
                if (onPropertySelect) {
                  onPropertySelect(property.id);
                }
              }}
              className="font-openSans-semibold"
            >
              <div
                className={`cursor-pointer transition-all duration-300 ${
                  isSelected ? "scale-125" : ""
                }`}
              >
                {isAnimationActive(property.id) && (
                  <div className="pointer-events-none absolute bottom-10 left-1/2 h-40 w-40 -translate-x-1/2">
                    <Lottie animationData={coinAnimation} loop />
                  </div>
                )}

                <div
                  className={`flex items-center justify-center gap-2 rounded-full py-1 px-2 shadow-xl ${
                    isSelected
                      ? "bg-[#00272C] text-white"
                      : "border border-gray-200 bg-white text-[#00272C]"
                  }`}
                >
                  {renderTypeIcon(property.id, property.type)}
                  <span className="text-sm">
                    ${property.value.toLocaleString()}
                  </span>
                  {property.status?.icon && (
                    <div className="h-4 w-4">{property.status.icon}</div>
                  )}
                </div>
              </div>
            </Marker>
          );
        })}

        {selectedProperty && selectedProperty.coordinates && (
          <Popup
            longitude={selectedProperty.coordinates[0]}
            latitude={selectedProperty.coordinates[1]}
            anchor="top"
            onClose={() => setSelectedProperty(null)}
            closeButton
            closeOnClick={false}
            className="custom-popup rounded-xl !max-w-[580px]"
            offset={POPUP_OFFSET}
          >
            <PopupCardMap property={selectedProperty} />
          </Popup>
        )}
      </Map>
    </div>
  );
};

export default PropertyMap;
