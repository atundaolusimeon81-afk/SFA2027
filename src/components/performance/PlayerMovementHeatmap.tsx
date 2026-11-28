import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import {
  MapPin,
  Flame,
  Navigation,
  Activity,
  Gauge,
  Calendar,
  Layers,
  Eye,
  Compass,
} from 'lucide-react';
import { SQUAD_PERFORMANCE_DATA } from '../../data/performanceData';

interface MovementSample {
  x: number; // 0..105 meters (left-to-right attacking direction)
  y: number; // 0..68 meters
  half: 1 | 2;
  minute: number;
  speedKmh: number;
  weight: number;
  action?: 'Shot / xG' | 'Key Pass' | 'Progressive Carry' | 'Ball Recovery' | 'Box Entry';
}

interface SprintVector {
  id: string;
  half: 1 | 2;
  minute: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  peakSpeedKmh: number;
  distanceM: number;
}

interface MatchFixtureTelemetry {
  id: string;
  opponent: string;
  scoreline: string;
  result: 'W' | 'D' | 'L';
  competition: string;
  venue: string;
  date: string;
  possessionPct: number;
  playerShiftX: number;
  playerShiftY: number;
  intensityMultiplier: number;
}

interface PlayerHeatProfile {
  playerId: string;
  tacticalRole: string;
  clusters: Array<{ cx: number; cy: number; rx: number; ry: number; weight: number }>;
  summaryNote: string;
}

const MATCH_FIXTURES: MatchFixtureTelemetry[] = [
  {
    id: 'fx-zenith',
    opponent: 'vs Zenith Rovers',
    scoreline: '3 – 1',
    result: 'W',
    competition: 'Premier League · Matchday 9',
    venue: 'St. Simolat Arena (Home)',
    date: 'Oct 18, 2026',
    possessionPct: 61,
    playerShiftX: 4,
    playerShiftY: -1,
    intensityMultiplier: 1.06,
  },
  {
    id: 'fx-apex',
    opponent: '@ Apex United',
    scoreline: '2 – 2',
    result: 'D',
    competition: 'Premier League · Matchday 8',
    venue: 'Apex National Stadium (Away)',
    date: 'Oct 11, 2026',
    possessionPct: 53,
    playerShiftX: -3,
    playerShiftY: 2,
    intensityMultiplier: 1.01,
  },
  {
    id: 'fx-metro',
    opponent: 'vs Metro Lions',
    scoreline: '1 – 0',
    result: 'W',
    competition: 'Champions Cup · Quarter-Final',
    venue: 'St. Simolat Arena (Home)',
    date: 'Oct 04, 2026',
    possessionPct: 58,
    playerShiftX: 1,
    playerShiftY: 0,
    intensityMultiplier: 1.04,
  },
  {
    id: 'fx-harbour',
    opponent: '@ Harbour City',
    scoreline: '4 – 2',
    result: 'W',
    competition: 'Premier League · Matchday 7',
    venue: 'Harbour Docklands (Away)',
    date: 'Sep 27, 2026',
    possessionPct: 64,
    playerShiftX: 6,
    playerShiftY: -2,
    intensityMultiplier: 1.09,
  },
];

