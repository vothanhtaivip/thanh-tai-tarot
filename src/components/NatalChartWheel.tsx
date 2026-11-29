import React, { useMemo, useState } from 'react';
import { ZODIAC_SIGNS } from '../data/astrology/knowledge';
import type { NatalChartResult, PlanetPlacement } from '../engines/astrologyEngine';

interface Props {
  chart: NatalChartResult;
  selectedPlanetId: string | null;
  onSelectPlanet: (id: string | null) => void;
}

const CX = 280;
const CY = 280;
const R_OUTER = 256;
const R_SIGN_INNER = 216;
const R_HOUSE_INNER = 136;
const R_PLANET = 178;
const R_ASPECT = 132;

const ELEMENT_FILL: Record<string, string> = {
  Lửa: 'rgba(239, 68, 68, 0.14)',
  Đất: 'rgba(34, 197, 94, 0.12)',
  Khí: 'rgba(234, 179, 8, 0.12)',
  Nước: 'rgba(56, 189, 248, 0.14)',
};

const ELEMENT_STROKE: Record<string, string> = {
  Lửa: '#f87171',
  Đất: '#4ade80',
  Khí: '#facc15',
  Nước: '#38bdf8',
};

/**
 * Convert ecliptic longitude (deg) to SVG angle (radians)
 * Ascendant sits at 180 deg (9 o'clock), Zodiac increases counter-clockwise!
 */
function lonToSvgRad(lon: number, ascendant: number): number {
  const deg = 180 - (lon - ascendant);
  return (deg * Math.PI) / 180;
}

function polarToXY(r: number, rad: number): { x: number; y: number } {
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

function describeArcSector(
  rInner: number,
  rOuter: number,
  startLon: number,
  endLon: number,
  asc: number
): string {
  const a1 = lonToSvgRad(startLon, asc);
  const a2 = lonToSvgRad(endLon, asc);
  const p1 = polarToXY(rOuter, a1);
  const p2 = polarToXY(rOuter, a2);
  const p3 = polarToXY(rInner, a2);
  const p4 = polarToXY(rInner, a1);
  // Counter-clockwise in SVG is sweep-flag = 0
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * Spread out tightly clustered planets visually (stellium anti-collision)
 */
function computeVisualAngles(planets: PlanetPlacement[], minGapDeg = 11): Record<string, number> {
  const sorted = [...planets].sort((a, b) => a.longitude - b.longitude);
  const angles = sorted.map((p) => p.longitude);

  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < angles.length; i++) {
      const nextIdx = (i + 1) % angles.length;
      let diff = angles[nextIdx] - angles[i];
      if (nextIdx === 0) diff += 360;
      if (diff < minGapDeg) {
        const push = (minGapDeg - diff) / 2;
        angles[i] = (angles[i] - push + 360) % 360;
        angles[nextIdx] = (angles[nextIdx] + push) % 360;
      }
    }
  }

  const map: Record<string, number> = {};
  sorted.forEach((p, idx) => {
    map[p.id] = angles[idx];
  });
  return map;
}

