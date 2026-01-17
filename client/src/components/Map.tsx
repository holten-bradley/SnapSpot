import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons
const clientIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const photographerIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

interface MapProps {
  center: [number, number];
  zoom?: number;
  myLocation?: { lat: number; lng: number };
  photographers?: Array<{ lat: number | null; lng: number | null; user: { firstName: string | null } }>;
  requests?: Array<{ id: number; lat: number; lng: number; status: string }>;
  radius?: number; // in miles
  onRequestSelect?: (id: number) => void;
  className?: string;
}

export function Map({ 
  center, 
  zoom = 13, 
  myLocation, 
  photographers = [], 
  requests = [],
  radius,
  onRequestSelect,
  className 
}: MapProps) {
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    if (map) {
      map.flyTo(center, map.getZoom());
    }
  }, [center, map]);

  const radiusInMeters = radius ? radius * 1609.34 : 0;

  return (
    <div className={`w-full h-full relative z-0 rounded-2xl overflow-hidden shadow-inner ${className}`}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true} 
        className="h-full w-full"
        ref={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" // Light refined map style
        />
        
        {/* My Location */}
        {myLocation && (
          <Marker position={[myLocation.lat, myLocation.lng]} icon={clientIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {/* Radius Circle */}
        {myLocation && radiusInMeters > 0 && (
          <Circle 
            center={[myLocation.lat, myLocation.lng]} 
            radius={radiusInMeters}
            pathOptions={{ color: 'var(--primary)', fillColor: 'var(--primary)', fillOpacity: 0.1 }}
          />
        )}

        {/* Photographers */}
        {photographers.map((p, idx) => (
          p.lat && p.lng ? (
            <Marker key={`photog-${idx}`} position={[p.lat, p.lng]} icon={photographerIcon}>
              <Popup>{p.user.firstName || "Photographer"}</Popup>
            </Marker>
          ) : null
        ))}

        {/* Requests */}
        {requests.map((r) => (
          <Marker 
            key={`req-${r.id}`} 
            position={[r.lat, r.lng]} 
            icon={clientIcon}
            eventHandlers={{
              click: () => onRequestSelect?.(r.id),
            }}
          >
            <Popup>
              <div className="text-center">
                <p className="font-bold mb-1">Request #{r.id}</p>
                <p className="text-xs text-muted-foreground capitalize">{r.status}</p>
                {onRequestSelect && (
                  <button 
                    className="mt-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded"
                    onClick={() => onRequestSelect(r.id)}
                  >
                    View Details
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
