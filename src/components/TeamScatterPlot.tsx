import { useMemo, useState, useEffect } from 'react';
import { TYPE_META, TYPE_ORDER } from '../data/resultCopy';
import { formatMixedName } from '../lib/scoring';
import type { DiscType, DiscScores, NameDisplayMode, Participant } from '../types';

interface Props {
  participants: Participant[];
  nameMode: NameDisplayMode;
  showScores: boolean;
  selectedId?: string;
  onSelect: (p: Participant) => void;
  zoom: number;
}

interface PlotPoint {
  participant: Participant;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  color: string;
}

const PAD = { top: 56, right: 48, bottom: 64, left: 64 };
const BASE_W = 920;
const BASE_H = 640;

/** 과업(−) ↔ 사람(+), 느림(−) ↔ 빠름(+) */
function discAxes(scores: DiscScores): { x: number; y: number } {
  const task = (scores.D + scores.C) / 2;
  const people = (scores.I + scores.S) / 2;
  const fast = (scores.D + scores.I) / 2;
  const slow = (scores.S + scores.C) / 2;
  return {
    x: people - task, // -100 ~ 100
    y: fast - slow, // -100 ~ 100
  };
}

function visibleName(p: Participant, mode: NameDisplayMode, index: number): string {
  if (mode === 'hidden') return `참여자 ${index + 1}`;
  if (mode === 'alias') {
    return `팀원 ${String.fromCharCode(65 + (index % 26))}${Math.floor(index / 26) || ''}`;
  }
  return formatMixedName(p.displayName, p.primaryType, p.secondaryType, p.isMixed);
}

function pointLabel(
  p: Participant,
  mode: NameDisplayMode,
  index: number,
  showScores: boolean,
): string {
  const name = visibleName(p, mode, index);
  const team = p.teamName?.trim();
  const base = team ? `${team} · ${name}` : name;
  return showScores ? `${base} (${p.scores[p.primaryType]})` : base;
}

const QUADRANTS: Array<{
  type: DiscType;
  // relative rect inside plot: 0-1
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  fill: string;
}> = [
  { type: 'D', x0: 0, y0: 0, x1: 0.5, y1: 0.5, fill: 'rgba(214, 69, 61, 0.08)' },
  { type: 'I', x0: 0.5, y0: 0, x1: 1, y1: 0.5, fill: 'rgba(212, 137, 10, 0.08)' },
  { type: 'C', x0: 0, y0: 0.5, x1: 0.5, y1: 1, fill: 'rgba(59, 111, 160, 0.08)' },
  { type: 'S', x0: 0.5, y0: 0.5, x1: 1, y1: 1, fill: 'rgba(47, 143, 123, 0.08)' },
];