export const NatalChartWheel: React.FC<Props> = ({
  chart,
  selectedPlanetId,
  onSelectPlanet,
}) => {
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const activeId = hoveredPlanetId ?? selectedPlanetId;

  const visualAngles = useMemo(() => computeVisualAngles(chart.planets, 11.5), [chart.planets]);

  const planetById = useMemo(
    () => Object.fromEntries(chart.planets.map((p) => [p.id, p])),
    [chart.planets]
  );

  const asc = chart.ascendant;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 560 560"
        className="w-full max-w-[540px] h-auto select-none drop-shadow-[0_0_32px_rgba(200,162,88,0.08)]"
        role="img"
        aria-label="Biểu đồ Bản Đồ Sao"
      >
        <defs>
          <radialGradient id="wheelBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#141826" />
            <stop offset="70%" stopColor="#0e111b" />
            <stop offset="100%" stopColor="#090b12" />
          </radialGradient>
        </defs>

        {/* Base circle */}
        <circle cx={CX} cy={CY} r={R_OUTER} fill="url(#wheelBg)" stroke="#c8a258" strokeOpacity="0.45" strokeWidth="1.5" />

        {/* 12 Zodiac Sign Sectors */}
        {ZODIAC_SIGNS.map((sign) => {
          const startLon = sign.index * 30;
          const endLon = startLon + 30;
          const midRad = lonToSvgRad(startLon + 15, asc);
          const labelPos = polarToXY((R_OUTER + R_SIGN_INNER) / 2, midRad);
          return (
            <g key={sign.id}>
              <path
                d={describeArcSector(R_SIGN_INNER, R_OUTER, startLon, endLon, asc)}
                fill={ELEMENT_FILL[sign.element]}
                stroke="#c8a258"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={ELEMENT_STROKE[sign.element]}
                fontSize="17"
                fontWeight="600"
              >
                {sign.glyph}
              </text>
            </g>
          );
        })}

        {/* Degree tick marks every 5° */}
        {Array.from({ length: 72 }, (_, i) => {
          const lon = i * 5;
          const isMajor = lon % 30 === 0;
          const rad = lonToSvgRad(lon, asc);
          const p1 = polarToXY(R_SIGN_INNER, rad);
          const p2 = polarToXY(R_SIGN_INNER - (isMajor ? 8 : 4), rad);
          return (
            <line
              key={lon}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#c8a258"
              strokeOpacity={isMajor ? 0.55 : 0.2}
              strokeWidth={isMajor ? 1.2 : 0.7}
            />
          );
        })}

        {/* Inner rings */}
        <circle cx={CX} cy={CY} r={R_SIGN_INNER} fill="none" stroke="#c8a258" strokeOpacity="0.4" strokeWidth="1.2" />
        <circle cx={CX} cy={CY} r={R_HOUSE_INNER} fill="#0b0d15" stroke="#c8a258" strokeOpacity="0.35" strokeWidth="1" />

        {/* 12 House Cusps */}
        {chart.houseCusps.map((cuspLon, idx) => {
          const isAngle = idx === 0 || idx === 3 || idx === 6 || idx === 9;
          const rad = lonToSvgRad(cuspLon, asc);
          const pOut = polarToXY(R_SIGN_INNER, rad);
          const pIn = polarToXY(R_HOUSE_INNER, rad);

          // House number placed midway to next cusp
          const nextCusp = chart.houseCusps[(idx + 1) % 12];
          let span = nextCusp - cuspLon;
          if (span < 0) span += 360;
          const midRad = lonToSvgRad((cuspLon + span / 2) % 360, asc);
          const numPos = polarToXY(R_HOUSE_INNER + 14, midRad);

          return (
            <g key={idx}>
              <line
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke={isAngle ? '#e5c176' : '#64748b'}
                strokeOpacity={isAngle ? 0.85 : 0.35}
                strokeWidth={isAngle ? 1.7 : 0.9}
                strokeDasharray={isAngle ? undefined : '3 3'}
              />
              <text
                x={numPos.x}
                y={numPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#94a3b8"
                fontSize="10"
                className="font-mono-tech"
              >
                {idx + 1}
              </text>
            </g>
          );
        })}

        {/* AC / DC / MC / IC Axis Badges */}
        {[
          { label: 'AC', lon: chart.ascendant },
          { label: 'DC', lon: chart.descendant },
          { label: 'MC', lon: chart.midheaven },
          { label: 'IC', lon: chart.ic },
        ].map((pt) => {
          const rad = lonToSvgRad(pt.lon, asc);
          const pos = polarToXY(R_OUTER + 12, rad);
          const clampedX = Math.max(16, Math.min(544, pos.x));
          const clampedY = Math.max(14, Math.min(546, pos.y));
          return (
            <text
              key={pt.label}
              x={clampedX}
              y={clampedY}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#e5c176"
              fontSize="10.5"
              fontWeight="700"
              className="font-mono-tech"
            >
              {pt.label}
            </text>
          );
        })}

        {/* Aspect Lines inside inner wheel */}
        {chart.aspects.map((asp, idx) => {
          const p1 = planetById[asp.p1Id];
          const p2 = planetById[asp.p2Id];
          if (!p1 || !p2) return null;
          const pos1 = polarToXY(R_ASPECT, lonToSvgRad(p1.longitude, asc));
          const pos2 = polarToXY(R_ASPECT, lonToSvgRad(p2.longitude, asc));
          const isHighlighted = !activeId || asp.p1Id === activeId || asp.p2Id === activeId;
          return (
            <line
              key={`${asp.p1Id}-${asp.p2Id}-${idx}`}
              x1={pos1.x}
              y1={pos1.y}
              x2={pos2.x}
              y2={pos2.y}
              stroke={asp.rule.color}
              strokeOpacity={activeId ? (isHighlighted ? 0.92 : 0.08) : 0.42}
              strokeWidth={isHighlighted && activeId ? 1.8 : 1}
            />
          );
        })}

        {/* Planets & Leader Lines */}
        {chart.planets.map((p) => {
          const trueRad = lonToSvgRad(p.longitude, asc);
          const visRad = lonToSvgRad(visualAngles[p.id], asc);
          const tickOut = polarToXY(R_SIGN_INNER - 2, trueRad);
          const tickIn = polarToXY(R_PLANET + 14, visRad);
          const nodePos = polarToXY(R_PLANET, visRad);
          const isSelected = activeId === p.id;

          return (
            <g
              key={p.id}
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredPlanetId(p.id)}
              onMouseLeave={() => setHoveredPlanetId(null)}
              onClick={() => onSelectPlanet(selectedPlanetId === p.id ? null : p.id)}
            >
              <line
                x1={tickOut.x}
                y1={tickOut.y}
                x2={tickIn.x}
                y2={tickIn.y}
                stroke={isSelected ? '#f7e7c4' : '#94a3b8'}
                strokeOpacity={isSelected ? 0.9 : 0.4}
                strokeWidth={isSelected ? 1.3 : 0.8}
              />
              <circle
                cx={nodePos.x}
                cy={nodePos.y}
                r={isSelected ? 14 : 12}
                fill={isSelected ? '#2a2214' : '#131724'}
                stroke={isSelected ? '#f7e7c4' : ELEMENT_STROKE[p.sign.element]}
                strokeWidth={isSelected ? 1.8 : 1.1}
              />
              <text
                x={nodePos.x}
                y={nodePos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isSelected ? '#fffbeb' : '#f1ece1'}
                fontSize="13.5"
                fontWeight="600"
              >
                {p.info.glyph}
              </text>
              {p.isRetrograde && p.id !== 'NorthNode' && p.id !== 'SouthNode' && (
                <text
                  x={nodePos.x + 11}
                  y={nodePos.y + 9}
                  fill="#fb7185"
                  fontSize="7.5"
                  fontWeight="700"
                  className="font-mono-tech"
                >
                  Rx
                </text>
              )}
            </g>
          );
        })}

        {/* Center subtle crosshair */}
        <circle cx={CX} cy={CY} r={3} fill="#c8a258" fillOpacity="0.6" />
      </svg>

      {/* Active hover/selected planet mini bar */}
      <div className="mt-2 min-h-[44px] w-full max-w-[520px] rounded-xl border border-[#2a2d3d] bg-[#11131d]/90 px-4 py-2 text-xs text-[#cbd5e1] flex items-center justify-between gap-3">
        {activeId && planetById[activeId] ? (
          <>
            <div className="flex items-center gap-2">
              <span className="text-lg text-[#e5c176]">{planetById[activeId].info.glyph}</span>
              <div>
                <span className="font-semibold text-[#f7e7c4]">
                  {planetById[activeId].info.nameVi}
                </span>
                <span className="mx-1.5 text-[#64748b]">•</span>
                <span>
                  {planetById[activeId].degFormatted} {planetById[activeId].sign.nameVi} ({planetById[activeId].sign.glyph})
                </span>
                <span className="mx-1.5 text-[#64748b]">•</span>
                <span className="text-[#94a3b8] whitespace-nowrap">Nhà {planetById[activeId].house}</span>
                {planetById[activeId].isRetrograde &&
                  activeId !== 'NorthNode' &&
                  activeId !== 'SouthNode' && (
                    <span className="ml-1.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                      Nghịch hành Rx
                    </span>
                  )}
              </div>
            </div>
            <span className="text-[11px] text-[#c8a258] shrink-0">
              {planetById[activeId].dignity}
            </span>
          </>
        ) : (
          <span className="text-[#94a3b8] w-full text-center">
            Di chuột hoặc bấm vào bất kỳ hành tinh nào trên vòng tròn để soi góc chiếu & vị trí chi tiết
          </span>
        )}
      </div>
    </div>
  );
};
