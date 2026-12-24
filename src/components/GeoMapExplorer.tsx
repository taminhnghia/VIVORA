import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Crosshair, MapPin, ShieldCheck } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { V5_STRINGS } from '../i18n/v5Strings.ts';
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

const DEFAULT_TILE_URL =
  import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export const GeoMapExplorer: React.FC<{ onSelectOrg?: (orgId: string) => void }> = ({ onSelectOrg }) => {
  const { locale, publicData, openBooking, openProviderProfile } = useApp();
  const s = V5_STRINGS[locale].geo;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(true);
  const [tileUrl, setTileUrl] = useState<string>(DEFAULT_TILE_URL);

  useEffect(() => {
    fetch('/api/geo/markets')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.provider?.tileUrl) setTileUrl(d.provider.tileUrl);
      })
      .catch(() => {
        // Keep configured default tile URL
      });
  }, []);

  const items = useMemo<MapBranchItem[]>(() => {
    const orgs = publicData?.organizations ?? [];
    const services = publicData?.services ?? [];
    return orgs
      .map((org) => {
        const orgSvcs = services.filter((sv) => sv.organizationId === org.id);
        const firstBookable = orgSvcs.find((sv) => !sv.regulated) || orgSvcs[0];
        const coord = deterministicBranchCoord(org.city, org.id);
        const dist =
          userPos && isValidCoordinate(userPos.lat, userPos.lng)
            ? haversineKm(userPos.lat, userPos.lng, coord.lat, coord.lng)
            : null;
        return {
          orgId: org.id,
          orgName: org.name,
          city: org.city,
          district: org.district,
          verified: org.verificationStatus === 'verified',
          regulated: orgSvcs.length > 0 && orgSvcs.every((sv) => sv.regulated),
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

  const geoJsonData = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: items
        .filter((it) => isValidCoordinate(it.lat, it.lng))
        .map((it) => ({
          type: 'Feature' as const,
          properties: {
            orgId: it.orgId,
            orgName: it.orgName,
            priceLabel: it.minPriceVnd > 0 ? `${Math.round(it.minPriceVnd / 1000)}k` : s.consultation,
            regulated: it.regulated ? 1 : 0,
            selected: it.orgId === selectedOrgId ? 1 : 0,
          },
          geometry: {
            type: 'Point' as const,
            coordinates: [it.lng, it.lat],
          },
        })),
    }),
    [items, selectedOrgId, s.consultation]
  );

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus(s.geoUnavailable);
      return;
    }
    setGeoStatus(s.geoRequesting);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus(`${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`);
        mapRef.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 12 });
      },
      () => {
        setGeoStatus(s.geoDenied);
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
            basemap: {
              type: 'raster',
              tiles: [tileUrl],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [
            {
              id: 'basemap-tiles',
              type: 'raster',
              source: 'basemap',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        },
        center: [centerMarket.lng, centerMarket.lat],
        zoom: 11,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      map.on('load', () => {
        // Native GeoJSON source with clustering (avoids one DOM marker per record on large datasets)
        map.addSource('vivora-venues', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
          cluster: true,
          clusterMaxZoom: 13,
          clusterRadius: 48,
        });

        map.addLayer({
          id: 'venue-clusters',
          type: 'circle',
          source: 'vivora-venues',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#164B43',
            'circle-radius': ['step', ['get', 'point_count'], 18, 10, 24, 50, 30],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#F8F5ED',
          },
        });

        map.addLayer({
          id: 'venue-cluster-count',
          type: 'symbol',
          source: 'vivora-venues',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': '{point_count_abbreviated}',
            'text-size': 12,
          },
          paint: {
            'text-color': '#F8F5ED',
          },
        });

        map.addLayer({
          id: 'venue-points',
          type: 'circle',
          source: 'vivora-venues',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': [
              'case',
              ['==', ['get', 'selected'], 1],
              '#D8B784',
              ['==', ['get', 'regulated'], 1],
              '#9B3030',
              '#164B43',
            ],
            'circle-radius': 9,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#F8F5ED',
          },
        });

        map.on('click', 'venue-clusters', (e) => {
          const features = map.queryRenderedFeatures(e.point, { layers: ['venue-clusters'] });
          const clusterId = features[0]?.properties?.cluster_id;
          const src = map.getSource('vivora-venues') as maplibregl.GeoJSONSource | undefined;
          if (src && typeof clusterId === 'number') {
            src.getClusterExpansionZoom(clusterId).then((zoom) => {
              const geom = features[0].geometry as { coordinates: [number, number] };
              map.easeTo({ center: geom.coordinates, zoom });
            }).catch(() => {});
          }
        });

        map.on('click', 'venue-points', (e) => {
          const orgId = e.features?.[0]?.properties?.orgId;
          if (typeof orgId === 'string') {
            setSelectedOrgId(orgId);
            onSelectOrg?.(orgId);
          }
        });

        setMapLoaded(true);
      });

      map.on('error', () => {
        setMapError(s.tileFallback);
      });
      mapRef.current = map;
    } catch {
      setMapError(s.webglFallback);
    }

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      setMapLoaded(false);
    };
  }, [tileUrl, s.tileFallback, s.webglFallback, onSelectOrg]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const src = map.getSource('vivora-venues') as maplibregl.GeoJSONSource | undefined;
    src?.setData(geoJsonData);

    if (selectedCity !== 'all') {
      const m = resolveMarketByCity(selectedCity);
      map.flyTo({ center: [m.lng, m.lat], zoom: 11.5 });
    }
  }, [geoJsonData, mapLoaded, selectedCity]);

  return (
    <section className="border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#18201E]">
      <div className="px-3 py-2.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#164B43] dark:text-[#8EAEA0]">
            <MapPin className="w-3.5 h-3.5" />
            {s.title} ({ADMIN_GEO_VERSION})
          </span>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            aria-label={s.allMarkets}
            className="px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715] cursor-pointer"
          >
            <option value="all">{s.allMarkets}</option>
            {VN_GEO_MARKETS.map((m) => (
              <option key={m.code} value={m.city}>
                {m.name[locale] || m.city}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="accent-[#164B43]"
            />
            {s.verifiedOnly}
          </label>
          <label className="inline-flex items-center gap-1 text-[#53615D] dark:text-[#B5C1BC]">
            <span>{s.radius}:</span>
            <input
              type="range"
              min={5}
              max={40}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-16 accent-[#164B43]"
            />
            <span className="font-mono w-9">{radiusKm}km</span>
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {geoStatus && <span className="text-[11px] text-[#6F7D79]">{geoStatus}</span>}
          <button
            onClick={handleRequestGeolocation}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" />
            {s.nearMe}
          </button>
          <button
            onClick={() => setMobileSheetOpen((v) => !v)}
            className="lg:hidden px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer"
          >
            {mobileSheetOpen ? s.hideList : `${s.showList} (${items.length})`}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 min-h-[380px]">
        <div className="lg:col-span-7 relative min-h-[290px] lg:min-h-[420px] bg-[#EFEBE1] dark:bg-[#111715]">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          {mapError && (
            <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-md bg-[#F8F5ED]/95 dark:bg-[#18201E]/95 border border-[#D8B784] text-[11px] text-[#222D2A] dark:text-[#EDEAE2]">
              {mapError}
            </div>
          )}
          <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded bg-[#FFFFFF]/90 dark:bg-[#111715]/90 border border-[#222D2A]/10 text-[10px] text-[#53615D] dark:text-[#B5C1BC]">
            {s.syntheticNotice} · {items.length} {s.clustersLabel}
          </div>
        </div>

        <div
          className={`lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#222D2A]/10 dark:border-[#EDEAE2]/10 max-h-[420px] overflow-y-auto divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6 ${
            mobileSheetOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {items.length === 0 ? (
            <div className="p-6 text-xs text-[#6F7D79] text-center">{s.noResults}</div>
          ) : (
            items.map((item) => (
              <div
                key={item.orgId}
                className={`p-3.5 transition-colors ${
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
                      {s.verified}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#53615D] dark:text-[#B5C1BC]">
                    {item.minPriceVnd > 0 ? formatVnd(item.minPriceVnd, locale) : s.consultation}
                  </span>
                  {!item.regulated && item.service && (
                    <button
                      onClick={() => openBooking(item.service!)}
                      className="px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer"
                    >
                      {s.book}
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
