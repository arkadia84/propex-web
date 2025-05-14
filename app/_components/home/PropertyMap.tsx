"use client";

import React, { useState, useEffect, useRef } from 'react';
import Map, { Marker, Popup, NavigationControl, MapRef } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import PopupCardMap from './PopupCardMap';
import IconResort from '@/app/_assets/svg/IconResort';
import IconHouse from '@/app/_assets/svg/IconHouse';
import IconApartment from '@/app/_assets/svg/IconApartment';
import Lottie from 'lottie-react';
import coinAnimation from '@/app/_assets/lottieJson/coin-animation.json';
import NotifPurchase from './NotifPurchase';
import { sendNotification } from '@/app/_services/property';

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
  type: "resort" | "house" | "apartment"
}

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: number;
  onPropertySelect?: (id: number) => void;
  isMinimized: boolean;
}

const PropertyMap: React.FC<PropertyMapProps> = ({ 
  properties, 
  selectedPropertyId,
  onPropertySelect,
  isMinimized
}) => {
  // State untuk view dan referensi map (sama seperti sebelumnya)
  const [viewState, setViewState] = useState({
    longitude: 115.1889,
    latitude: -8.4095,
    zoom: 11,
    bearing: 0,
    pitch: 0
  });

  const mapRef = useRef<MapRef>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  
  // State untuk notifikasi pembelian
  const [notifications, setNotifications] = useState<PurchaseNotification[]>([]);
  
  // State untuk animasi koin
  const [activeAnimations, setActiveAnimations] = useState<{id: number, coordinates: number[]}[]>([]);
  
  // Token Mapbox
  const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  
  const propertiesRef = useRef<Property[]>(properties);

  useEffect(() => {
    propertiesRef.current = properties;
  }, [properties]);
  
  // Effect untuk resize map
  useEffect(() => {
    if (mapRef.current) {
      setTimeout(() => {
        // @ts-expect-error: Unreachable code error
        mapRef.current.resize();
      }, 100);
    }
  }, [isMinimized]);
  
  // Effect untuk selected property
  useEffect(() => {
    if (selectedPropertyId) {
      const property = properties.find(p => p.id === selectedPropertyId);
      if (property) {
        setSelectedProperty(property);
        if (property.coordinates) {
          setViewState({
            ...viewState,
            longitude: property.coordinates[0],
            latitude: property.coordinates[1],
            zoom: 13
          });
        }
      }
    }
  }, [selectedPropertyId]);

  // Function untuk icon properti
  const typeProperty = (id: number, type: "resort" | "house" | "apartment") => {
    if (type === "resort") {
      return <div className='w-4 h-4'><IconResort color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} /></div>
    } else if (type === "house") {
      return <div className='w-4 h-4'><IconHouse color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} /></div>
    } else {
      return <div className='w-4 h-4'><IconApartment color={id === selectedProperty?.id ? "#FFFFFF" : "#00272C"} /></div>
    }
  };

  // Simulasikan pembelian acak setiap 10 detik
  useEffect(() => {
    const interval = setInterval(() => {
      const currentProperties = propertiesRef.current;
      if (currentProperties.length > 0) {
        // Pilih properti acak untuk dibeli
        const randomPropertyIndex = Math.floor(Math.random() * currentProperties.length);
        const property = currentProperties[randomPropertyIndex];
        
        // Generate pembelian acak
        const tokens = Math.floor(Math.random() * 10) + 1;
        const percentage = (tokens / property.totalTokens * 100).toFixed(2);
        
        // Generate nama pembeli acak
        const buyers = ["John Doe", "Jane Smith", "Alex Johnson", "Maria Garcia", "Sam Lee"];
        const buyer = buyers[Math.floor(Math.random() * buyers.length)];
        
        // Buat notifikasi baru
        const newNotification: PurchaseNotification = {
          id: Date.now().toString(),
          buyer,
          tokens,
          percentage: parseFloat(percentage),
          property: property.title,
          location: property.location,
          propertyId: property.id
        };
        setNotifications(prev => [...prev, newNotification]);

        // Kirim notifikasi ke backend
        sendNotification({
          type: 1,
          data: {
            buyerName: buyer,
            amount: tokens,
            ownership: parseFloat(percentage),
            // propertyId: property.id
            propertyId: 1
          }
        }).then(res => {
          console.log('Notification sent!', res);
        }).catch(err => {
          console.error('Failed to send notification', err);
        });

        // Tambahkan animasi koin
        if (property.coordinates) {
          setActiveAnimations(prev => [...prev, {
            id: property.id,
            coordinates: property.coordinates || [0, 0]
          }]);
          // Hapus animasi setelah 3 detik
          setTimeout(() => {
            setActiveAnimations(prev => prev.filter(a => a.id !== property.id));
          }, 3000);
        }
      }
    }, 10000); // Setiap 10 detik
    return () => clearInterval(interval);
  }, []); // dependency array kosong
  
  // Effect untuk menghapus notifikasi setelah 5 detik
  useEffect(() => {
    if (notifications.length > 0) {
      const timeout = setTimeout(() => {
        setNotifications(prev => prev.slice(1));
      }, 5000);
      
      return () => clearTimeout(timeout);
    }
  }, [notifications]);

  return (
    <div className="relative w-full h-full">
      {/* Notifikasi Pembelian */}
      {notifications.length > 0 && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 w-[80%] max-md:w-[95%] max-w-[550px]">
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
        onMove={evt => setViewState(evt.viewState)}
        mapStyle="mapbox://styles/mapbox/outdoors-v11"
        style={{ width: '100%', height: '100vh' }}
      >
        <NavigationControl position="top-right" />
        
        {properties.map(property => (
          property.coordinates && (
            <Marker 
              key={property.id}
              longitude={property.coordinates[0]}
              latitude={property.coordinates[1]}
              anchor="bottom"
              onClick={e => {
                e.originalEvent.stopPropagation();
                setSelectedProperty(property);
                if (onPropertySelect) {
                  onPropertySelect(property.id);
                }
              }}
              className='!font-openSans !font-semibold'
            >
              <div className={`cursor-pointer transition-all duration-300 ${selectedProperty?.id === property.id ? 'scale-125' : ''}`}>
                {/* Koin animasi jika properti sedang dalam pembelian aktif */}
                {activeAnimations.some(a => a.id === property.id) && (
                  <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-40 h-40 pointer-events-none">
                    <Lottie
                      animationData={coinAnimation}
                      loop={true}
                    />
                  </div>
                )}
                
                {/* Marker properti */}
                <div className={`flex gap-2 items-center justify-center rounded-full shadow-xl py-1 px-2 ${selectedProperty?.id === property.id ? 'bg-[#00272C] text-white' : 'bg-white text-[#00272C] border border-gray-200'}`}>
                  {typeProperty(property.id, property.type)}
                  <span className="text-sm">${property.value.toLocaleString()}</span>
                  {property.status?.icon && (
                    <div className="w-4 h-4">
                      {property.status.icon}
                    </div>
                  )}
                </div>
              </div>
            </Marker>
          )
        ))}

        {selectedProperty && selectedProperty.coordinates && (
          <Popup
            longitude={selectedProperty.coordinates[0]}
            latitude={selectedProperty.coordinates[1]}
            anchor="top"
            onClose={() => setSelectedProperty(null)}
            closeButton={true}
            closeOnClick={false}
            className="custom-popup rounded-xl !max-w-[580px]"
            offset={[0, 15]}
          >
            <PopupCardMap
              property={selectedProperty}
            />
          </Popup>
        )}
      </Map>
    </div>
  );
};

export default PropertyMap;