const PLAYER_HEAT_PROFILES: PlayerHeatProfile[] = [
  {
    playerId: 'p-14',
    tacticalRole: 'Inside Right Forward · Half-Space Runner',
    clusters: [
      { cx: 74, cy: 50, rx: 11, ry: 8, weight: 1.45 },
      { cx: 88, cy: 42, rx: 9, ry: 7, weight: 1.35 },
      { cx: 61, cy: 54, rx: 10, ry: 6, weight: 0.9 },
      { cx: 93, cy: 33, rx: 6, ry: 6, weight: 1.1 },
    ],
    summaryNote: 'Sustained right half-space occupation with repeated blind-side diagonal runs behind opposing full-back.',
  },
  {
    playerId: 'p-7',
    tacticalRole: 'Inverted Left Winger · High-Velocity Threat',
    clusters: [
      { cx: 73, cy: 13, rx: 13, ry: 7, weight: 1.5 },
      { cx: 85, cy: 23, rx: 10, ry: 7, weight: 1.3 },
      { cx: 54, cy: 11, rx: 11, ry: 6, weight: 0.95 },
      { cx: 92, cy: 31, rx: 6, ry: 6, weight: 1.0 },
    ],
    summaryNote: 'Pinned touchline width early before accelerating diagonally into the left penalty box pocket (35.8 km/h peak).',
  },
  {
    playerId: 'p-8',
    tacticalRole: 'Box-to-Box No. 8 · Progressive Connector',
    clusters: [
      { cx: 52, cy: 26, rx: 14, ry: 10, weight: 1.35 },
      { cx: 69, cy: 29, rx: 11, ry: 9, weight: 1.2 },
      { cx: 38, cy: 32, rx: 10, ry: 9, weight: 0.95 },
      { cx: 81, cy: 35, rx: 7, ry: 7, weight: 0.85 },
    ],
    summaryNote: 'Engine-room shuttle covering left central corridor from defensive build-up line to edge-of-box combinations.',
  },
  {
    playerId: 'p-11',
    tacticalRole: 'Mobile Pressing Striker · Central Pin',
    clusters: [
      { cx: 83, cy: 34, rx: 10, ry: 9, weight: 1.45 },
      { cx: 94, cy: 35, rx: 6, ry: 7, weight: 1.35 },
      { cx: 66, cy: 37, rx: 11, ry: 9, weight: 0.9 },
      { cx: 76, cy: 21, rx: 8, ry: 6, weight: 0.75 },
    ],
    summaryNote: 'Central channel anchor pinning both center-backs while dropping toward midfield pockets during transition.',
  },
  {
    playerId: 'p-6',
    tacticalRole: 'Deep-Lying Pivot (No. 6) · Rest-Defense Hub',
    clusters: [
      { cx: 43, cy: 34, rx: 12, ry: 11, weight: 1.5 },
      { cx: 56, cy: 36, rx: 10, ry: 10, weight: 1.2 },
      { cx: 29, cy: 34, rx: 9, ry: 9, weight: 0.95 },
    ],
    summaryNote: 'Controlled tempo across central zone-14 and defensive pivot zones with high interception & ball-recovery density.',
  },
  {
    playerId: 'p-4',
    tacticalRole: 'Ball-Playing Center Back · Captain',
    clusters: [
      { cx: 26, cy: 27, rx: 11, ry: 9, weight: 1.45 },
      { cx: 38, cy: 29, rx: 10, ry: 9, weight: 1.1 },
      { cx: 16, cy: 33, rx: 7, ry: 8, weight: 1.0 },
    ],
    summaryNote: 'Maintained aggressive high defensive line near 38m mark while orchestrating diagonal switches out of back three.',
  },
];

