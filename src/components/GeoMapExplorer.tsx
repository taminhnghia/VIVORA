import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Crosshair, MapPin, ShieldCheck } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import {
  ADMIN_GEO_VERSION,
  deterministicBranchCoord,
  haversineKm,
  isValidCoordinate,
  resolveMarketByCity,
  VN_GEO_MARKETS,
} from '../shared/geoData.ts';

import type { ServiceItem } from '../shared/types.ts';

interface MapBranchItem {
  orgId: string;
  orgName: string;
  city: string;
  district: string;
  verified: boolean;
  regulated: boolean;
  minPriceVnd: number;
  service: ServiceItem | null;
  serviceName: string;
  lat: number;
  lng: number;
  distanceKm: number | null;
}

export const GeoMapExplorer: React.FC<{ onSelectOrg?: (orgId: string) => void }> = ({ onSelectOrg }) => {
  const { locale, publicData, openBooking, openProviderProfile } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(true);

  const items = useMemo<MapBranchItem[]>(() => {
    const orgs = publicData?.organizations ?? [];
    const services = publicData?.services ?? [];
    return orgs
      .map((org) => {
        const orgSvcs = services.filter((s) => s.organizationId === org.id);
        const firstBookable = orgSvcs.find((s) => !s.regulated) || orgSvcs[0];
        const coord = deterministicBranchCoord(org.city, org.id);
        const dist = userPos && isValidCoordinate(userPos.lat, userPos.lng)
          ? haversineKm(userPos.lat, userPos.lng, coord.lat, coord.lng)
          : null;
        return {
          orgId: org.id,
          orgName: org.name,
          city: org.city,
          district: org.district,
          verified: org.verificationStatus === 'verified',
          regulated: orgSvcs.length > 0 && orgSvcs.every((s) => s.regulated),
          minPriceVnd: firstBookable?.priceVnd ?? 0,
          service: firstBookable ?? null,
          serviceName: firstBookable?.name[locale] ?? org.name,
          lat: coord.lat,
          lng: coord.lng,
          distanceKm: dist,
        };
      })
      .filter((item) => {
        if (selectedCity !== 'all' && item.city !== selectedCity) return false;
        if (onlyVerified && !item.verified) return false;
        if (userPos && item.distanceKm !== null && item.distanceKm > radiusKm) return false;
        return true;
      });
  }, [publicData, locale, selectedCity, onlyVerified, userPos, radiusKm]);

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation unavailable in this browser.');
      return;
    }
    setGeoStatus('Requesting location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus(`Located (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`);
        mapRef.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 12 });
      },
      () => {
        setGeoStatus('Location permission denied — use manual city filter.');
      },
      { timeout: 6000 }
    );
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    try {
      const centerMarket = VN_GEO_MARKETS[0];
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [
            {
              id: 'osm-tiles',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        },
        center: [centerMarket.lng, centerMarket.lat],
        zoom: 11,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      map.on('error', () => {
        setMapError('Map tile provider unreachable — interactive list remains fully active.');
      });
      mapRef.current = map;
    } catch {
      setMapError('WebGL map renderer unavailable in this environment — using synchronized directory list.');
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    for (const item of items) {
      if (!isValidCoordinate(item.lat, item.lng)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'px-2 py-1 rounded-md text-[11px] font-semibold font-mono border shadow-sm cursor-pointer whitespace-nowrap ' +
        (item.orgId === selectedOrgId
          ? 'bg-[#D8B784] text-[#111715] border-[#222D2A]'
          : item.regulated
            ? 'bg-[#9B3030] text-white border-[#9B3030]'
            : 'bg-[#164B43] text-[#F8F5ED] border-[#164B43]');
      btn.textContent = item.minPriceVnd > 0 ? `${Math.round(item.minPriceVnd / 1000)}k` : item.orgName.slice(0, 6);
      btn.addEventListener('click', () => {
        setSelectedOrgId(item.orgId);
        onSelectOrg?.(item.orgId);
      });

      const marker = new maplibregl.Marker({ element: btn })
        .setLngLat([item.lng, item.lat])
        .addTo(map);
      markersRef.current.push(marker);
    }

    if (selectedCity !== 'all') {
      const m = resolveMarketByCity(selectedCity);
      map.flyTo({ center: [m.lng, m.lat], zoom: 11.5 });
    }
  }, [items, selectedOrgId, selectedCity, onSelectOrg]);

  return (
    <section className="border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#18201E]">
      {/* Controls Bar */}
      <div className="px-4 py-3 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#164B43] dark:text-[#8EAEA0]">
            <MapPin className="w-4 h-4" />
            GEO Map ({ADMIN_GEO_VERSION})
          </span>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            aria-label="Filter by city"
            className="px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715] cursor-pointer"
          >
            <option value="all">All Markets (8 Cities)</option>
            {VN_GEO_MARKETS.map((m) => (
              <option key={m.code} value={m.city}>
                {m.name[locale] || m.city}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="accent-[#164B43]"
            />
            Verified Only
          </label>
          <label className="inline-flex items-center gap-1.5 text-[#53615D] dark:text-[#B5C1BC]">
            <span>Radius:</span>
            <input
              type="range"
              min={5}
              max={40}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-20 accent-[#164B43]"
            />
            <span className="font-mono w-10">{radiusKm}km</span>
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {geoStatus && <span className="text-[11px] text-[#6F7D79]">{geoStatus}</span>}
          <button
            onClick={handleRequestGeolocation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" />
            Near Me
          </button>
          <button
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="lg:hidden px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer"
          >
            {mobileSheetOpen ? 'Hide List' : `Show List (${items.length})`}
          </button>
        </div>
      </div>

      {/* Desktop Split-Screen / Mobile Stacked Map + Bottom Sheet */}
      <div className="grid lg:grid-cols-12 min-h-[380px]">
        <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-[420px] bg-[#EFEBE1] dark:bg-[#111715]">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          {mapError && (
            <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-md bg-[#F8F5ED]/95 dark:bg-[#18201E]/95 border border-[#D8B784] text-[11px] text-[#222D2A] dark:text-[#EDEAE2]">
              {mapError}
            </div>
          )}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#FFFFFF]/90 dark:bg-[#111715]/90 border border-[#222D2A]/10 text-[10px] text-[#53615D] dark:text-[#B5C1BC]">
            Synthetic demo coordinates · not real operating addresses
          </div>
        </div>

        <div
          className={`lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#222D2A]/10 dark:border-[#EDEAE2]/10 max-h-[420px] overflow-y-auto divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6 ${
            mobileSheetOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {items.length === 0 ? (
            <div className="p-6 text-xs text-[#6F7D79] text-center">No locations match the current radius or filters.</div>
          ) : (
            items.map((item) => (
              <div
                key={item.orgId}
                className={`p-4 transition-colors ${
                  selectedOrgId === item.orgId ? 'bg-[#F8F5ED] dark:bg-[#111715]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <button
                      onClick={() => {
                        setSelectedOrgId(item.orgId);
                        openProviderProfile(item.orgId);
                      }}
                      className="text-sm font-semibold text-[#164B43] dark:text-[#EDEAE2] hover:underline text-left cursor-pointer"
                    >
                      {item.orgName}
                    </button>
                    <div className="text-[11px] text-[#6F7D79] mt-0.5 flex items-center gap-1.5">
                      <span>{item.district}, {item.city}</span>
                      {item.distanceKm !== null && <span className="font-mono">· {item.distanceKm} km</span>}
                    </div>
                  </div>
                  {item.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#164B43] dark:text-[#8EAEA0]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  )}
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#53615D] dark:text-[#B5C1BC]">
                    {item.minPriceVnd > 0 ? formatVnd(item.minPriceVnd, locale) : 'Consultation'}
                  </span>
                  {!item.regulated && item.service && (
                    <button
                      onClick={() => openBooking(item.service!)}
                      className="px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer"
                    >
                      Book
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
