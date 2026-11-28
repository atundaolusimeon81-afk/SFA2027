import { useState, useMemo } from 'react';
import { SQUAD_PLAYERS, TECHNICAL_STAFF, Player } from '../data/clubData';
import { Users, Award, Shield, ArrowRight, X, Sparkles, GitCompareArrows, ArrowLeftRight } from 'lucide-react';
import { BlurUpImage } from './BlurUpImage';

interface SquadSectionProps {
  onCustomizeJersey: (playerName: string, playerNum: number) => void;
}

type BenchmarkFilterId = 'none' | 'goals10' | 'assists5' | 'ga15' | 'rating85' | 'clean10';

interface BenchmarkDef {
  id: BenchmarkFilterId;
  label: string;
  check: (p: Player) => boolean;
}

const BENCHMARKS: BenchmarkDef[] = [
  { id: 'none', label: 'All Stats', check: () => true },
  { id: 'goals10', label: '10+ Goals', check: (p) => p.goals >= 10 },
  { id: 'assists5', label: '5+ Assists', check: (p) => p.assists >= 5 },
  { id: 'ga15', label: '15+ G+A', check: (p) => p.goals + p.assists >= 15 },
  { id: 'rating85', label: '8.5+ Rating', check: (p) => p.rating >= 8.5 },
  { id: 'clean10', label: '10+ Clean Sheets', check: (p) => (p.cleanSheets ?? 0) >= 10 },
];