const ZONE_COL_LABELS = ['Def. Third', 'Mid-Def.', 'Pivot', 'Pre-Att.', 'Att. Third', 'Box Zone'];
const ZONE_ROW_LABELS = ['Left Flank', 'Central Corridor', 'Right Flank'];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function buildMatchTelemetry(
  fixture: MatchFixtureTelemetry,
  profile: PlayerHeatProfile,
  topSpeedCeiling: number
): { samples: MovementSample[]; sprints: SprintVector[] } {
  const rng = mulberry32(hashSeed(`${fixture.id}:${profile.playerId}`));
  const gaussian = () => {
    const u1 = Math.max(1e-6, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  const samples: MovementSample[] = [];
  const totalWeight = profile.clusters.reduce((sum, c) => sum + c.weight, 0);
  const actions: NonNullable<MovementSample['action']>[] = [
    'Progressive Carry',
    'Key Pass',
    'Ball Recovery',
    'Box Entry',
    'Shot / xG',
  ];

  const sampleCount = 190;
  for (let i = 0; i < sampleCount; i++) {
    let pick = rng() * totalWeight;
    let chosen = profile.clusters[0];
    for (const c of profile.clusters) {
      pick -= c.weight;
      if (pick <= 0) {
        chosen = c;
        break;
      }
    }

    const half: 1 | 2 = i % 2 === 0 ? 1 : 2;
    const halfDriftX = half === 2 ? 3.5 : -1.5;
    const x = clamp(
      chosen.cx + fixture.playerShiftX + halfDriftX + gaussian() * chosen.rx * 0.62,
      3,
      102
    );
    const y = clamp(chosen.cy + fixture.playerShiftY + gaussian() * chosen.ry * 0.62, 3, 65);
    const minute = half === 1 ? Math.floor(1 + rng() * 44) : Math.floor(46 + rng() * 44);
    const speedKmh = Number(
      clamp((14 + rng() * 14) * fixture.intensityMultiplier, 8, Math.max(26, topSpeedCeiling)).toFixed(1)
    );
    const weight = Number((0.75 + rng() * 0.9 * chosen.weight).toFixed(2));
    const hasAction = i % 15 === 0;
    const action = hasAction ? actions[(i / 15) % actions.length] : undefined;

    samples.push({ x, y, half, minute, speedKmh, weight, action });
  }

  const sprints: SprintVector[] = [];
  const sprintCount = 8;
  for (let i = 0; i < sprintCount; i++) {
    const half: 1 | 2 = i < 4 ? 1 : 2;
    const c = profile.clusters[i % profile.clusters.length];
    const x1 = clamp(c.cx - 12 + (rng() - 0.5) * 14 + fixture.playerShiftX, 8, 88);
    const y1 = clamp(c.cy + (rng() - 0.5) * 12 + fixture.playerShiftY, 6, 62);
    const angle = (rng() - 0.5) * 0.95; // Mostly forward progressive runs
    const distMeters = 18 + rng() * 18;
    const x2 = clamp(x1 + Math.cos(angle) * distMeters, 10, 101);
    const y2 = clamp(y1 + Math.sin(angle) * distMeters, 6, 62);
    const actualDist = Math.round(Math.hypot(x2 - x1, y2 - y1));
    const peakSpeedKmh = Number(
      clamp(topSpeedCeiling - 3.6 + rng() * 3.4, 25.4, topSpeedCeiling).toFixed(1)
    );
    const minute = half === 1 ? Math.floor(6 + rng() * 38) : Math.floor(48 + rng() * 40);

    sprints.push({
      id: `sp-${fixture.id}-${profile.playerId}-${i}`,
      half,
      minute,
      x1,
      y1,
      x2,
      y2,
      peakSpeedKmh,
      distanceM: actualDist,
    });
  }

  return { samples, sprints };
}

export function PlayerMovementHeatmap() {
  const availablePlayers = useMemo(
    () =>
      PLAYER_HEAT_PROFILES.map((profile) => {
        const telemetry = SQUAD_PERFORMANCE_DATA.find((p) => p.playerId === profile.playerId);
        return telemetry ? { ...profile, telemetry } : null;
      }).filter((item): item is NonNullable<typeof item> => Boolean(item)),
    []
  );

  const [selectedFixtureId, setSelectedFixtureId] = useState<string>(MATCH_FIXTURES[0].id);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(availablePlayers[0].playerId);
  const [selectedPeriod, setSelectedPeriod] = useState<'full' | 'h1' | 'h2'>('full');
  const [bandwidth, setBandwidth] = useState<number>(26);
  const [paletteMode, setPaletteMode] = useState<'thermal' | 'emerald'>('thermal');
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showSprints, setShowSprints] = useState<boolean>(true);
  const [showZoneGrid, setShowZoneGrid] = useState<boolean>(false);
  const [showAvgPosition, setShowAvgPosition] = useState<boolean>(true);
  const [hoveredZone, setHoveredZone] = useState<{
    col: number;
    row: number;
    count: number;
    pct: number;
    label: string;
  } | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<{
    title: string;
    detail: string;
    px: number;
    py: number;
  } | null>(null);

  const pitchW = 1050;
  const pitchH = 680;

  const activeFixture = useMemo(
    () => MATCH_FIXTURES.find((f) => f.id === selectedFixtureId) || MATCH_FIXTURES[0],
    [selectedFixtureId]
  );

  const activePlayer = useMemo(
    () => availablePlayers.find((p) => p.playerId === selectedPlayerId) || availablePlayers[0],
    [availablePlayers, selectedPlayerId]
  );

  const xScale = useMemo(() => d3.scaleLinear().domain([0, 105]).range([0, pitchW]), []);
  const yScale = useMemo(() => d3.scaleLinear().domain([0, 68]).range([0, pitchH]), []);

  const rawTelemetry = useMemo(
    () => buildMatchTelemetry(activeFixture, activePlayer, activePlayer.telemetry.topSpeedKmh),
    [activeFixture, activePlayer]
  );

  const filteredSamples = useMemo(() => {
    if (selectedPeriod === 'h1') return rawTelemetry.samples.filter((s) => s.half === 1);
    if (selectedPeriod === 'h2') return rawTelemetry.samples.filter((s) => s.half === 2);
    return rawTelemetry.samples;
  }, [rawTelemetry.samples, selectedPeriod]);

  const filteredSprints = useMemo(() => {
    if (selectedPeriod === 'h1') return rawTelemetry.sprints.filter((s) => s.half === 1);
    if (selectedPeriod === 'h2') return rawTelemetry.sprints.filter((s) => s.half === 2);
    return rawTelemetry.sprints;
  }, [rawTelemetry.sprints, selectedPeriod]);

  const actionWaypoints = useMemo(
    () => filteredSamples.filter((s) => Boolean(s.action)),
    [filteredSamples]
  );

  // D3 kernel contour density computation
  const { contourPaths, colorScale, maxDensity } = useMemo(() => {
    const densityGenerator = d3
      .contourDensity<MovementSample>()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.y))
      .weight((d) => d.weight)
      .size([pitchW, pitchH])
      .bandwidth(bandwidth)
      .thresholds(14);

    const contours = densityGenerator(filteredSamples);
    const geoPath = d3.geoPath();
    const peak = d3.max(contours, (c) => c.value) || 0.001;

    const scale =
      paletteMode === 'thermal'
        ? d3
            .scaleSequential(
              d3.interpolateRgbBasis([
                'rgba(6, 78, 59, 0.14)',
                'rgba(16, 185, 129, 0.34)',
                'rgba(250, 204, 21, 0.56)',
                'rgba(249, 115, 22, 0.72)',
                'rgba(239, 68, 68, 0.86)',
              ])
            )
            .domain([0, peak])
        : d3
            .scaleSequential(
              d3.interpolateRgbBasis([
                'rgba(6, 78, 59, 0.12)',
                'rgba(5, 150, 105, 0.32)',
                'rgba(16, 185, 129, 0.54)',
                'rgba(52, 211, 153, 0.74)',
                'rgba(236, 253, 245, 0.90)',
              ])
            )
            .domain([0, peak]);

    const paths = contours.map((c, index) => ({
      id: `contour-${index}`,
      d: geoPath(c) || '',
      value: c.value,
      fill: scale(c.value),
    }));

    return { contourPaths: paths, colorScale: scale, maxDensity: peak };
  }, [filteredSamples, xScale, yScale, bandwidth, paletteMode]);

  // D3 mean average position centroid
  const avgPosition = useMemo(() => {
    const meanX = d3.mean(filteredSamples, (d) => d.x) ?? 52.5;
    const meanY = d3.mean(filteredSamples, (d) => d.y) ?? 34;
    return {
      metersX: Number(meanX.toFixed(1)),
      metersY: Number(meanY.toFixed(1)),
      px: xScale(meanX),
      py: yScale(meanY),
    };
  }, [filteredSamples, xScale, yScale]);

  // 6x3 tactical zone occupancy bins
  const zoneMatrix = useMemo(() => {
    const cols = 6;
    const rows = 3;
    const bins: Array<{ col: number; row: number; count: number; pct: number; label: string }> = [];
    const total = Math.max(1, filteredSamples.length);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const minX = (c / cols) * 105;
        const maxX = ((c + 1) / cols) * 105;
        const minY = (r / rows) * 68;
        const maxY = ((r + 1) / rows) * 68;
        const count = filteredSamples.filter(
          (s) => s.x >= minX && s.x <= maxX && s.y >= minY && s.y <= maxY
        ).length;
        bins.push({
          col: c,
          row: r,
          count,
          pct: Math.round((count / total) * 100),
          label: `${ZONE_ROW_LABELS[r]} · ${ZONE_COL_LABELS[c]}`,
        });
      }
    }
    return bins;
  }, [filteredSamples]);

  const topZone = useMemo(
    () =>
      zoneMatrix.reduce(
        (best, cur) => (cur.count > best.count ? cur : best),
        zoneMatrix[0]
      ),
    [zoneMatrix]
  );

  const attackingThirdPct = useMemo(() => {
    const total = Math.max(1, filteredSamples.length);
    const att = filteredSamples.filter((s) => s.x >= 70).length;
    return Math.round((att / total) * 100);
  }, [filteredSamples]);

  const meanPeriodSpeed = useMemo(() => {
    const val = d3.mean(filteredSamples, (d) => d.speedKmh) ?? 18.4;
    return val.toFixed(1);
  }, [filteredSamples]);

  const legendGradientStops = useMemo(() => {
    return [0.1, 0.3, 0.55, 0.8, 1].map((t) => colorScale(t * maxDensity));
  }, [colorScale, maxDensity]);

  return (
    <div className="bg-black rounded-3xl border-2 border-emerald-500/30 p-6 sm:p-8 shadow-2xl space-y-6">
      {/* Header & Fixture Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 pb-6 border-b border-neutral-800">
        <div>
          <div className="text-emerald-400 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>Optical Tracking & GPS Match Telemetry · D3.js Kernel Density</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-black text-white font-heading mt-1 uppercase tracking-tight">
            Interactive Player Movement Heatmaps
          </h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
            Inspect positional density contours, high-velocity sprint corridors (&gt;25.2 km/h), and tactical zone occupancy from recent first-team fixtures.
          </p>
        </div>

        {/* Fixture Pill Bar */}
        <div className="flex flex-wrap gap-2">
          {MATCH_FIXTURES.map((fixture) => {
            const isActive = fixture.id === activeFixture.id;
            return (
              <button
                key={fixture.id}
                type="button"
                onClick={() => setSelectedFixtureId(fixture.id)}
                className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-black border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-neutral-900/90 text-neutral-300 border-neutral-800 hover:border-emerald-500/40 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-black uppercase">
                  <span>{fixture.opponent}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      isActive ? 'bg-black text-emerald-400' : 'bg-neutral-800 text-emerald-400'
                    }`}
                  >
                    {fixture.scoreline} {fixture.result}
                  </span>
                </div>
                <div
                  className={`text-[10px] mt-0.5 flex items-center gap-1 ${
                    isActive ? 'text-black/80 font-bold' : 'text-neutral-400'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>{fixture.date}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Player Selector + Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-neutral-900/70 p-4 rounded-2xl border border-neutral-800">
        {/* Player Pills (7 Cols) */}
        <div className="lg:col-span-7 flex flex-wrap items-center gap-1.5">
          {availablePlayers.map((p) => {
            const selected = p.playerId === activePlayer.playerId;
            return (
              <button
                key={p.playerId}
                type="button"
                onClick={() => setSelectedPlayerId(p.playerId)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  selected
                    ? 'bg-white text-black border-white shadow-md'
                    : 'bg-black/80 text-neutral-300 border-neutral-800 hover:border-emerald-500/50 hover:text-white'
                }`}
              >
                <span
                  className={`font-heading font-black text-sm ${
                    selected ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                >
                  #{p.telemetry.number}
                </span>
                <span>{p.telemetry.name}</span>
                <span
                  className={`text-[10px] uppercase px-1.5 py-0.5 rounded ${
                    selected ? 'bg-neutral-900 text-white' : 'bg-neutral-900 text-neutral-400'
                  }`}
                >
                  {p.telemetry.positionShort}
                </span>
              </button>
            );
          })}
        </div>

        {/* Period & Palette Controls (5 Cols) */}
        <div className="lg:col-span-5 flex flex-wrap items-center justify-start lg:justify-end gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-black rounded-xl border border-neutral-800">
            {[
              { id: 'full', label: "Full 90'" },
              { id: 'h1', label: '1st Half' },
              { id: 'h2', label: '2nd Half' },
            ].map((period) => (
              <button
                key={period.id}
                type="button"
                onClick={() => setSelectedPeriod(period.id as typeof selectedPeriod)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase transition-colors cursor-pointer ${
                  selectedPeriod === period.id
                    ? 'bg-emerald-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-black rounded-xl border border-neutral-800">
            <button
              type="button"
              onClick={() => setPaletteMode('thermal')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase transition-colors cursor-pointer ${
                paletteMode === 'thermal'
                  ? 'bg-amber-400 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Thermal
            </button>
            <button
              type="button"
              onClick={() => setPaletteMode('emerald')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase transition-colors cursor-pointer ${
                paletteMode === 'emerald'
                  ? 'bg-emerald-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Emerald
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Interactive D3 Pitch (8 Cols) + Telemetry Panel (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: SVG D3 Pitch Visualizer */}
        <div className="lg:col-span-8 space-y-3">
          <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-[#041f16] shadow-2xl">
            {/* Top Fixture Bar Inside Pitch Frame */}
            <div className="px-4 py-2.5 bg-black/80 border-b border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-white font-bold">
                <span className="px-2 py-0.5 rounded bg-emerald-500 text-black font-black uppercase text-[10px]">
                  #{activePlayer.telemetry.number} {activePlayer.telemetry.name}
                </span>
                <span className="text-neutral-400">{activePlayer.tacticalRole}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider">
                <span>Attacking Direction</span>
                <span aria-hidden="true">→→</span>
              </div>
            </div>

            {/* Interactive SVG Pitch */}
            <div className="relative p-3 sm:p-5 bg-gradient-to-b from-[#042419] via-[#052e20] to-[#042419]">
              <svg
                viewBox={`0 0 ${pitchW} ${pitchH}`}
                className="w-full h-auto block select-none rounded-lg overflow-hidden shadow-inner"
                role="img"
                aria-label={`D3 movement heatmap for ${activePlayer.telemetry.name} ${activeFixture.opponent}`}
                onMouseLeave={() => {
                  setHoveredZone(null);
                  setHoveredPoint(null);
                }}
              >
                <defs>
                  {/* Mowed Pitch Stripes */}
                  <pattern id="pitchStripes" width={pitchW / 12} height={pitchH} patternUnits="userSpaceOnUse">
                    <rect x={0} y={0} width={pitchW / 24} height={pitchH} fill="#063726" />
                    <rect x={pitchW / 24} y={0} width={pitchW / 24} height={pitchH} fill="#052c1e" />
                  </pattern>

                  {/* Sprint Arrowhead */}
                  <marker
                    id="sprintArrowHead"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L6,3 L0,6 Z" fill="#facc15" />
                  </marker>
                </defs>

                {/* Base Turf */}
                <rect x={0} y={0} width={pitchW} height={pitchH} fill="url(#pitchStripes)" />

                {/* Regulation 105m x 68m Pitch Markings */}
                <g stroke="rgba(255,255,255,0.42)" strokeWidth={2.2} fill="none">
                  {/* Outer Touchlines & Goal Lines */}
                  <rect x={2} y={2} width={pitchW - 4} height={pitchH - 4} />
                  {/* Halfway Line */}
                  <line x1={pitchW / 2} y1={2} x2={pitchW / 2} y2={pitchH - 2} />
                  {/* Center Circle (radius 9.15m = 91.5px) */}
                  <circle cx={pitchW / 2} cy={pitchH / 2} r={91.5} />
                  <circle cx={pitchW / 2} cy={pitchH / 2} r={4} fill="rgba(255,255,255,0.7)" />

                  {/* Left Penalty Area (16.5m x 40.32m) */}
                  <rect x={2} y={(pitchH - 403.2) / 2} width={165} height={403.2} />
                  {/* Left 6-yard Box (5.5m x 18.32m) */}
                  <rect x={2} y={(pitchH - 183.2) / 2} width={55} height={183.2} />
                  {/* Left Penalty Spot */}
                  <circle cx={110} cy={pitchH / 2} r={3.5} fill="rgba(255,255,255,0.7)" />
                  {/* Left Penalty Arc */}
                  <path d={`M 167 ${pitchH / 2 - 73} A 91.5 91.5 0 0 1 167 ${pitchH / 2 + 73}`} />

                  {/* Right Penalty Area (Attacking Target) */}
                  <rect x={pitchW - 167} y={(pitchH - 403.2) / 2} width={165} height={403.2} />
                  {/* Right 6-yard Box */}
                  <rect x={pitchW - 57} y={(pitchH - 183.2) / 2} width={55} height={183.2} />
                  {/* Right Penalty Spot */}
                  <circle cx={pitchW - 110} cy={pitchH / 2} r={3.5} fill="rgba(255,255,255,0.7)" />
                  {/* Right Penalty Arc */}
                  <path d={`M ${pitchW - 167} ${pitchH / 2 - 73} A 91.5 91.5 0 0 0 ${pitchW - 167} ${pitchH / 2 + 73}`} />

                  {/* Corner Arcs */}
                  <path d="M 2 18 A 16 16 0 0 0 18 2" />
                  <path d={`M ${pitchW - 18} 2 A 16 16 0 0 0 ${pitchW - 2} 18`} />
                  <path d={`M 2 ${pitchH - 18} A 16 16 0 0 1 18 ${pitchH - 2}`} />
                  <path d={`M ${pitchW - 18} ${pitchH - 2} A 16 16 0 0 1 ${pitchW - 2} ${pitchH - 18}`} />
                </g>

                {/* D3 Kernel Density Contours */}
                {showContours && (
                  <g style={{ mixBlendMode: 'screen' }}>
                    {contourPaths.map((contour) => (
                      <path
                        key={contour.id}
                        d={contour.d}
                        fill={contour.fill}
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth={0.75}
                      />
                    ))}
                  </g>
                )}

                {/* 6x3 Interactive Tactical Zone Grid Overlay */}
                {showZoneGrid && (
                  <g>
                    {zoneMatrix.map((z) => {
                      const zw = pitchW / 6;
                      const zh = pitchH / 3;
                      const zx = z.col * zw;
                      const zy = z.row * zh;
                      const isHovered =
                        hoveredZone?.col === z.col && hoveredZone?.row === z.row;
                      return (
                        <g
                          key={`zone-${z.col}-${z.row}`}
                          onMouseEnter={() => setHoveredZone(z)}
                          className="cursor-crosshair"
                        >
                          <rect
                            x={zx}
                            y={zy}
                            width={zw}
                            height={zh}
                            fill={
                              isHovered
                                ? 'rgba(16, 185, 129, 0.25)'
                                : 'rgba(0, 0, 0, 0.08)'
                            }
                            stroke={
                              isHovered
                                ? 'rgba(250, 204, 21, 0.85)'
                                : 'rgba(255, 255, 255, 0.16)'
                            }
                            strokeDasharray="6 4"
                            strokeWidth={isHovered ? 2 : 1}
                          />
                          <text
                            x={zx + zw / 2}
                            y={zy + zh / 2 - 4}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize={19}
                            fontWeight={900}
                            style={{ pointerEvents: 'none', textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}
                          >
                            {z.pct}%
                          </text>
                          <text
                            x={zx + zw / 2}
                            y={zy + zh / 2 + 16}
                            textAnchor="middle"
                            fill="#a7f3d0"
                            fontSize={11}
                            fontWeight={700}
                            style={{ pointerEvents: 'none' }}
                          >
                            {z.count} GPS pts
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* High-Speed Sprint Vectors (>25.2 km/h) */}
                {showSprints && (
                  <g>
                    {filteredSprints.map((sp) => {
                      const sx1 = xScale(sp.x1);
                      const sy1 = yScale(sp.y1);
                      const sx2 = xScale(sp.x2);
                      const sy2 = yScale(sp.y2);
                      return (
                        <g
                          key={sp.id}
                          className="cursor-pointer"
                          onMouseEnter={() =>
                            setHoveredPoint({
                              title: `Sprint Burst · ${sp.minute}' (${sp.half === 1 ? '1H' : '2H'})`,
                              detail: `Peak ${sp.peakSpeedKmh} km/h · ${sp.distanceM}m distance`,
                              px: (sx1 + sx2) / 2,
                              py: (sy1 + sy2) / 2,
                            })
                          }
                          onMouseLeave={() => setHoveredPoint(null)}
                        >
                          <line
                            x1={sx1}
                            y1={sy1}
                            x2={sx2}
                            y2={sy2}
                            stroke="#facc15"
                            strokeWidth={3.2}
                            strokeOpacity={0.9}
                            markerEnd="url(#sprintArrowHead)"
                          />
                          <circle cx={sx1} cy={sy1} r={4} fill="#facc15" />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Key Ball Action GPS Waypoints */}
                <g>
                  {actionWaypoints.map((pt, idx) => {
                    const cx = xScale(pt.x);
                    const cy = yScale(pt.y);
                    return (
                      <circle
                        key={`act-${idx}`}
                        cx={cx}
                        cy={cy}
                        r={6.5}
                        fill="#ffffff"
                        stroke="#059669"
                        strokeWidth={2.5}
                        className="cursor-pointer"
                        onMouseEnter={() =>
                          setHoveredPoint({
                            title: `${pt.action} · ${pt.minute}'`,
                            detail: `Velocity ${pt.speedKmh} km/h · (${pt.x.toFixed(0)}m, ${pt.y.toFixed(0)}m)`,
                            px: cx,
                            py: cy,
                          })
                        }
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    );
                  })}
                </g>

                {/* D3 Mean Tactical Centroid Marker */}
                {showAvgPosition && (
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() =>
                      setHoveredPoint({
                        title: `Mean Position · #${activePlayer.telemetry.number} ${activePlayer.telemetry.name}`,
                        detail: `Average pitch anchor: (${avgPosition.metersX}m, ${avgPosition.metersY}m)`,
                        px: avgPosition.px,
                        py: avgPosition.py,
                      })
                    }
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <circle
                      cx={avgPosition.px}
                      cy={avgPosition.py}
                      r={21}
                      fill="rgba(0,0,0,0.75)"
                      stroke="#10b981"
                      strokeWidth={3}
                    />
                    <circle
                      cx={avgPosition.px}
                      cy={avgPosition.py}
                      r={27}
                      fill="none"
                      stroke="rgba(16,185,129,0.5)"
                      strokeDasharray="4 3"
                      strokeWidth={1.5}
                    />
                    <text
                      x={avgPosition.px}
                      y={avgPosition.py + 5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={15}
                      fontWeight={900}
                    >
                      #{activePlayer.telemetry.number}
                    </text>
                  </g>
                )}
              </svg>

              {/* Floating Hover Telemetry Tooltip */}
              {hoveredPoint && (
                <div
                  className="pointer-events-none absolute z-20 px-3 py-2 rounded-xl bg-black/95 border border-emerald-400/70 shadow-2xl text-xs"
                  style={{
                    left: `${Math.min(72, Math.max(8, (hoveredPoint.px / pitchW) * 100))}%`,
                    top: `${Math.min(78, Math.max(10, (hoveredPoint.py / pitchH) * 100))}%`,
                    transform: 'translate(-50%, -115%)',
                  }}
                >
                  <div className="font-black text-emerald-400 uppercase tracking-wider text-[11px]">
                    {hoveredPoint.title}
                  </div>
                  <div className="text-neutral-200 text-[11px] font-medium whitespace-nowrap">
                    {hoveredPoint.detail}
                  </div>
                </div>
              )}
            </div>

            {/* Legend & Interactive Layer Toolbar */}
            <div className="px-4 py-3 bg-neutral-950/95 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-4">
              {/* Intensity Color Scale Legend */}
              <div className="flex items-center gap-2.5 text-[11px] text-neutral-300">
                <span className="font-bold uppercase tracking-wider text-neutral-400">Density:</span>
                <span>Low</span>
                <div className="flex h-2.5 w-28 rounded-full overflow-hidden border border-neutral-700">
                  {legendGradientStops.map((c, idx) => (
                    <span key={idx} className="flex-1 h-full" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <span className="text-emerald-400 font-bold">Peak</span>
              </div>

              {/* Layer Toggle Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'Contours', active: showContours, toggle: () => setShowContours((v) => !v), icon: Flame },
                  { label: '6×3 Zones', active: showZoneGrid, toggle: () => setShowZoneGrid((v) => !v), icon: Layers },
                  { label: 'Sprints', active: showSprints, toggle: () => setShowSprints((v) => !v), icon: Navigation },
                  { label: 'Avg Anchor', active: showAvgPosition, toggle: () => setShowAvgPosition((v) => !v), icon: MapPin },
                ].map((layer) => {
                  const Icon = layer.icon;
                  return (
                    <button
                      key={layer.label}
                      type="button"
                      onClick={layer.toggle}
                      aria-pressed={layer.active}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        layer.active
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{layer.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Kernel Bandwidth Smoothing Slider */}
          <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-neutral-300">
              <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-white uppercase tracking-wider">D3 Kernel Bandwidth:</strong>{' '}
                <span className="font-mono text-emerald-400 font-bold">{bandwidth}px</span>{' '}
                <span className="text-neutral-400">(Adjust spatial smoothing radius)</span>
              </span>
            </div>
            <input
              type="range"
              aria-label="D3 heatmap kernel bandwidth"
              min={14}
              max={42}
              step={2}
              value={bandwidth}
              onChange={(e) => setBandwidth(Number(e.target.value))}
              className="w-full sm:w-52 accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Match Telemetry & Spatial Readout Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Fixture Summary Card */}
          <div className="bg-neutral-900/90 p-5 rounded-2xl border border-emerald-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                {activeFixture.competition}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-black">
                {activeFixture.possessionPct}% Team Poss.
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <h4 className="text-xl font-black text-white font-heading uppercase">
                {activeFixture.opponent}
              </h4>
              <span className="font-heading font-black text-2xl text-emerald-400">
                {activeFixture.scoreline}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400">{activeFixture.venue}</p>
          </div>

          {/* Spatial Telemetry KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                <Activity className="w-3 h-3 text-emerald-400" /> GPS Samples
              </span>
              <div className="text-2xl font-black text-white font-heading mt-1">
                {filteredSamples.length}
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold">
                Mean ({avgPosition.metersX}m, {avgPosition.metersY}m)
              </span>
            </div>

            <div className="bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                <Gauge className="w-3 h-3 text-emerald-400" /> Mean Pace
              </span>
              <div className="text-2xl font-black text-emerald-400 font-heading mt-1">
                {meanPeriodSpeed} <span className="text-xs text-neutral-400">km/h</span>
              </div>
              <span className="text-[10px] text-neutral-400">
                Peak {activePlayer.telemetry.topSpeedKmh} km/h
              </span>
            </div>

            <div className="bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                <Navigation className="w-3 h-3 text-amber-400" /> High-Speed Runs
              </span>
              <div className="text-2xl font-black text-amber-400 font-heading mt-1">
                {filteredSprints.length} <span className="text-xs text-neutral-400">bursts</span>
              </div>
              <span className="text-[10px] text-neutral-400">&gt;25.2 km/h Zone 6</span>
            </div>

            <div className="bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                <Flame className="w-3 h-3 text-emerald-400" /> Att. 3rd Share
              </span>
              <div className="text-2xl font-black text-white font-heading mt-1">
                {attackingThirdPct}%
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold">Final 35m Entries</span>
            </div>
          </div>

          {/* Dominant / Hovered Tactical Zone Card */}
          <div className="bg-neutral-900/90 p-5 rounded-2xl border border-emerald-500/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                {hoveredZone ? 'Inspected Tactical Zone' : 'Highest Occupancy Zone'}
              </span>
              <span className="text-xs font-mono font-bold text-white">
                {(hoveredZone || topZone).pct}% share
              </span>
            </div>
            <div className="text-sm font-bold text-white">
              {(hoveredZone || topZone).label}
            </div>
            <div className="w-full h-2 rounded-full bg-black border border-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
                style={{ width: `${Math.min(100, (hoveredZone || topZone).pct * 2.5)}%` }}
              />
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed pt-1">
              {activePlayer.summaryNote}
            </p>
          </div>

          {/* Key Actions Feed */}
          <div className="bg-neutral-900/90 p-4 rounded-2xl border border-neutral-800 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
              Logged Match Events ({actionWaypoints.length})
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {actionWaypoints.slice(0, 5).map((ev, idx) => (
                <div
                  key={`ev-row-${idx}`}
                  className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-black/70 border border-neutral-800"
                >
                  <span className="font-bold text-white">
                    <span className="text-emerald-400 font-mono mr-1.5">{ev.minute}&apos;</span>
                    {ev.action}
                  </span>
                  <span className="text-neutral-400 font-mono">{ev.speedKmh} km/h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
