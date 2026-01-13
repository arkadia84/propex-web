"use client";

import React, { useState, useEffect, useRef } from "react";
import Map, { Marker, NavigationControl, MapRef } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import PopupCardMap from "./PopupCardMap";
import IconResort from "@/app/_assets/svg/IconResort";
import IconApartment from "@/app/_assets/svg/IconApartment";
import NotifPurchase from "./NotifPurchase";
import { getNotificationSocket } from "@/app/_libs/socketNotification";
import { IResponseSendNotification } from "@/app/_types/property";
import Lottie from "lottie-react";
import coinAnimation from "@/app/_assets/lottieJson/coin-animation.json";
import { FaHotel, FaLandmark, FaShip } from "react-icons/fa";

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
  type: "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land";
  owner: {
    id: number;
    name: string;
    profilePicture: string;
    email: string;
    isPartner: boolean;
  };
}

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: number;
  onPropertySelect?: (id: number) => void;
  isMinimized: boolean;
  setIsHidePropList?: (isHide: boolean) => void;
  fitToAll?: boolean;
}
const ALL_COUNTRIES_BOUNDS: [[number, number], [number, number]] = [
  [100.0, 5.0], // SW: west Thailand, south Indonesia
  [105.0, 10.0], // NE: east Indonesia, north Thailand
];

