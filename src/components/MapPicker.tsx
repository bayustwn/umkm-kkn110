import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import L from 'leaflet';
import {
  Check,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const MAP_CANVAS_CLASS =
  'z-[1] h-[360px] w-full flex-1 [&_.leaflet-control-attribution]:rounded-tl-lg [&_.leaflet-control-attribution]:bg-white/85 [&_.leaflet-control-attribution]:px-2 [&_.leaflet-control-attribution]:py-0.5 [&_.leaflet-control-attribution]:text-[10px] [&_.leaflet-control-attribution]:leading-[1.4] [&_.leaflet-control-attribution]:text-site-slate [&_.leaflet-control-attribution_a]:font-semibold [&_.leaflet-control-attribution_a]:text-site-blue-600 below-560:h-[300px]';

const DEFAULT_MARKER_ICON = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DEFAULT_MARKER_ICON;

const SITE_MARKER_ICON = L.divIcon({
  className: 'umkm-location-marker',
  html: `<div style="position:relative;width:28px;height:33px;filter:drop-shadow(0 2px 3px color-mix(in oklab, var(--color-site-navy) 35%, transparent));">
    <div style="position:absolute;left:1px;top:0;width:26px;height:26px;border-radius:50% 50% 50% 0;background:var(--color-site-marker);border:2px solid var(--color-site-marker-ring);box-sizing:border-box;transform:rotate(-45deg);"></div>
    <div style="position:absolute;left:10px;top:9px;width:8px;height:8px;border-radius:50%;background:var(--color-site-marker-ring);"></div>
  </div>`,
  iconSize: [28, 33],
  iconAnchor: [14, 32],
});

type MapStyle = 'street' | 'satellite' | 'osm';

const SITE_MAP_STYLE_OPTIONS: { value: MapStyle; label: string; thumbnail: string }[] = [
  {
    value: 'street',
    label: 'Peta',
    thumbnail: '/images/map-peta.png',
  },
  {
    value: 'satellite',
    label: 'Satelit',
    thumbnail: '/images/map-satelit.jpg',
  },
];

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
  mapStyle?: MapStyle;
  variant?: 'default' | 'site';
}

interface SearchResult {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

interface EsriCandidate {
  address?: string;
  location?: {
    x?: number;
    y?: number;
  };
}

interface EsriGeocodeResponse {
  candidates?: EsriCandidate[];
}

async function geocodeAddress(
  query: string,
  center: { lat: number; lng: number },
  signal: AbortSignal,
): Promise<SearchResult[]> {
  const url = new URL(
    'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates',
  );
  url.searchParams.set('f', 'json');
  url.searchParams.set('SingleLine', query);
  url.searchParams.set('maxLocations', '5');
  url.searchParams.set('countryCode', 'IDN');
  url.searchParams.set('outFields', 'PlaceName,Addr_type,City,Region,Country');
  url.searchParams.set('forStorage', 'false');
  url.searchParams.set('location', `${center.lng},${center.lat}`);

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) throw new Error('Geocoding request failed');

  const data = (await response.json()) as EsriGeocodeResponse;
  const seen = new Set<string>();
  const results: SearchResult[] = [];

