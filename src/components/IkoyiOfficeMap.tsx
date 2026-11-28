import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';

export interface IkoyiLandmark {
  id: string;
  name: string;
  shortLabel: string;
  category: string;
  distance: string;
  description: string;
  lat: number;
  lng: number;
  color: string;
  iconText: string;
  isPrimary?: boolean;
  focusZoom: number;
}

export const IKOYI_HQ_COORDS: [number, number] = [6.4474, 3.4245];

export const IKOYI_LANDMARKS: IkoyiLandmark[] = [
  {
    id: 'simolat-hq',
    name: 'Simolat Football Academy — Main Office (HQ)',
    shortLabel: 'Academy HQ',
    category: 'Main Administrative Office',
    distance: '77 Awolowo Rd · Origin',
    description:
      '77 Awolowo Road, Ikoyi SW, Lagos State (Postcode: 101233). Hours: 8:00 AM – 5:30 PM (Mon–Fri). Osun State Office: Ax14a Surulere Street, Isokun Ilesha (233282).',
    lat: 6.4474,
    lng: 3.4245,
    color: '#047857',
    iconText: '⚽',
    isPrimary: true,
    focusZoom: 18,
  },
  {
    id: 'mobil-station',
    name: 'Mobil Filling Station (Next Door)',
    shortLabel: 'Mobil Station',
    category: 'Immediate Landmark',
    distance: '~35m North',
    description:
      'Directly beside Simolat Football Academy HQ on Awolowo Road — ideal drop-off & orientation marker.',
    lat: 6.4477,
    lng: 3.4243,
    color: '#0284c7',
    iconText: '⛽',
    focusZoom: 18,
  },
  {
    id: 'ymca-ikoyi',
    name: 'YMCA Building Ikoyi',
    shortLabel: 'YMCA Building',
    category: 'Civic Landmark',
    distance: '~130m North',
    description:
      'Prominent Awolowo Road civic landmark roughly 100m–130m north of the Academy office.',
    lat: 6.4485,
    lng: 3.425,
    color: '#4f46e5',
    iconText: '🏛️',
    focusZoom: 17,
  },
  {
    id: 'spar-market',
    name: 'SPAR Market Ikoyi',
    shortLabel: 'SPAR Market',
    category: 'Retail Anchor',
    distance: '~380m South (2 blocks)',
    description:
      'Major Awolowo Road retail landmark two blocks south of 77 Awolowo Road.',
    lat: 6.4442,
    lng: 3.423,
    color: '#ea580c',
    iconText: '🛒',
    focusZoom: 17,
  },
  {
    id: 'ribadu-falomo',
    name: 'Ribadu Junction & Falomo Bridge',
    shortLabel: 'Ribadu / Falomo',
    category: 'Transit Corridor',
    distance: '~520m Southeast',
    description:
      'Key Ikoyi SW transit interchange connecting Victoria Island, Falomo, and Awolowo Road.',
    lat: 6.4428,
    lng: 3.4255,
    color: '#7c3aed',
    iconText: '🌉',
    focusZoom: 17,
  },
  {
    id: 'ikoyi-club',
    name: 'Ikoyi Club 1938 Gate',
    shortLabel: 'Ikoyi Club 1938',
    category: 'Sports & Heritage',
    distance: '~810m Northeast',
    description:
      'Historic Ikoyi sporting & recreation complex nearby in Old Ikoyi.',
    lat: 6.4508,
    lng: 3.431,
    color: '#0f766e',
    iconText: '🏟️',
    focusZoom: 16,
  },
];

function createMarkerIcon(lm: IkoyiLandmark, isSelected: boolean): L.DivIcon {
  if (lm.isPrimary) {
    const ring = isSelected
      ? '0 0 0 6px rgba(16,185,129,0.35), 0 8px 18px rgba(4,120,87,0.5)'
      : '0 0 0 3px rgba(250,204,21,0.55), 0 6px 14px rgba(4,120,87,0.45)';
    return L.divIcon({
      className: 'ikoyi-leaflet-hq-pin',
      html: `<div style="background:${lm.color};color:#fff;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:${ring};font-size:18px;font-weight:900;">${lm.iconText}</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -22],
    });
  }

  const size = isSelected ? 32 : 26;
  const ring = isSelected
    ? `0 0 0 5px rgba(250,204,21,0.55), 0 4px 12px rgba(15,23,42,0.4)`
    : `0 2px 8px rgba(15,23,42,0.35)`;
  return L.divIcon({
    className: 'ikoyi-leaflet-lm-pin',
    html: `<div style="background:${lm.color};color:#fff;width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:${ring};font-size:${isSelected ? 14 : 12}px;">${lm.iconText}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 2)],
  });
}