export function TeamScatterPlot({
  participants,
  nameMode,
  showScores,
  selectedId,
  onSelect,
  zoom,
}: Props) {
  const [hoverId, setHoverId] = useState<string | null>(null);

  const width = BASE_W * zoom;
  const height = BASE_H * zoom;
  const plotW = width - PAD.left - PAD.right;
  const plotH = height - PAD.top - PAD.bottom;
  const cx = PAD.left + plotW / 2;
  const cy = PAD.top + plotH / 2;

  const points = useMemo(() => {
    const toSvg = (axisX: number, axisY: number) => ({
      x: cx + (axisX / 100) * (plotW / 2),
      y: cy - (axisY / 100) * (plotH / 2),
    });

    const raw: PlotPoint[] = participants.map((p, index) => {
      const axes = discAxes(p.scores);
      const jitterX = ((index % 7) - 3) * 5;
      const jitterY = ((Math.floor(index / 7) % 5) - 2) * 5;
      const pos = toSvg(axes.x, axes.y);
      return {
        participant: p,
        x: pos.x + jitterX,
        y: pos.y + jitterY,
        labelX: 0,
        labelY: 0,
        color: TYPE_META[p.primaryType].color,
      };
    });

    raw.forEach((pt) => {
      pt.labelX = pt.x + 12;
      pt.labelY = pt.y - 6;
    });

    const labelH = 18;
    const labelW = 140;
    for (let iter = 0; iter < 50; iter++) {
      for (let i = 0; i < raw.length; i++) {
        for (let j = i + 1; j < raw.length; j++) {
          const a = raw[i];
          const b = raw[j];
          const dx = a.labelX - b.labelX;
          const dy = a.labelY - b.labelY;
          if (Math.abs(dx) < labelW && Math.abs(dy) < labelH) {
            const push = (labelH - Math.abs(dy) + 2) / 2;
            if (a.labelY <= b.labelY) {
              a.labelY -= push;
              b.labelY += push;
            } else {
              a.labelY += push;
              b.labelY -= push;
            }
            if (Math.abs(a.x - b.x) < 36) {
              a.labelX -= 3;
              b.labelX += 3;
            }
          }
        }
      }
    }

    raw.forEach((pt) => {
      pt.labelX = Math.min(Math.max(pt.labelX, PAD.left + 4), width - PAD.right - 8);
      pt.labelY = Math.min(Math.max(pt.labelY, PAD.top + 10), height - PAD.bottom - 6);
    });

    return raw;
  }, [participants, width, height, cx, cy, plotW, plotH]);

  useEffect(() => {
    setHoverId(null);
  }, [participants]);

  const active = points.find((p) => p.participant.id === (hoverId || selectedId));

  return (
    <div className="scatter-wrap">
      <svg
        className="scatter"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="DISC 4사분면 팀 분포도"
      >
        {/* quadrant backgrounds */}
        {QUADRANTS.map((q) => {
          const x = PAD.left + q.x0 * plotW;
          const y = PAD.top + q.y0 * plotH;
          const w = (q.x1 - q.x0) * plotW;
          const h = (q.y1 - q.y0) * plotH;
          return (
            <g key={q.type}>
              <rect x={x} y={y} width={w} height={h} fill={q.fill} />
              <text
                x={x + w / 2}
                y={y + 22}
                textAnchor="middle"
                className="scatter__quad-label"
                fill={TYPE_META[q.type].color}
              >
                {q.type} {TYPE_META[q.type].name}
              </text>
            </g>
          );
        })}

        {/* axes */}
        <line
          x1={PAD.left}
          x2={width - PAD.right}
          y1={cy}
          y2={cy}
          className="scatter__axis-line"
        />
        <line
          x1={cx}
          x2={cx}
          y1={PAD.top}
          y2={height - PAD.bottom}
          className="scatter__axis-line"
        />

        {/* axis end labels */}
        <text x={cx} y={PAD.top - 18} textAnchor="middle" className="scatter__axis-end">
          빠르다 (외향)
        </text>
        <text
          x={cx}
          y={height - PAD.bottom + 28}
          textAnchor="middle"
          className="scatter__axis-end"
        >
          느리다 (내향)
        </text>
        <text
          x={PAD.left - 10}
          y={cy - 8}
          textAnchor="end"
          className="scatter__axis-end"
        >
          과업 중심
        </text>
        <text
          x={width - PAD.right + 10}
          y={cy - 8}
          textAnchor="start"
          className="scatter__axis-end"
        >
          사람 중심
        </text>

        {points.map((pt, index) => {
          const p = pt.participant;
          const label = pointLabel(p, nameMode, index, showScores);
          const isActive = p.id === selectedId || p.id === hoverId;

          return (
            <g
              key={p.id}
              className={`scatter__point ${isActive ? 'is-active' : ''}`}
              onMouseEnter={() => setHoverId(p.id)}
              onMouseLeave={() => setHoverId(null)}
              onClick={() => onSelect(p)}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={pt.x}
                y1={pt.y}
                x2={pt.labelX - 2}
                y2={pt.labelY}
                className="scatter__leader"
              />
              {p.isMixed ? (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={8}
                  fill="#fff"
                  stroke={pt.color}
                  strokeWidth={2.5}
                />
              ) : (
                <circle cx={pt.x} cy={pt.y} r={7} fill={pt.color} />
              )}
              <text
                x={pt.labelX}
                y={pt.labelY}
                className="scatter__label"
                fill={isActive ? pt.color : '#1f2a33'}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="scatter-tooltip">
          <strong>
            {active.participant.teamName
              ? `${active.participant.teamName} · `
              : ''}
            {nameMode === 'open'
              ? active.participant.displayName
              : visibleName(
                  active.participant,
                  nameMode,
                  participants.findIndex((p) => p.id === active.participant.id),
                )}
          </strong>
          <div>
            {active.participant.isMixed
              ? `${active.participant.primaryType}·${active.participant.secondaryType} 혼합형`
              : `${active.participant.primaryType} 주 / ${active.participant.secondaryType} 보조`}
          </div>
          <div className="scatter-tooltip__scores">
            {TYPE_ORDER.map((t) => (
              <span key={t} style={{ color: TYPE_META[t].color }}>
                {t} {active.participant.scores[t]}
              </span>
            ))}
          </div>
          <div className="scatter-tooltip__time">
            완료 {new Date(active.participant.completedAt).toLocaleString('ko-KR')}
          </div>
        </div>
      )}
    </div>
  );
}