  for (const candidate of data.candidates ?? []) {
    const label = typeof candidate.address === 'string' ? candidate.address.trim() : '';
    const lng = candidate.location?.x;
    const lat = candidate.location?.y;
    if (
      !label ||
      typeof lat !== 'number' ||
      typeof lng !== 'number' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      continue;
    }

    const key = `${label}-${lat.toFixed(6)}-${lng.toFixed(6)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push({ id: key, label, lat, lng });
  }

  return results;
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
      return L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Tiles © <a href="https://openstreetmap.fr/">OSM France</a>',
        subdomains: 'abc',
        maxZoom: 19,
      });
    case 'street':
    default:
      return L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · <a href="https://openstreetmap.fr/">OSM France</a>',
        subdomains: 'abc',
        maxZoom: 19,
      });
  }
}

export default function MapPicker({
  onLocationSelect,
  initialLat = -7.2591052,
  initialLng = 112.6764528,
  mapStyle = 'street',
  variant = 'default',
}: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  const initialCoordsRef = useRef({ lat: initialLat, lng: initialLng });
  const centerRef = useRef({ lat: initialLat, lng: initialLng });
  const [coordinates, setCoordinates] = useState({ lat: initialLat, lng: initialLng });
  const [currentMapStyle, setCurrentMapStyle] = useState<MapStyle>(mapStyle);
  const [zoomLevel, setZoomLevel] = useState(17);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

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

    const isSite = variant === 'site';
    const { lat, lng } = initialCoordsRef.current;
    const map = L.map(
      container,
      isSite ? { zoomControl: false, minZoom: 5, maxZoom: 19 } : {},
    ).setView([lat, lng], 17);
    mapInstanceRef.current = map;

    const marker = L.marker(
      [lat, lng],
      isSite ? { icon: SITE_MARKER_ICON, draggable: true } : {},
    ).addTo(map);
    markerRef.current = marker;

    map.on('click', (e) => {
      const nextLat = e.latlng.lat;
      const nextLng = e.latlng.lng;
      setCoordinates({ lat: nextLat, lng: nextLng });
      markerRef.current?.setLatLng([nextLat, nextLng]);
      onLocationSelectRef.current(nextLat, nextLng);
    });

    if (isSite) {
      marker.on('dragend', () => {
        const position = marker.getLatLng();
        setCoordinates({ lat: position.lat, lng: position.lng });
        onLocationSelectRef.current(position.lat, position.lng);
      });
      map.on('zoomend', () => setZoomLevel(map.getZoom()));
      map.on('moveend', () => {
        const center = map.getCenter();
        centerRef.current = { lat: center.lat, lng: center.lng };
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      tileLayerRef.current = null;
    };
  }, [variant]);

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

  useEffect(() => {
    if (variant !== 'site') return;

    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === wrapperRef.current);
      window.setTimeout(() => mapInstanceRef.current?.invalidateSize(), 80);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [variant]);

  useEffect(() => {
    if (variant !== 'site') return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [variant]);

  useEffect(() => {
    if (variant !== 'site') return;

    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setSearchResults([]);
      setSearchError('');
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    const timer = window.setTimeout(async () => {
      try {
        const results = await geocodeAddress(trimmed, centerRef.current, controller.signal);
        if (!active) return;
        setSearchResults(results);
        setSearchError(
          results.length === 0 ? 'Lokasi tidak ditemukan. Coba kata kunci lain.' : '',
        );
        setIsSearching(false);
      } catch (error) {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) return;
        setSearchResults([]);
        setSearchError('Gagal mencari lokasi. Periksa koneksi lalu coba lagi.');
        setIsSearching(false);
      }
    }, 400);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery, variant]);

  const applyLocation = (lat: number, lng: number, zoom?: number) => {
    setCoordinates({ lat, lng });
    const marker = markerRef.current;
    const map = mapInstanceRef.current;
    marker?.setLatLng([lat, lng]);
    if (map) {
      if (typeof zoom === 'number') {
        map.setView([lat, lng], zoom);
      } else {
        map.panTo([lat, lng]);
      }
    }
    onLocationSelectRef.current(lat, lng);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setSearchError('');
    setSearchResults([]);
    if (value.trim().length >= 3) {
      setShowSearchResults(true);
      setIsSearching(true);
    } else {
      setShowSearchResults(false);
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSearchError('');
    setShowSearchResults(false);
    setIsSearching(false);
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    setSearchQuery(result.label);
    setSearchResults([]);
    setSearchError('');
    setShowSearchResults(false);
    setIsSearching(false);
    applyLocation(result.lat, result.lng, 17);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (searchResults.length > 0) handleSelectSearchResult(searchResults[0]);
    } else if (event.key === 'Escape') {
      setShowSearchResults(false);
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      toast.error('Browser tidak mendukung fitur lokasi.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        applyLocation(position.coords.latitude, position.coords.longitude, 17);
      },
      () => {
        setIsLocating(false);
        toast.error('Lokasi tidak dapat diakses. Izinkan akses lokasi pada browser.');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  const toggleFullscreen = async () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (!wrapper.requestFullscreen) {
      toast.error('Browser tidak mendukung mode layar penuh.');
      return;
    }
    try {
      if (document.fullscreenElement === wrapper) {
        await document.exitFullscreen();
      } else {
        await wrapper.requestFullscreen();
      }
    } catch {
      toast.error('Gagal mengubah mode layar penuh.');
    }
  };

  if (variant === 'site') {
    const trimmedQuery = searchQuery.trim();
    const showDropdown = showSearchResults && trimmedQuery.length >= 3;

    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 text-sm leading-[1.4] font-bold text-site-navy">
            <MapPin className="h-4 w-4 shrink-0 text-site-blue-500" aria-hidden="true" />
            Titik Lokasi di Peta
          </span>
          <p className="text-[12.5px] leading-[1.5] text-site-slate">
            Cari lokasi, klik peta, atau geser pin untuk menyesuaikan titik lokasi UMKM.
          </p>
        </div>

        <div
          ref={wrapperRef}
          className={`relative isolate overflow-hidden rounded-2xl border border-site-line bg-site-map shadow-[0_18px_40px_-30px_--alpha(var(--color-site-navy)/50%)] ${
            isFullscreen ? 'flex h-full w-full flex-col rounded-none border-0' : ''
          }`}
        >
          <div
            ref={mapRef}
            className={MAP_CANVAS_CLASS}
          />

          <div
            ref={searchContainerRef}
            className="absolute top-3 left-3 z-[1000] w-[min(320px,calc(100%-24px))]"
          >
            <div className="flex items-center gap-2 rounded-full border border-site-navy/5 bg-white px-3.5 py-1.5 shadow-[0_2px_10px_--alpha(var(--color-site-map-control)/30%)]">
              <Search className="h-[18px] w-[18px] shrink-0 text-site-slate" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                onFocus={() => {
                  if (searchQuery.trim().length >= 3) setShowSearchResults(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Telusuri lokasi di peta"
                aria-label="Telusuri lokasi di peta"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] leading-[1.4] text-site-navy outline-none placeholder:text-site-slate"
              />
              {isSearching ? (
                <LoaderCircle
                  className="h-4 w-4 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
                  aria-hidden="true"
                />
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Hapus pencarian lokasi"
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-site-slate transition-colors hover:bg-site-blue-50 hover:text-site-navy focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-site-blue-500"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {showDropdown && (
              <div className="mt-2 overflow-hidden rounded-2xl border border-site-line bg-white shadow-[0_20px_44px_-24px_--alpha(var(--color-site-navy)/50%)]">
                {isSearching ? (
                  <div className="flex items-center gap-2 px-3.5 py-3 text-[12.5px] leading-[1.5] text-site-slate">
                    <LoaderCircle
                      className="h-4 w-4 shrink-0 animate-spin text-site-blue-500 motion-reduce:[animation-duration:2.4s]"
                      aria-hidden="true"
                    />
                    Mencari lokasi...
                  </div>
                ) : searchResults.length > 0 ? (
                  <ul className="max-h-[220px] overflow-y-auto py-1">
                    {searchResults.map((result) => (
                      <li key={result.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSearchResult(result)}
                          className="flex w-full cursor-pointer items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-site-blue-50 focus-visible:bg-site-blue-50 focus-visible:outline-none"
                        >
                          <MapPin
                            className="mt-0.5 h-4 w-4 shrink-0 text-site-blue-500"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 text-[12.5px] leading-[1.45] font-semibold text-site-navy">
                            {result.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-3.5 py-3 text-[12.5px] leading-[1.5] text-site-slate">
                    {searchError || 'Lokasi tidak ditemukan. Coba kata kunci lain.'}
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            className="absolute bottom-8 left-3 z-[1000] flex items-end gap-1.5"
            role="group"
            aria-label="Gaya peta"
          >
            {SITE_MAP_STYLE_OPTIONS.map((option) => {
              const isActive = currentMapStyle === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setCurrentMapStyle(option.value)}
                  aria-pressed={isActive}
                  title={`Tampilan ${option.label}`}
                  className={`relative h-[58px] w-[58px] cursor-pointer overflow-hidden rounded-lg border-2 bg-site-blue-50 shadow-[0_2px_8px_--alpha(var(--color-site-map-control)/35%)] transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500 ${
                    isActive ? 'border-site-blue-500' : 'border-white'
                  }`}
                >
                  <img
                    src={option.thumbnail}
                    alt=""
                    width={58}
                    height={58}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,--alpha(var(--color-black)/62%)_100%)]"
                    aria-hidden="true"
                  />
                  <span className="absolute right-1 bottom-1 left-1 truncate text-left text-[10px] leading-[1.2] font-bold text-white drop-shadow-[0_1px_2px_--alpha(var(--color-black)/60%)]">
                    {option.label}
                  </span>
                  {isActive && (
                    <span
                      className="absolute top-1 right-1 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-site-blue-500 text-white"
                      aria-hidden="true"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="absolute right-3 bottom-8 z-[1000] flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={handleLocate}
              disabled={isLocating}
              aria-label="Gunakan lokasi saya"
              title="Lokasi saya"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-site-navy/5 bg-white text-site-slate shadow-[0_2px_8px_--alpha(var(--color-site-map-control)/30%)] transition-colors hover:text-site-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500 disabled:cursor-wait disabled:opacity-70"
            >
              {isLocating ? (
                <LoaderCircle
                  className="h-[18px] w-[18px] animate-spin motion-reduce:[animation-duration:2.4s]"
                  aria-hidden="true"
                />
              ) : (
                <LocateFixed className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Buka layar penuh'}
              title={isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-site-navy/5 bg-white text-site-slate shadow-[0_2px_8px_--alpha(var(--color-site-map-control)/30%)] transition-colors hover:text-site-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-blue-500"
            >
              {isFullscreen ? (
                <Minimize2 className="h-[17px] w-[17px]" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-[17px] w-[17px]" aria-hidden="true" />
              )}
            </button>

            <div className="flex flex-col overflow-hidden rounded-lg border border-site-navy/5 bg-white shadow-[0_2px_8px_--alpha(var(--color-site-map-control)/30%)]">
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomIn()}
                disabled={zoomLevel >= 19}
                aria-label="Perbesar peta"
                title="Perbesar"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-site-slate transition-colors hover:bg-site-blue-50 hover:text-site-navy focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-site-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <span className="mx-2 h-px bg-site-line" aria-hidden="true" />
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomOut()}
                disabled={zoomLevel <= 5}
                aria-label="Perkecil peta"
                title="Perkecil"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-site-slate transition-colors hover:bg-site-blue-50 hover:text-site-navy focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-site-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-2 gap-2.5 below-560:grid-cols-1"
          aria-live="polite"
        >
          <div className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-site-line bg-site-blue-25 px-3.5 py-[9px]">
            <span className="text-[11px] leading-[1.4] font-bold uppercase tracking-[0.08em] text-site-slate">
              Latitude
            </span>
            <span
              className="text-[13px] leading-[1.4] font-bold tabular-nums text-site-navy"
              data-map-coord="lat"
            >
              {coordinates.lat.toFixed(6)}
            </span>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-site-line bg-site-blue-25 px-3.5 py-[9px]">
            <span className="text-[11px] leading-[1.4] font-bold uppercase tracking-[0.08em] text-site-slate">
              Longitude
            </span>
            <span
              className="text-[13px] leading-[1.4] font-bold tabular-nums text-site-navy"
              data-map-coord="lng"
            >
              {coordinates.lng.toFixed(6)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-4">
        <span className="mb-2 block text-base font-bold text-site-navy">
          Pilih Lokasi di Peta
        </span>
        <div className="mb-2 text-sm leading-relaxed text-site-slate">
          Klik pada peta untuk memilih lokasi UMKM
        </div>

        {/* Map Style Selector */}
        <div className="mt-3 flex gap-2" role="group" aria-label="Gaya peta">
          {(
            [
              { value: 'street', label: 'Street' },
              { value: 'satellite', label: 'Satellite' },
              { value: 'osm', label: 'OSM' },
            ] as const
          ).map((option) => {
            const isActive = currentMapStyle === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setCurrentMapStyle(option.value)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-site-blue-500 text-white'
                    : 'bg-site-blue-50 text-site-ink hover:bg-site-blue-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={mapRef}
        className="h-64 w-full overflow-hidden rounded-xl border border-site-line-strong bg-site-map md:h-80"
        style={{ zIndex: 1 }}
      />

      <div className="mt-3 rounded-xl border border-site-line bg-site-blue-25 p-3 text-sm leading-relaxed text-site-slate">
        <div className="font-semibold text-site-ink">Koordinat yang dipilih:</div>
        <div className="font-mono text-site-navy">Latitude: {coordinates.lat.toFixed(6)}</div>
        <div className="font-mono text-site-navy">Longitude: {coordinates.lng.toFixed(6)}</div>
      </div>
    </div>
  );
}