type MapCommandAction = 'focus' | 'overview' | 'setZoom' | 'zoomDelta' | 'init';

interface MapBridgeProps {
  selectedId: string;
  commandSeq: number;
  commandAction: MapCommandAction;
  targetZoom: number;
  zoomDeltaStep: number;
  animateZoom: boolean;
  isFullscreen: boolean;
  scrollZoomEnabled: boolean;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
  onZoomChange: (zoom: number) => void;
}

function MapBridge({
  selectedId,
  commandSeq,
  commandAction,
  targetZoom,
  zoomDeltaStep,
  animateZoom,
  isFullscreen,
  scrollZoomEnabled,
  markerRefs,
  onZoomChange,
}: MapBridgeProps) {
  const map = useMap();

  useMapEvents({
    zoom() {
      onZoomChange(Number(map.getZoom().toFixed(2)));
    },
    zoomend() {
      onZoomChange(Number(map.getZoom().toFixed(2)));
    },
  });

  useEffect(() => {
    onZoomChange(Number(map.getZoom().toFixed(2)));
    const timer = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
      const hqMarker = markerRefs.current['simolat-hq'];
      if (hqMarker) {
        hqMarker.openPopup();
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [map, markerRefs, onZoomChange]);

  useEffect(() => {
    if (scrollZoomEnabled || isFullscreen) {
      map.scrollWheelZoom.enable();
    } else {
      map.scrollWheelZoom.disable();
    }
  }, [map, scrollZoomEnabled, isFullscreen]);

  useEffect(() => {
    const t1 = window.setTimeout(() => map.invalidateSize({ animate: false }), 50);
    const t2 = window.setTimeout(() => map.invalidateSize({ animate: true }), 260);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [map, isFullscreen]);

  useEffect(() => {
    if (commandSeq === 0) return;
    if (commandAction === 'overview') {
      const bounds = L.latLngBounds(IKOYI_LANDMARKS.map((l) => [l.lat, l.lng] as [number, number]));
      map.flyToBounds(bounds, { padding: [48, 48], maxZoom: 16, duration: 0.7 });
      return;
    }
    if (commandAction === 'setZoom') {
      const clamped = Math.min(19, Math.max(13, targetZoom));
      map.setZoom(clamped, { animate: animateZoom });
      return;
    }
    if (commandAction === 'zoomDelta') {
      const next = Math.min(19, Math.max(13, Number((map.getZoom() + zoomDeltaStep).toFixed(2))));
      map.setZoom(next, { animate: true });
      return;
    }
    if (commandAction === 'focus') {
      const lm = IKOYI_LANDMARKS.find((l) => l.id === selectedId) || IKOYI_LANDMARKS[0];
      map.flyTo([lm.lat, lm.lng], lm.focusZoom, { duration: 0.75 });
      window.setTimeout(() => {
        const marker = markerRefs.current[lm.id];
        if (marker) {
          marker.openPopup();
        }
      }, 280);
    }
  }, [commandSeq, commandAction, targetZoom, zoomDeltaStep, animateZoom, selectedId, map, markerRefs]);

  return null;
}

export interface IkoyiOfficeMapProps {
  height?: number | string;
  initialFullscreen?: boolean;
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

export function IkoyiOfficeMap({
  height = 360,
  initialFullscreen = false,
  onFullscreenChange,
}: IkoyiOfficeMapProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const zoomOverlayRef = useRef<HTMLDivElement | null>(null);
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  const [isFullscreen, setIsFullscreen] = useState<boolean>(initialFullscreen);
  const [selectedId, setSelectedId] = useState<string>('simolat-hq');
  const [jumpDropdownValue, setJumpDropdownValue] = useState<string>('simolat-hq');
  const [currentZoom, setCurrentZoom] = useState<number>(16);
  const [scrollZoomEnabled, setScrollZoomEnabled] = useState<boolean>(false);
  const [isSatelliteView, setIsSatelliteView] = useState<boolean>(false);
  const [commandSeq, setCommandSeq] = useState<number>(0);
  const [commandAction, setCommandAction] = useState<MapCommandAction>('init');
  const [targetZoom, setTargetZoom] = useState<number>(16);
  const [zoomDeltaStep, setZoomDeltaStep] = useState<number>(0);
  const [animateZoom, setAnimateZoom] = useState<boolean>(true);

  const selectedLandmark = useMemo(
    () => IKOYI_LANDMARKS.find((l) => l.id === selectedId) || IKOYI_LANDMARKS[0],
    [selectedId]
  );

  const openFullscreen = async () => {
    setIsFullscreen(true);
    onFullscreenChange?.(true);
    try {
      const el = shellRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
      if (el && !document.fullscreenElement) {
        if (typeof el.requestFullscreen === 'function') {
          await el.requestFullscreen();
        } else if (typeof el.webkitRequestFullscreen === 'function') {
          await el.webkitRequestFullscreen();
        }
      }
    } catch {
      // Sandboxed iframes may block native Fullscreen API; CSS fixed viewport fullscreen handles it cleanly.
    }
  };

  const closeFullscreen = async () => {
    setIsFullscreen(false);
    onFullscreenChange?.(false);
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore exit error
    }
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      void closeFullscreen();
    } else {
      void openFullscreen();
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        // Only sync down if user exited native fullscreen via browser ESC
        setIsFullscreen(false);
        onFullscreenChange?.(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        void closeFullscreen();
      }
    };
    const handleExternalOpen = () => {
      void openFullscreen();
    };
    const handleExternalFocusHq = () => {
      setSelectedId('simolat-hq');
      setJumpDropdownValue('simolat-hq');
      setCommandAction('focus');
      setCommandSeq((s) => s + 1);
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('simolat:open-fullscreen-map', handleExternalOpen);
    window.addEventListener('simolat:focus-ikoyi-hq', handleExternalFocusHq);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('simolat:open-fullscreen-map', handleExternalOpen);
      window.removeEventListener('simolat:focus-ikoyi-hq', handleExternalFocusHq);
    };
  }, [isFullscreen, onFullscreenChange]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  useEffect(() => {
    const el = zoomOverlayRef.current;
    if (!el) return;
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }, []);

  const handleSelectLandmark = (id: string) => {
    setSelectedId(id);
    setJumpDropdownValue(id);
    setCommandAction('focus');
    setCommandSeq((s) => s + 1);
  };

  const handleZoomAcademy = () => {
    setSelectedId('simolat-hq');
    setJumpDropdownValue('simolat-hq');
    setCommandAction('focus');
    setCommandSeq((s) => s + 1);
  };

  const handleOverview = () => {
    setJumpDropdownValue('__overview__');
    setCommandAction('overview');
    setCommandSeq((s) => s + 1);
  };

  const handleQuickJumpChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__overview__') {
      handleOverview();
      return;
    }
    handleSelectLandmark(val);
  };

  const handleZoomDelta = (delta: number) => {
    setZoomDeltaStep(delta);
    setAnimateZoom(true);
    setCommandAction('zoomDelta');
    setCommandSeq((s) => s + 1);
  };

  const handleZoomSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    if (!Number.isFinite(next)) return;
    setCurrentZoom(next);
    setTargetZoom(next);
    setAnimateZoom(false);
    setCommandAction('setZoom');
    setCommandSeq((s) => s + 1);
  };

  const handleZoomPreset = (level: number) => {
    setTargetZoom(level);
    setAnimateZoom(true);
    setCommandAction('setZoom');
    setCommandSeq((s) => s + 1);
  };

  const showGuideLine = selectedLandmark.id !== 'simolat-hq';

  return (
    <div
      ref={shellRef}
      className={`ikoyi-map-shell${isFullscreen ? ' is-fullscreen' : ''}`}
      role="region"
      aria-label="Interactive React Leaflet Map of Simolat Football Academy Ikoyi Lagos Office and Local Landmarks"
    >
      {/* Top Interactive Map Toolbar */}
      <div className="ikoyi-map-toolbar">
        <div className="ikoyi-map-toolbar-meta">
          <span className="ikoyi-map-badge">IKOYI SW · 101233</span>
          <span className="ikoyi-map-title-text">
            77 Awolowo Road — {selectedLandmark.shortLabel}
          </span>
          <span className="ikoyi-map-zoom-pill" aria-live="polite">
            Zoom {currentZoom.toFixed(2).replace(/\.00$/, '')}x
          </span>
        </div>

        <div className="ikoyi-map-toolbar-actions">
          <div className="ikoyi-quick-jump-wrap">
            <label htmlFor="ikoyiQuickJumpSelect" className="ikoyi-quick-jump-label">
              Quick Jump:
            </label>
            <select
              id="ikoyiQuickJumpSelect"
              className="ikoyi-quick-jump-select"
              value={jumpDropdownValue}
              onChange={handleQuickJumpChange}
              aria-label="Quick Jump to Academy HQ or nearby Ikoyi landmarks"
            >
              <optgroup label="Academy Headquarters">
                {IKOYI_LANDMARKS.filter((lm) => lm.isPrimary).map((lm) => (
                  <option key={lm.id} value={lm.id}>
                    {lm.iconText} {lm.shortLabel} ({lm.distance})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Nearby Ikoyi Landmarks">
                {IKOYI_LANDMARKS.filter((lm) => !lm.isPrimary).map((lm) => (
                  <option key={lm.id} value={lm.id}>
                    {lm.iconText} {lm.shortLabel} ({lm.distance})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Area View">
                <option value="__overview__">🧭 All Landmarks (Overview)</option>
              </optgroup>
            </select>
          </div>

          <button
            type="button"
            className="ikoyi-map-btn ikoyi-map-btn-primary"
            onClick={handleZoomAcademy}
            title="Fly to and zoom closely into 77 Awolowo Road, Ikoyi Lagos HQ"
          >
            🎯 Zoom to Academy HQ
          </button>

          <button
            type="button"
            className="ikoyi-map-btn"
            onClick={handleOverview}
            title="Show Simolat HQ and all surrounding Ikoyi landmarks"
          >
            🧭 All Landmarks
          </button>

          <button
            type="button"
            className={`ikoyi-map-btn${isSatelliteView ? ' ikoyi-map-btn-active' : ''}`}
            onClick={() => setIsSatelliteView((v) => !v)}
            aria-pressed={isSatelliteView}
            title={
              isSatelliteView
                ? 'Switch Leaflet layer back to standard street map'
                : 'Switch Leaflet layer to satellite imagery view'
            }
          >
            <span aria-hidden="true">🛰️</span>
            <span>Toggle Satellite View</span>
            <span className="ikoyi-map-mode-tag">
              {isSatelliteView ? 'Satellite' : 'Standard'}
            </span>
          </button>

          {!isFullscreen && (
            <button
              type="button"
              className="ikoyi-map-btn"
              onClick={() => setScrollZoomEnabled((v) => !v)}
              aria-pressed={scrollZoomEnabled}
              title="Toggle mouse wheel zoom on embedded map"
            >
              {scrollZoomEnabled ? '🖱️ Scroll Zoom: On' : '🖱️ Scroll Zoom: Off'}
            </button>
          )}

          <button
            type="button"
            className={`ikoyi-map-btn ${isFullscreen ? 'ikoyi-map-btn-exit' : 'ikoyi-map-btn-fullscreen'}`}
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit Fullscreen Map' : 'Open Fullscreen Map'}
          >
            {isFullscreen ? '✕ Exit Fullscreen' : '⛶ Open Fullscreen Map'}
          </button>
        </div>
      </div>

      {/* Landmark Quick-Jump Ribbon */}
      <div className="ikoyi-landmark-ribbon" role="tablist" aria-label="Local Ikoyi landmarks">
        {IKOYI_LANDMARKS.map((lm) => {
          const active = lm.id === selectedId;
          return (
            <button
              key={lm.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectLandmark(lm.id)}
              className={`ikoyi-landmark-chip${active ? ' is-active' : ''}${lm.isPrimary ? ' is-hq' : ''}`}
            >
              <span aria-hidden="true">{lm.iconText}</span>
              <span>{lm.shortLabel}</span>
              <span className="ikoyi-landmark-dist">{lm.distance}</span>
            </button>
          );
        })}
      </div>

      {/* React Leaflet Canvas */}
      <div
        className="ikoyi-map-canvas-wrap"
        style={isFullscreen ? { flex: 1, minHeight: 0 } : { height }}
      >
        <MapContainer
          center={IKOYI_HQ_COORDS}
          zoom={16}
          minZoom={13}
          maxZoom={19}
          zoomSnap={0.25}
          zoomDelta={0.5}
          zoomControl={false}
          scrollWheelZoom={isFullscreen || scrollZoomEnabled}
          style={{ width: '100%', height: '100%' }}
        >
          {isSatelliteView ? (
            <>
              <TileLayer
                key="esri-satellite"
                maxZoom={19}
                maxNativeZoom={18}
                attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
              <TileLayer
                key="esri-satellite-roads"
                maxZoom={19}
                maxNativeZoom={18}
                opacity={0.88}
                url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
              />
            </>
          ) : (
            <TileLayer
              key="osm-standard"
              maxZoom={19}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}

          <MapBridge
            selectedId={selectedId}
            commandSeq={commandSeq}
            commandAction={commandAction}
            targetZoom={targetZoom}
            zoomDeltaStep={zoomDeltaStep}
            animateZoom={animateZoom}
            isFullscreen={isFullscreen}
            scrollZoomEnabled={scrollZoomEnabled}
            markerRefs={markerRefs}
            onZoomChange={setCurrentZoom}
          />

          {/* Academy Ikoyi Campus Radius Highlight */}
          <Circle
            center={IKOYI_HQ_COORDS}
            radius={95}
            pathOptions={{
              color: '#047857',
              weight: 2,
              dashArray: '5 5',
              fillColor: '#10b981',
              fillOpacity: 0.14,
            }}
          />

          {/* Orientation Line from Selected Landmark to 77 Awolowo Rd HQ */}
          {showGuideLine && (
            <Polyline
              positions={[IKOYI_HQ_COORDS, [selectedLandmark.lat, selectedLandmark.lng]]}
              pathOptions={{
                color: isSatelliteView ? '#38bdf8' : '#0284c7',
                weight: 3.5,
                dashArray: '8 6',
                opacity: 0.9,
              }}
            />
          )}

          {/* HQ + All Local Ikoyi Landmarks */}
          {IKOYI_LANDMARKS.map((lm) => {
            const isSelected = lm.id === selectedId;
            const icon = createMarkerIcon(lm, isSelected);
            return (
              <Marker
                key={lm.id}
                position={[lm.lat, lm.lng]}
                icon={icon}
                ref={(ref) => {
                  markerRefs.current[lm.id] = ref;
                }}
                eventHandlers={{
                  click: () => setSelectedId(lm.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -14]}>
                  <span style={{ fontWeight: 800 }}>{lm.name}</span> ({lm.distance})
                </Tooltip>

                <Popup maxWidth={310}>
                  <div style={{ fontFamily: 'Plus Jakarta Sans, Arial, sans-serif', color: '#0f172a', minWidth: 230 }}>
                    <div
                      style={{
                        display: 'inline-block',
                        background: lm.isPrimary ? '#ecfdf5' : '#eff6ff',
                        color: lm.isPrimary ? '#047857' : '#1d4ed8',
                        fontSize: 10,
                        fontWeight: 900,
                        padding: '2px 7px',
                        borderRadius: 9999,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        marginBottom: 4,
                      }}
                    >
                      {lm.category} · {lm.distance}
                    </div>
                    <strong style={{ display: 'block', fontSize: 14, color: '#0f172a', marginBottom: 4 }}>
                      {lm.iconText} {lm.name}
                    </strong>
                    <p style={{ margin: '0 0 8px 0', fontSize: 12, lineHeight: 1.45, color: '#334155' }}>
                      {lm.description}
                    </p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleSelectLandmark(lm.id)}
                        style={{
                          background: '#047857',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 6,
                          padding: '5px 10px',
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        🔍 Zoom Closer ({lm.focusZoom}x)
                      </button>
                      <a
                        href={`https://maps.google.com/?q=${lm.lat},${lm.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: '#0284c7',
                          color: '#ffffff',
                          borderRadius: 6,
                          padding: '5px 10px',
                          fontSize: 11,
                          fontWeight: 800,
                          textDecoration: 'none',
                        }}
                      >
                        GPS ↗
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Custom Fine-Grained Zoom Control Overlay UI */}
        <div
          ref={zoomOverlayRef}
          className="ikoyi-custom-zoom-overlay"
          role="group"
          aria-label="Fine-grained map zoom controls"
        >
          <div className="ikoyi-zoom-overlay-head">
            <span className="ikoyi-zoom-overlay-title">Zoom Control</span>
            <span className="ikoyi-zoom-overlay-readout" aria-live="polite">
              {currentZoom.toFixed(2)}×
            </span>
          </div>

          <div className="ikoyi-zoom-step-row">
            <button
              type="button"
              className="ikoyi-zoom-step-btn"
              onClick={() => handleZoomDelta(-1)}
              disabled={currentZoom <= 13}
              title="Zoom out 1 full level"
              aria-label="Zoom out 1 level"
            >
              −
            </button>
            <button
              type="button"
              className="ikoyi-zoom-fine-btn"
              onClick={() => handleZoomDelta(-0.25)}
              disabled={currentZoom <= 13}
              title="Fine zoom out (-0.25x)"
              aria-label="Fine zoom out by 0.25x"
            >
              −0.25
            </button>
            <button
              type="button"
              className="ikoyi-zoom-fine-btn"
              onClick={() => handleZoomDelta(0.25)}
              disabled={currentZoom >= 19}
              title="Fine zoom in (+0.25x)"
              aria-label="Fine zoom in by 0.25x"
            >
              +0.25
            </button>
            <button
              type="button"
              className="ikoyi-zoom-step-btn"
              onClick={() => handleZoomDelta(1)}
              disabled={currentZoom >= 19}
              title="Zoom in 1 full level"
              aria-label="Zoom in 1 level"
            >
              +
            </button>
          </div>

          <div className="ikoyi-zoom-slider-row">
            <input
              type="range"
              min={13}
              max={19}
              step={0.25}
              value={currentZoom}
              onChange={handleZoomSliderChange}
              className="ikoyi-zoom-range-slider"
              aria-label="Fine-grained zoom level slider from 13x to 19x"
            />
          </div>

          <div className="ikoyi-zoom-presets-row">
            <button
              type="button"
              className={`ikoyi-zoom-preset-btn${Math.abs(currentZoom - 14.5) < 0.35 ? ' is-active' : ''}`}
              onClick={() => handleZoomPreset(14.5)}
              title="Ikoyi Area View (14.5x)"
            >
              Area
            </button>
            <button
              type="button"
              className={`ikoyi-zoom-preset-btn${Math.abs(currentZoom - 16.5) < 0.35 ? ' is-active' : ''}`}
              onClick={() => handleZoomPreset(16.5)}
              title="Awolowo Corridor (16.5x)"
            >
              Street
            </button>
            <button
              type="button"
              className={`ikoyi-zoom-preset-btn${currentZoom >= 17.75 ? ' is-active' : ''}`}
              onClick={handleZoomAcademy}
              title="Close-up on Simolat Academy HQ (18x)"
            >
              HQ 18×
            </button>
          </div>
        </div>

        {/* Fullscreen Floating Legend Footer */}
        {isFullscreen && (
          <div className="ikoyi-fullscreen-info-pill">
            <strong>Simolat Football Academy HQ</strong> · 77 Awolowo Road, Ikoyi SW, Lagos 101233 · Mon–Fri 8:00 AM–5:30 PM
          </div>
        )}
      </div>
    </div>
  );
}

export default IkoyiOfficeMap;
