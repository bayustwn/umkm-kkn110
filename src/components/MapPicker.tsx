import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

type MapStyle = 'cartodb' | 'osm' | 'satellite';

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
  mapStyle?: MapStyle;
}

function createTileLayer(style: MapStyle): L.TileLayer {
  switch (style) {
    case 'satellite':
      return L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '© Esri',
          maxZoom: 19,
        },
      );
    case 'osm':
      return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      });
    case 'cartodb':
    default:
      return L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors, © CartoDB',
        subdomains: 'abcd',
        maxZoom: 19,
      });
  }
}

export default function MapPicker({
  onLocationSelect,
  initialLat = -7.2591052,
  initialLng = 112.6764528,
  mapStyle = 'cartodb',
}: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  const initialCoordsRef = useRef({ lat: initialLat, lng: initialLng });
  const [coordinates, setCoordinates] = useState({ lat: initialLat, lng: initialLng });
  const [currentMapStyle, setCurrentMapStyle] = useState<MapStyle>(mapStyle);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    setCurrentMapStyle(mapStyle);
  }, [mapStyle]);

  // Sinkronkan marker ketika koordinat awal berubah (mis. data edit selesai dimuat).
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    if (!Number.isFinite(initialLat) || !Number.isFinite(initialLng)) return;

    const current = marker.getLatLng();
    if (
      Math.abs(current.lat - initialLat) < 1e-9 &&
      Math.abs(current.lng - initialLng) < 1e-9
    ) {
      return;
    }

    marker.setLatLng([initialLat, initialLng]);
    map.setView([initialLat, initialLng]);
    setCoordinates({ lat: initialLat, lng: initialLng });
  }, [initialLat, initialLng]);

  // Inisialisasi map sekali saat komponen mount
  useEffect(() => {
    const container = mapRef.current;
    if (!container || mapInstanceRef.current) return;

    const { lat, lng } = initialCoordsRef.current;
    const map = L.map(container).setView([lat, lng], 17);
    mapInstanceRef.current = map;

    const marker = L.marker([lat, lng]).addTo(map);
    markerRef.current = marker;

    map.on('click', (e) => {
      const nextLat = e.latlng.lat;
      const nextLng = e.latlng.lng;
      setCoordinates({ lat: nextLat, lng: nextLng });
      markerRef.current?.setLatLng([nextLat, nextLng]);
      onLocationSelectRef.current(nextLat, nextLng);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Ganti tile layer ketika pilihan style berubah
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const layer = createTileLayer(currentMapStyle);
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [currentMapStyle]);

  return (
    <div className="w-full">
      <div className="mb-4">
        <label className="block text-xl font-semibold text-black mb-2">Pilih Lokasi di Peta</label>
        <div className="text-sm text-gray-600 mb-2">Klik pada peta untuk memilih lokasi UMKM</div>

        {/* Map Style Selector */}
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => setCurrentMapStyle('cartodb')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              currentMapStyle === 'cartodb'
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Street
          </button>
          <button
            type="button"
            onClick={() => setCurrentMapStyle('satellite')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              currentMapStyle === 'satellite'
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Satellite
          </button>
          <button
            type="button"
            onClick={() => setCurrentMapStyle('osm')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              currentMapStyle === 'osm'
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            OSM
          </button>
        </div>
      </div>

      <div
        ref={mapRef}
        className="w-full h-64 md:h-80 border border-gray-300 rounded-lg"
        style={{ zIndex: 1 }}
      />

      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-600">
          <strong>Koordinat yang dipilih:</strong>
        </div>
        <div className="text-sm font-mono">Latitude: {coordinates.lat.toFixed(6)}</div>
        <div className="text-sm font-mono">Longitude: {coordinates.lng.toFixed(6)}</div>
      </div>
    </div>
  );
}