const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  selectedPropertyId,
  onPropertySelect,
  isMinimized,
  setIsHidePropList,
  fitToAll = false,
}) => {
  // State untuk view dan referensi map (sama seperti sebelumnya)
  const [viewState, setViewState] = useState({
    longitude: 115.1889,
    latitude: -8.4095,
    zoom: 11,
    bearing: 0,
    pitch: 0,
  });

  const mapRef = useRef<MapRef>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // State untuk notifikasi pembelian
  const [notifications, setNotifications] = useState<PurchaseNotification[]>([]);

  const [activeAnimations, setActiveAnimations] = useState<{ id: number; coordinates: number[] }[]>(
    []
  );

  const [map, setMap] = useState<MapRef | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Token Mapbox
  const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

  const propertiesRef = useRef<Property[]>(properties);

  useEffect(() => {
    propertiesRef.current = properties;
  }, [properties]);

  // Auto-fit map to show the densest cluster of properties (ignore outliers)
  useEffect(() => {
    if (!properties || properties.length === 0) return;
    const coords = properties
      .map((p) => p.coordinates)
      .filter((c): c is [number, number] => Array.isArray(c) && c.length === 2);
    if (coords.length === 0) return;
    if (fitToAll && mapRef.current) {
      mapRef.current.fitBounds(ALL_COUNTRIES_BOUNDS, {
        padding: 80,
        duration: 900,
        maxZoom: 5, // keep it zoomed-out enough
      });
      return;
    }

    if (coords.length === 1) {
      setViewState((prev) => ({
        ...prev,
        longitude: coords[0][0],
        latitude: coords[0][1],
        zoom: 13,
      }));
      return;
    }
    // --- Clustering by radius (50km) ---
    const R = 6371; // Earth radius in km
    function haversine([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]) {
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }
    const threshold = 50; // km
    let bestCluster: [number, number][] = [];
    coords.forEach((coord) => {
      const cluster = coords.filter((c) => haversine(coord, c) <= threshold);
      if (cluster.length > bestCluster.length) {
        bestCluster = cluster;
      }
    });
    if (bestCluster.length === 1) {
      setViewState((prev) => ({
        ...prev,
        longitude: bestCluster[0][0],
        latitude: bestCluster[0][1],
        zoom: 13,
      }));
      return;
    }
    // Fit to bounding box of best cluster
    const lons = bestCluster.map((c) => c[0]);
    const lats = bestCluster.map((c) => c[1]);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const centerLon = (minLon + maxLon) / 2;
    const centerLat = (minLat + maxLat) / 2;
    // Simple fit bounds zoom calculation (approximate)
    const WORLD_DIM = { height: 512, width: 512 };
    const ZOOM_MAX = 16;
    const MIN_ZOOM = 13;
    function lngLatToWorld([lng, lat]: [number, number]) {
      const sin = Math.sin((lat * Math.PI) / 180);
      return [
        ((lng + 180) / 360) * WORLD_DIM.width,
        (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * WORLD_DIM.height,
      ];
    }
    const nw = lngLatToWorld([minLon, maxLat]);
    const se = lngLatToWorld([maxLon, minLat]);
    const dx = Math.abs(se[0] - nw[0]);
    const dy = Math.abs(se[1] - nw[1]);
    const padding = 40; // px
    const mapWidth = window.innerWidth - padding * 2;
    const mapHeight = window.innerHeight - padding * 2;
    function getZoom(mapPx: number, worldPx: number, fraction: number) {
      return Math.floor(Math.log2(mapPx / worldPx / fraction));
    }
    const zoomX = getZoom(mapWidth, dx, 1);
    const zoomY = getZoom(mapHeight, dy, 1);
    const zoom = Math.min(zoomX, zoomY, ZOOM_MAX);
    const finalZoom = zoom > MIN_ZOOM ? MIN_ZOOM : zoom;
    setViewState((prev) => ({
      ...prev,
      longitude: centerLon,
      latitude: centerLat,
      zoom: isFinite(finalZoom) ? finalZoom : MIN_ZOOM,
    }));
  }, [properties, fitToAll]);

  // Effect untuk resize map
  // useEffect(() => {
  //   if (map) {
  //     console.log(map, "ini map")
  //     setTimeout(() => {
  //       // @ts-expect-error: Unreachable code error
  //       mapRef.current.resize();
  //     }, 200);
  //   }
  // }, [isMinimized, map]);

  // Effect untuk selected property
  useEffect(() => {
    if (selectedPropertyId) {
      const property = properties.find((p) => p.id === selectedPropertyId);
      if (property) {
        setSelectedProperty(property);
        // Hapus update viewState agar map tidak zoom/move
        // if (property.coordinates) {
        //   setViewState({
        //     ...viewState,
        //     longitude: property.coordinates[0],
        //     latitude: property.coordinates[1],
        //     zoom: 13
        //   });
        // }
      }
    }
  }, [selectedPropertyId]);

  // Tambahkan socket notification
  useEffect(() => {
    const socket = getNotificationSocket();
    if (!socket) return;
    const handler = (data: { type: number; data: IResponseSendNotification }) => {
      setNotifications((prev) => [
        {
          id: Date.now().toString(),
          buyer: data.data.buyerName,
          tokens: data.data.amount,
          percentage: data.data.ownership,
          property: data.data.property.name,
          location: data.data.property.city?.name || "",
          propertyId: data.data.property.id,
        },
        ...prev,
      ]);
      // Aktifkan animasi koin jika propertyId dan koordinat valid
      const propertyId = data.data.property.id;
      const p = data.data.property;

      // Always make it number[] (never undefined)
      const coordinates: number[] =
        typeof p?.long === "number" && typeof p?.lat === "number" ? [p.long, p.lat] : [];

      // Only animate if coordinates are valid
      if (propertyId && coordinates.length === 2) {
        setActiveAnimations((prev) => [...prev, { id: propertyId, coordinates }]);

        setTimeout(() => {
          setActiveAnimations((prev) => prev.filter((a) => a.id !== propertyId));
        }, 3000);
      }
    };
    socket.on("notification", handler);
    return () => {
      socket.off("notification", handler);
    };
  }, []);

  // Function untuk icon properti
  const typeProperty = (id: number, type: "Villa" | "Apartment" | "Hotel" | "Yacht" | "Land") => {
    if (type === "Villa") {
      return (
        <div className="h-4 w-4">
          <IconResort color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} />
        </div>
      );
    } else if (type === "Apartment") {
      return (
        <div className="h-4 w-4">
          <IconApartment color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} />
        </div>
      );
    } else if (type === "Hotel") {
      return (
        <div className="h-4 w-4">
          <FaHotel color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} />
        </div>
      );
    } else if (type === "Yacht") {
      return (
        <div className="h-4 w-4">
          <FaShip color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} />
        </div>
      );
    } else {
      return (
        <div className="h-4 w-4">
          <FaLandmark color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} />
        </div>
      );
    }
  };

  // Simulasikan pembelian acak setiap 10 detik
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     const currentProperties = propertiesRef.current;
  //     if (currentProperties.length > 0) {
  //       // Pilih properti acak untuk dibeli
  //       const randomPropertyIndex = Math.floor(Math.random() * currentProperties.length);
  //       const property = currentProperties[randomPropertyIndex];

  //       // Generate pembelian acak
  //       const tokens = Math.floor(Math.random() * 10) + 1;
  //       const percentage = (tokens / property.totalTokens * 100).toFixed(2);

  //       // Generate nama pembeli acak
  //       const buyers = ["John Doe", "Jane Smith", "Alex Johnson", "Maria Garcia", "Sam Lee"];
  //       const buyer = buyers[Math.floor(Math.random() * buyers.length)];

  //       // Buat notifikasi baru
  //       const newNotification: PurchaseNotification = {
  //         id: Date.now().toString(),
  //         buyer,
  //         tokens,
  //         percentage: parseFloat(percentage),
  //         property: property.title,
  //         location: property.location,
  //         propertyId: property.id
  //       };
  //       setNotifications(prev => [...prev, newNotification]);

  //       // Kirim notifikasi ke backend
  //       // sendNotification({
  //       //   type: 1,
  //       //   data: {
  //       //     buyerName: buyer,
  //       //     amount: tokens,
  //       //     ownership: parseFloat(percentage),
  //       //     // propertyId: property.id
  //       //     propertyId: 1
  //       //   }
  //       // }).then(res => {
  //       //   console.log('Notification sent!', res);
  //       // }).catch(err => {
  //       //   console.error('Failed to send notification', err);
  //       // });

  //       // Tambahkan animasi koin
  //       if (property.coordinates) {
  //         setActiveAnimations(prev => [...prev, {
  //           id: property.id,
  //           coordinates: property.coordinates || [0, 0]
  //         }]);
  //         // Hapus animasi setelah 3 detik
  //         setTimeout(() => {
  //           setActiveAnimations(prev => prev.filter(a => a.id !== property.id));
  //         }, 3000);
  //       }
  //     }
  //   }, 10000); // Setiap 10 detik
  //   return () => clearInterval(interval);
  // }, []); // dependency array kosong

  // Effect untuk menghapus notifikasi setelah 5 detik
  useEffect(() => {
    if (notifications.length > 0) {
      const timeout = setTimeout(() => {
        setNotifications((prev) => prev.slice(1));
      }, 5000);

      return () => clearTimeout(timeout);
    }
  }, [notifications]);

  // Effect untuk resize map ketika isMinimized berubah
  useEffect(() => {
    if (!map) return;
    
    // Delay untuk memastikan transition selesai (500ms sesuai dengan duration transition)
    const timeoutId = setTimeout(() => {
      if (map) {
        map.resize();
      }
    }, 550);

    return () => clearTimeout(timeoutId);
  }, [isMinimized, map]);

  // ResizeObserver untuk auto-resize mapbox
  useEffect(() => {
    if (!map || !containerRef.current) return;

    // ResizeObserver untuk window resize
    const observer = new window.ResizeObserver(() => {
      setTimeout(() => {
        if (map) map?.resize();
      }, 50);
    });
    observer.observe(containerRef.current);

    // Event transitionend untuk grid minimize/maximize
    const handleTransitionEnd = () => {
      setTimeout(() => {
        if (map) map?.resize();
      }, 50);
    };
    const node = containerRef.current;
    node.addEventListener("transitionend", handleTransitionEnd);

    return () => {
      observer.disconnect();
      node.removeEventListener("transitionend", handleTransitionEnd);
    };
  }, [map]);

  return (
    <div
      ref={containerRef}
      className={`container-map-box relative w-full h-full ${isMinimized ? "is-minimized" : ""}`}
    >
      {/* Notifikasi Pembelian */}
      {notifications.length > 0 && (
        <div className="absolute top-4 left-1/2 z-20 w-[80%] max-w-[550px] -translate-x-1/2 transform max-md:w-[95%]">
          {notifications.map((notification, index) => (
            <NotifPurchase
              notification={notification}
              key={index}
              onPropertySelect={onPropertySelect}
            />
          ))}
        </div>
      )}

      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_TOKEN}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        onLoad={(e) => setMap(e.target as unknown as MapRef)}
        mapStyle="mapbox://styles/mapbox/outdoors-v11"
        style={{ width: "100%", height: "100%" }}
        onClick={() => {
          setSelectedProperty(null);
          setIsHidePropList?.(false);
        }}
      >
        <NavigationControl position="top-right" />

        {/* Render all non-selected markers first */}
        {properties.map(
          (property) =>
            property.coordinates &&
            property.id !== selectedProperty?.id && (
              <Marker
                key={property.id}
                longitude={property.coordinates[0]}
                latitude={property.coordinates[1]}
                anchor="bottom"
                onClick={(e) => {
                  e.originalEvent.stopPropagation();
                  setSelectedProperty(property);
                  setIsHidePropList?.(true);
                  if (onPropertySelect) {
                    onPropertySelect(property.id);
                  }
                }}
                className="!font-openSans !font-semibold"
              >
                <div className={`cursor-pointer transition-all duration-300`}>
                  {/* Koin animasi jika properti sedang dalam pembelian aktif */}
                  {activeAnimations.some((a) => a.id === property.id) && (
                    <div className="pointer-events-none absolute bottom-10 left-1/2 h-40 w-40 -translate-x-1/2 transform">
                      <Lottie animationData={coinAnimation} loop={true} />
                    </div>
                  )}

                  {/* Marker properti */}
                  <div
                    className={`flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-2 py-1 text-foreground shadow-xl`}
                  >
                    {typeProperty(property.id, property.type)}
                    <span className="text-sm">${property.value.toLocaleString()}</span>
                    {property.status?.icon && <div className="h-4 w-4">{property.status.icon}</div>}
                  </div>
                </div>
              </Marker>
            )
        )}

        {/* Render selected marker last, so it's always on top */}
        {selectedProperty && selectedProperty.coordinates && (
          <Marker
            key={selectedProperty.id}
            longitude={selectedProperty.coordinates[0]}
            latitude={selectedProperty.coordinates[1]}
            anchor="bottom"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              // Do nothing, already selected
            }}
            className="!font-openSans !font-semibold"
          >
            <div className={`z-50 scale-125 cursor-pointer transition-all duration-300`}>
              {/* Koin animasi jika properti sedang dalam pembelian aktif */}
              {activeAnimations.some((a) => a.id === selectedProperty.id) && (
                <div className="pointer-events-none absolute bottom-10 left-1/2 h-40 w-40 -translate-x-1/2 transform">
                  <Lottie animationData={coinAnimation} loop={true} />
                </div>
              )}

              {/* Marker properti */}
              <div
                className={`flex items-center justify-center gap-2 rounded-full bg-primary px-2 py-1 text-white shadow-xl`}
              >
                {typeProperty(selectedProperty.id, selectedProperty.type)}
                <span className="text-sm">${selectedProperty.value.toLocaleString()}</span>
                {selectedProperty.status?.icon && (
                  <div className="h-4 w-4">{selectedProperty.status.icon}</div>
                )}
              </div>
            </div>
          </Marker>
        )}
      </Map>
      {/* Card property fix di bawah map */}
      {selectedProperty && (
        <div
          className={`absolute ${!isMinimized ? "right-0 bottom-0 left-0" : "bottom-0 left-1/2 -translate-x-1/2 transform"} pointer-events-none z-30 flex justify-center px-4 pb-4`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`w-full ${isMinimized ? "" : "max-w-[500px]"} pointer-events-auto`}>
            <PopupCardMap
              onClose={() => {
                setSelectedProperty(null);
                setIsHidePropList?.(false);
              }}
              property={selectedProperty}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyMap;