export function SquadSection({ onCustomizeJersey }: SquadSectionProps) {
  const [filter, setFilter] = useState<string>('All');
  const [benchmark, setBenchmark] = useState<BenchmarkFilterId>('none');
  const [qualifyingOnly, setQualifyingOnly] = useState<boolean>(false);
  const [compareIds, setCompareIds] = useState<[string, string]>([
    SQUAD_PLAYERS.find((p) => p.number === 14)?.id || SQUAD_PLAYERS[0].id,
    SQUAD_PLAYERS.find((p) => p.number === 8)?.id || SQUAD_PLAYERS[1].id,
  ]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const activeBenchmark = useMemo(
    () => BENCHMARKS.find((b) => b.id === benchmark) || BENCHMARKS[0],
    [benchmark]
  );

  const positionFilteredPlayers = useMemo(() => {
    return SQUAD_PLAYERS.filter((player) => {
      if (filter === 'All') return true;
      if (filter === 'Goalkeepers') return player.position === 'Goalkeeper';
      if (filter === 'Defenders') return player.position === 'Defender';
      if (filter === 'Midfielders') return player.position === 'Midfielder';
      if (filter === 'Forwards') return player.position === 'Forward';
      return true;
    });
  }, [filter]);

  const qualifyingCount = useMemo(
    () =>
      benchmark === 'none'
        ? positionFilteredPlayers.length
        : positionFilteredPlayers.filter((p) => activeBenchmark.check(p)).length,
    [positionFilteredPlayers, benchmark, activeBenchmark]
  );

  const filteredPlayers = useMemo(() => {
    if (benchmark !== 'none' && qualifyingOnly) {
      return positionFilteredPlayers.filter((p) => activeBenchmark.check(p));
    }
    return positionFilteredPlayers;
  }, [positionFilteredPlayers, benchmark, qualifyingOnly, activeBenchmark]);

  const comparePlayerA = useMemo(
    () => SQUAD_PLAYERS.find((p) => p.id === compareIds[0]) || null,
    [compareIds]
  );
  const comparePlayerB = useMemo(
    () => SQUAD_PLAYERS.find((p) => p.id === compareIds[1]) || null,
    [compareIds]
  );

  const togglePlayerCompare = (playerId: string) => {
    setCompareIds(([a, b]) => {
      if (a === playerId) return ['', b];
      if (b === playerId) return [a, ''];
      if (!a) return [playerId, b];
      if (!b) return [a, playerId];
      return [b, playerId];
    });
  };

  const swapComparedPlayers = () => {
    setCompareIds(([a, b]) => [b, a]);
  };

  const comparisonRows = useMemo(() => {
    if (!comparePlayerA || !comparePlayerB) return [];
    return [
      {
        label: 'Appearances',
        valA: comparePlayerA.appearances,
        valB: comparePlayerB.appearances,
        fmtA: String(comparePlayerA.appearances),
        fmtB: String(comparePlayerB.appearances),
        higherWins: true,
      },
      {
        label: 'Goals Scored',
        valA: comparePlayerA.goals,
        valB: comparePlayerB.goals,
        fmtA: String(comparePlayerA.goals),
        fmtB: String(comparePlayerB.goals),
        higherWins: true,
      },
      {
        label: 'Assists',
        valA: comparePlayerA.assists,
        valB: comparePlayerB.assists,
        fmtA: String(comparePlayerA.assists),
        fmtB: String(comparePlayerB.assists),
        higherWins: true,
      },
      {
        label: 'Goal Contributions (G+A)',
        valA: comparePlayerA.goals + comparePlayerA.assists,
        valB: comparePlayerB.goals + comparePlayerB.assists,
        fmtA: String(comparePlayerA.goals + comparePlayerA.assists),
        fmtB: String(comparePlayerB.goals + comparePlayerB.assists),
        higherWins: true,
      },
      {
        label: 'Match Rating',
        valA: comparePlayerA.rating,
        valB: comparePlayerB.rating,
        fmtA: comparePlayerA.rating.toFixed(1),
        fmtB: comparePlayerB.rating.toFixed(1),
        higherWins: true,
      },
      {
        label: 'Clean Sheets',
        valA: comparePlayerA.cleanSheets ?? 0,
        valB: comparePlayerB.cleanSheets ?? 0,
        fmtA: comparePlayerA.cleanSheets !== undefined ? String(comparePlayerA.cleanSheets) : '—',
        fmtB: comparePlayerB.cleanSheets !== undefined ? String(comparePlayerB.cleanSheets) : '—',
        higherWins: true,
      },
      {
        label: 'Age',
        valA: comparePlayerA.age,
        valB: comparePlayerB.age,
        fmtA: `${comparePlayerA.age} yrs`,
        fmtB: `${comparePlayerB.age} yrs`,
        higherWins: false,
      },
    ];
  }, [comparePlayerA, comparePlayerB]);

  const compareSummary = useMemo(() => {
    let leadsA = 0;
    let leadsB = 0;
    for (const row of comparisonRows) {
      if (row.valA === row.valB) continue;
      if (row.higherWins) {
        if (row.valA > row.valB) leadsA += 1;
        else leadsB += 1;
      }
    }
    return { leadsA, leadsB };
  }, [comparisonRows]);

  return (
    <section id="squad" className="py-20 bg-white text-neutral-900 border-t border-emerald-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-6">
          <div>
            <div className="text-emerald-700 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Simolat Sporting FC First Team</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-black font-heading mt-1 uppercase tracking-tight">
              Meet The Lions Squad
            </h2>
            <p className="text-sm text-neutral-600 mt-2 max-w-xl">
              Engineered with world-class international stars and elite academy graduates, led by Head Coach Simeon Atundaolu.
            </p>
          </div>

          {/* Position Filter segment */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-neutral-100 rounded-xl border border-neutral-300">
            {['All', 'Goalkeepers', 'Defenders', 'Midfielders', 'Forwards', 'Staff'].map((pos) => (
              <button
                key={pos}
                onClick={() => setFilter(pos)}
                className={`px-3.5 py-1.5 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  filter === pos
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-neutral-600 hover:text-black hover:bg-neutral-200'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        {/* Performance Benchmark Highlight Filter Bar */}
        {filter !== 'Staff' && (
          <div className="mb-8 bg-neutral-50 border border-neutral-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-800 mr-1">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Performance Benchmark:
              </span>
              {BENCHMARKS.map((bm) => {
                const count = positionFilteredPlayers.filter((p) => bm.check(p)).length;
                const active = benchmark === bm.id;
                return (
                  <button
                    key={bm.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBenchmark(bm.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
                      active
                        ? 'bg-neutral-900 text-amber-300 border-amber-400 shadow-sm'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-emerald-500 hover:text-emerald-800'
                    }`}
                  >
                    <span>{bm.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                        active ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {benchmark !== 'none' && (
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-lg">
                  {qualifyingCount} qualifying player{qualifyingCount === 1 ? '' : 's'} highlighted
                </span>
                <button
                  type="button"
                  onClick={() => setQualifyingOnly((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    qualifyingOnly
                      ? 'bg-emerald-700 text-white border-emerald-800'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  {qualifyingOnly ? 'Showing Qualifying Only' : 'Filter to Qualifying Only'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Technical Staff Tab View */}
        {filter === 'Staff' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TECHNICAL_STAFF.map((staff, idx) => (
              <div 
                key={idx}
                className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 text-center hover:border-amber-500/40 transition-all shadow-xl"
              >
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-blue-950 to-slate-800 border-2 border-amber-400/60 flex items-center justify-center text-3xl mb-4 shadow-lg">
                  👔
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  {staff.role}
                </span>
                <h4 className="text-lg font-bold text-white mt-1">{staff.name}</h4>
                <p className="text-xs text-slate-400 mt-2">{staff.exp}</p>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                  Origin: {staff.nationality}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Players Directory Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPlayers.map((player) => {
                const isBenchmarkActive = benchmark !== 'none';
                const meetsBenchmark = !isBenchmarkActive || activeBenchmark.check(player);
                const isCompareA = compareIds[0] === player.id;
                const isCompareB = compareIds[1] === player.id;
                const isCompared = isCompareA || isCompareB;

                return (
                  <div
                    key={player.id}
                    onClick={() => setSelectedPlayer(player)}
                    className={`group relative bg-white rounded-2xl border-2 transition-all duration-300 overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${
                      isBenchmarkActive && meetsBenchmark
                        ? 'border-amber-400 ring-2 ring-emerald-500/50 shadow-emerald-500/15'
                        : isBenchmarkActive && !meetsBenchmark
                          ? 'border-neutral-200 opacity-50 hover:opacity-100'
                          : isCompared
                            ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                            : 'border-neutral-200 hover:border-emerald-500'
                    }`}
                  >
                    {/* Top card banner */}
                    <div className="relative h-48 bg-gradient-to-b from-black via-neutral-950 to-neutral-900 p-4 flex flex-col justify-between overflow-hidden">
                      
                      {/* Background Watermark Number */}
                      <span className="absolute -right-2 -top-6 text-9xl font-black text-neutral-800/40 select-none font-heading group-hover:text-emerald-500/10 transition-colors">
                        {player.number}
                      </span>

                      {/* Badges */}
                      <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-emerald-300 px-2.5 py-0.5 rounded-full bg-black/80 border border-emerald-500/40 backdrop-blur-sm">
                          {player.position}
                        </span>
                        {isBenchmarkActive && meetsBenchmark ? (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-black shadow flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {activeBenchmark.label}
                          </span>
                        ) : player.isCaptain ? (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-400 text-black shadow">
                            Captain ©
                          </span>
                        ) : player.isStarPlayer ? (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white text-black shadow flex items-center gap-1">
                            <Award className="w-3 h-3 text-emerald-600" /> Top Form
                          </span>
                        ) : null}
                      </div>

                      {/* Player Image / Avatar Visual */}
                      <div className="relative z-10 flex items-end justify-between mt-auto">
                        {player.photoUrl ? (
                          <div className="w-24 h-24 rounded-xl overflow-hidden border-2 border-emerald-400 shadow-xl bg-black">
                            <BlurUpImage
                              src={player.photoUrl}
                              alt={player.name}
                              placeholderTone="emerald"
                              referrerPolicy="no-referrer"
                              wrapperClassName="w-full h-full"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-xl bg-neutral-900 border border-neutral-700 flex flex-col items-center justify-center text-center p-2 shadow-lg">
                            <Shield className="w-6 h-6 text-emerald-400 mb-1" />
                            <span className="text-[10px] font-bold text-neutral-300"># {player.number}</span>
                          </div>
                        )}

                        <div className="text-right">
                          <div className="text-4xl font-black text-emerald-400 font-heading">
                            #{player.number}
                          </div>
                          <div className="text-xs text-neutral-400 font-medium">
                            Rating: <strong className="text-white">{player.rating}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Body Info (White Surface) */}
                    <div className="p-5 space-y-4 bg-white">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium">
                          <span>{player.flag}</span>
                          <span>{player.nationality}</span>
                          <span>·</span>
                          <span>{player.age} yrs</span>
                        </div>
                        <h3 className="text-lg font-black text-black mt-1 group-hover:text-emerald-700 transition-colors uppercase font-heading tracking-wide">
                          {player.name}
                        </h3>
                      </div>

                      {/* Quick Stat Pill Row */}
                      <div className="grid grid-cols-3 gap-2 text-center bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
                        <div>
                          <div className="text-sm font-black text-black">{player.appearances}</div>
                          <div className="text-[10px] uppercase font-bold text-neutral-500">Apps</div>
                        </div>
                        <div>
                          <div className="text-sm font-black text-emerald-600">
                            {player.position === 'Goalkeeper' ? player.cleanSheets : player.goals}
                          </div>
                          <div className="text-[10px] uppercase font-bold text-neutral-500">
                            {player.position === 'Goalkeeper' ? 'Clean Sh' : 'Goals'}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-black text-neutral-800">
                            {player.position === 'Goalkeeper' ? player.height : player.assists}
                          </div>
                          <div className="text-[10px] uppercase font-bold text-neutral-500">
                            {player.position === 'Goalkeeper' ? 'Height' : 'Assists'}
                          </div>
                        </div>
                      </div>

                      {/* Action Link & Compare Toggle */}
                      <div className="flex items-center justify-between gap-2 text-xs pt-1">
                        <span className="font-bold text-emerald-700 group-hover:text-emerald-900 inline-flex items-center gap-1">
                          Dossier <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePlayerCompare(player.id);
                          }}
                          aria-pressed={isCompared}
                          className={`px-2.5 py-1 rounded-lg font-extrabold text-[11px] border transition-colors cursor-pointer ${
                            isCompareA
                              ? 'bg-emerald-700 text-white border-emerald-800'
                              : isCompareB
                                ? 'bg-amber-400 text-black border-amber-500'
                                : 'bg-neutral-100 text-neutral-700 border-neutral-300 hover:border-emerald-600 hover:text-emerald-800'
                          }`}
                        >
                          {isCompareA ? 'Player A ✓' : isCompareB ? 'Player B ✓' : '+ Compare'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Side-by-Side Two-Player Comparative Stats Table */}
            <div className="mt-12 bg-white border-2 border-neutral-200 rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-neutral-950 text-white px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-500/30">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <GitCompareArrows className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-heading uppercase tracking-wide text-white">
                      Squad Directory Head-to-Head Comparison
                    </h3>
                    <p className="text-xs text-neutral-300">
                      Click “+ Compare” on any two player cards above or choose two players below to compare stats side by side.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Select Player A to compare"
                    value={compareIds[0]}
                    onChange={(e) => setCompareIds(([, b]) => [e.target.value, b])}
                    className="bg-neutral-900 text-white border border-emerald-500/50 rounded-lg px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="">Select Player A...</option>
                    {SQUAD_PLAYERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.number} {p.name} ({p.positionShort})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={swapComparedPlayers}
                    title="Swap Player A and Player B"
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-neutral-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Swap
                  </button>

                  <select
                    aria-label="Select Player B to compare"
                    value={compareIds[1]}
                    onChange={(e) => setCompareIds(([a]) => [a, e.target.value])}
                    className="bg-neutral-900 text-white border border-amber-400/60 rounded-lg px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="">Select Player B...</option>
                    {SQUAD_PLAYERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.number} {p.name} ({p.positionShort})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {comparePlayerA && comparePlayerB ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-neutral-100 border-b border-neutral-200">
                        <th className="py-3.5 px-5 text-xs font-black uppercase tracking-wider text-neutral-600 w-1/3">
                          Metric
                        </th>
                        <th className="py-3.5 px-5 text-center border-l border-neutral-200 w-1/3">
                          <div className="text-xs font-black uppercase text-emerald-700">
                            Player A · #{comparePlayerA.number}
                          </div>
                          <div className="text-base font-black text-black font-heading">
                            {comparePlayerA.name}
                          </div>
                          <div className="text-[11px] font-semibold text-neutral-500">
                            {comparePlayerA.position} · {comparePlayerA.marketValue}
                          </div>
                        </th>
                        <th className="py-3.5 px-5 text-center border-l border-neutral-200 w-1/3">
                          <div className="text-xs font-black uppercase text-amber-700">
                            Player B · #{comparePlayerB.number}
                          </div>
                          <div className="text-base font-black text-black font-heading">
                            {comparePlayerB.name}
                          </div>
                          <div className="text-[11px] font-semibold text-neutral-500">
                            {comparePlayerB.position} · {comparePlayerB.marketValue}
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonRows.map((row) => {
                        const aLeads = row.higherWins && row.valA > row.valB;
                        const bLeads = row.higherWins && row.valB > row.valA;
                        return (
                          <tr key={row.label} className="border-b border-neutral-100 hover:bg-neutral-50">
                            <td className="py-3 px-5 font-bold text-neutral-700">{row.label}</td>
                            <td
                              className={`py-3 px-5 text-center border-l border-neutral-200 font-black tabular-nums ${
                                aLeads ? 'bg-emerald-50 text-emerald-800' : 'text-neutral-900'
                              }`}
                            >
                              <span>{row.fmtA}</span>
                              {aLeads && (
                                <span className="ml-2 text-[10px] font-black uppercase bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                                  Lead
                                </span>
                              )}
                            </td>
                            <td
                              className={`py-3 px-5 text-center border-l border-neutral-200 font-black tabular-nums ${
                                bLeads ? 'bg-amber-50 text-amber-900' : 'text-neutral-900'
                              }`}
                            >
                              <span>{row.fmtB}</span>
                              {bLeads && (
                                <span className="ml-2 text-[10px] font-black uppercase bg-amber-400 text-black px-1.5 py-0.5 rounded">
                                  Lead
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-neutral-50 font-bold text-xs text-neutral-700">
                        <td className="py-3 px-5 uppercase tracking-wider">Category Advantage</td>
                        <td className="py-3 px-5 text-center border-l border-neutral-200 text-emerald-800 font-black">
                          {compareSummary.leadsA} leading metrics
                        </td>
                        <td className="py-3 px-5 text-center border-l border-neutral-200 text-amber-800 font-black">
                          {compareSummary.leadsB} leading metrics
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-sm font-semibold text-neutral-600">
                  Select two players from the squad directory above to view their comparative stats side-by-side.
                </div>
              )}
            </div>
          </>
        )}

      </div>

      {/* Player Detail Modal */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-500/40 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="relative bg-gradient-to-r from-blue-950 via-slate-900 to-amber-950/60 p-6 border-b border-slate-800">
              <button
                onClick={() => setSelectedPlayer(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/60 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-lg shrink-0 overflow-hidden">
                  {selectedPlayer.photoUrl ? (
                    <img 
                      src={selectedPlayer.photoUrl} 
                      alt={selectedPlayer.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="font-heading font-black text-amber-400 text-2xl">
                      #{selectedPlayer.number}
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold uppercase tracking-wider">
                    <span>{selectedPlayer.flag} {selectedPlayer.nationality}</span>
                    <span>·</span>
                    <span>{selectedPlayer.position}</span>
                  </div>
                  <h3 className="text-2xl font-black text-white font-heading mt-0.5 uppercase">
                    {selectedPlayer.fullName}
                  </h3>
                  <div className="text-xs text-slate-400 font-medium">
                    Squad #{selectedPlayer.number} · Market Value: <span className="text-emerald-400 font-bold">{selectedPlayer.marketValue}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5">
              {/* Detailed Metrics */}
              <div className="grid grid-cols-4 gap-2 text-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <div className="text-lg font-black text-white font-heading">{selectedPlayer.appearances}</div>
                  <div className="text-[10px] uppercase text-slate-400">Match Apps</div>
                </div>
                <div>
                  <div className="text-lg font-black text-emerald-400 font-heading">
                    {selectedPlayer.position === 'Goalkeeper' ? (selectedPlayer.cleanSheets ?? 0) : selectedPlayer.goals}
                  </div>
                  <div className="text-[10px] uppercase text-slate-400">
                    {selectedPlayer.position === 'Goalkeeper' ? 'Clean Sheets' : 'Goals'}
                  </div>
                </div>
                <div>
                  <div className="text-lg font-black text-amber-400 font-heading">{selectedPlayer.assists}</div>
                  <div className="text-[10px] uppercase text-slate-400">Assists</div>
                </div>
                <div>
                  <div className="text-lg font-black text-blue-400 font-heading">{selectedPlayer.rating}</div>
                  <div className="text-[10px] uppercase text-slate-400">Match Rating</div>
                </div>
              </div>

              {/* Bio & Scouting Report */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Tactical Profile & Scouting Report
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  {selectedPlayer.bio}
                </p>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => {
                    onCustomizeJersey(selectedPlayer.name, selectedPlayer.number);
                    setSelectedPlayer(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all"
                >
                  Order Official #{selectedPlayer.number} Jersey
                </button>
                <button
                  onClick={() => setSelectedPlayer(null)}
                  className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
