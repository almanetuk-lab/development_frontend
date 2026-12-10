/**
 * DCRSummaryGraph.jsx
 * ───────────────────
 * Synthesizes all 6 Deep Compatibility Report (DCR) modules into an
 * at-a-glance visual dashboard:
 *   1. Overall Audit Score, Grade, Recommendation & Conflict Risk Gauge
 *   2. Interactive 6-Axis Compatibility Radar Chart + Pillar Score Bars
 *   3. Top Strengths, Friction / Risk Flags, Stress Overlap & Privacy Snapshot
 */
import React, { useId, useMemo, useState } from "react";
import { analyzeDCRSession } from "./dcrSummaryUtils";
import {
  HiSparkles,
  HiShieldCheck,
  HiShieldExclamation,
  HiLightningBolt,
  HiCalendar,
  HiLockClosed,
  HiCheckCircle,
  HiExclamationCircle,
} from "react-icons/hi";

function scoreTone(score) {
  if (score >= 75) {
    return {
      bar: "bg-emerald-500",
      text: "text-emerald-700",
      pill: "bg-emerald-50 border-emerald-200 text-emerald-700",
      hex: "#10b981",
    };
  }
  if (score >= 55) {
    return {
      bar: "bg-indigo-500",
      text: "text-indigo-700",
      pill: "bg-indigo-50 border-indigo-200 text-indigo-700",
      hex: "#6366f1",
    };
  }
  if (score >= 40) {
    return {
      bar: "bg-amber-500",
      text: "text-amber-700",
      pill: "bg-amber-50 border-amber-200 text-amber-700",
      hex: "#f59e0b",
    };
  }
  return {
    bar: "bg-rose-500",
    text: "text-rose-700",
    pill: "bg-rose-50 border-rose-200 text-rose-700",
    hex: "#f43f5e",
  };
}

function polarToCart(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function toPoints(pts) {
  return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
}

// ── Semi-Circular Conflict Risk Gauge ────────────────────────────────────────

function ConflictRiskGauge({ risk }) {
  const pct = Math.max(0, Math.min(100, risk));
  const r = 42;
  const cx = 56;
  const cy = 54;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - pct / 100);

  let stroke = "#10b981";
  let label = "Low Risk";
  let badgeCls = "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (pct > 60) {
    stroke = "#f43f5e";
    label = "High Risk";
    badgeCls = "bg-rose-50 text-rose-700 border-rose-200";
  } else if (pct > 30) {
    stroke = "#f59e0b";
    label = "Moderate Risk";
    badgeCls = "bg-amber-50 text-amber-700 border-amber-200";
  }

  return (
    <div className="flex flex-col items-center justify-center bg-slate-50/80 border border-slate-200/80 rounded-2xl px-4 py-3">
      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">
        Conflict Risk Gauge
      </span>
      <svg viewBox="0 0 112 66" className="w-28 h-16 overflow-visible" aria-label={`Conflict risk ${pct}%`}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={stroke}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
        />
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fontSize="17"
          fontWeight="900"
          fill="#0f172a"
        >
          {pct}%
        </text>
        <text
          x={cx}
          y={cy + 6}
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          fill="#64748b"
        >
          FRICTION INDEX
        </text>
      </svg>
      <span className={`mt-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badgeCls}`}>
        {label}
      </span>
    </div>
  );
}

// ── 6-Axis Interactive Radar Chart ───────────────────────────────────────────

function DCRRadarChart({ axes, activeIdx, onSelectAxis }) {
  const fillId = useId();
  const strokeId = useId();

  const size = 145;
  const center = size;
  const maxR = size * 0.60;
  const rings = 4;
  const step = 360 / axes.length;

  const gridPolygons = Array.from({ length: rings }, (_, i) => {
    const r = (maxR * (i + 1)) / rings;
    return toPoints(axes.map((_, j) => polarToCart(center, center, r, j * step)));
  });

  const axisLines = axes.map((_, j) => {
    const end = polarToCart(center, center, maxR, j * step);
    return { x1: center, y1: center, x2: end.x, y2: end.y };
  });

  const dataPoints = axes.map((ax, j) => {
    const r = (ax.score / 100) * maxR;
    return polarToCart(center, center, r, j * step);
  });

  const labelR = maxR + 25;
  const labels = axes.map((ax, j) => {
    const pos = polarToCart(center, center, labelR, j * step);
    const anchor =
      Math.abs(pos.x - center) < 6 ? "middle" : pos.x < center ? "end" : "start";
    return { ...pos, ax, anchor, idx: j };
  });

  return (
    <svg
      viewBox={`0 0 ${center * 2} ${center * 2}`}
      className="w-full max-w-[270px] h-auto block mx-auto overflow-visible select-none"
      role="img"
      aria-label="Deep Compatibility Report 6-axis summary radar chart"
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.32" />
          <stop offset="50%" stopColor="#10b981" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#ec4899" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      {gridPolygons.map((pts, i) => (
        <polygon
          key={`ring-${i}`}
          points={pts}
          fill={i === rings - 1 ? "#f8fafc" : "none"}
          fillOpacity={i === rings - 1 ? 0.5 : 0}
          stroke="#e2e8f0"
          strokeWidth="1"
          strokeDasharray={i < rings - 1 ? "2 2" : undefined}
        />
      ))}

      {axisLines.map((line, i) => (
        <line
          key={`axis-${i}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke={activeIdx === i ? "#94a3b8" : "#e2e8f0"}
          strokeWidth={activeIdx === i ? "1.5" : "1"}
        />
      ))}

      <polygon
        points={toPoints(dataPoints)}
        fill={`url(#${fillId})`}
        stroke={`url(#${strokeId})`}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {dataPoints.map((pt, i) => {
        const isActive = activeIdx === i;
        return (
          <g
            key={`dot-${i}`}
            className="cursor-pointer"
            onMouseEnter={() => onSelectAxis(i)}
            onClick={() => onSelectAxis(isActive ? null : i)}
          >
            <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isActive ? "6" : "4.5"}
              fill={axes[i].color}
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        );
      })}

      {labels.map((lbl) => {
        const isActive = activeIdx === lbl.idx;
        return (
          <g
            key={lbl.ax.key}
            className="cursor-pointer"
            onMouseEnter={() => onSelectAxis(lbl.idx)}
            onClick={() => onSelectAxis(isActive ? null : lbl.idx)}
          >
            <text
              x={lbl.x}
              y={lbl.y - 5}
              textAnchor={lbl.anchor}
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight={isActive ? "900" : "700"}
              fill={isActive ? "#0f172a" : "#475569"}
            >
              {lbl.ax.label}
            </text>
            <text
              x={lbl.x}
              y={lbl.y + 7}
              textAnchor={lbl.anchor}
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight="900"
              fill={lbl.ax.color}
            >
              {lbl.ax.score}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Main Exported Summary Graph Component ────────────────────────────────────

export default function DCRSummaryGraph({ session, GradeBadge, RecommendationPill }) {
  const [activeAxisIdx, setActiveAxisIdx] = useState(null);
  const summary = useMemo(() => analyzeDCRSession(session), [session]);

  const activeAxis =
    activeAxisIdx !== null && summary.axes[activeAxisIdx]
      ? summary.axes[activeAxisIdx]
      : null;

  return (
    <section
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5"
      aria-label="Visual Compatibility Summary"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <HiSparkles className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-widest">
              Visual Summary Graph
            </h3>
            <p className="text-[11px] text-slate-400">
              Key compatibility signals synthesized across all 6 DCR modules
            </p>
          </div>
        </div>
        {RecommendationPill ? (
          <RecommendationPill recommendation={summary.recommendation} />
        ) : null}
      </div>

      {/* Hero KPI Row: Audit Score/Grade + Conflict Gauge + Takeaway */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
        <div className="sm:col-span-7 bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {GradeBadge ? (
              <GradeBadge grade={summary.grade} />
            ) : (
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border-2 border-indigo-200 bg-white font-black text-xl text-indigo-700">
                {summary.grade}
              </span>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                Weighted Audit Score
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900 leading-none">
                  {summary.overallScore}%
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Grade {summary.grade}
                </span>
              </div>
            </div>
          </div>

          {summary.takeaway && (
            <p className="text-xs text-slate-600 leading-relaxed bg-white/80 border border-indigo-100/80 rounded-xl p-3 italic line-clamp-3">
              "{summary.takeaway}"
            </p>
          )}
        </div>

        <div className="sm:col-span-5 flex flex-col justify-between gap-2">
          <ConflictRiskGauge risk={summary.conflictRisk} />
        </div>
      </div>

      {/* Main Chart Row: 6-Axis Radar + Pillar Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-slate-50/70 border border-slate-100 rounded-2xl p-4">
        <div className="md:col-span-6 flex flex-col items-center">
          <DCRRadarChart
            axes={summary.axes}
            activeIdx={activeAxisIdx}
            onSelectAxis={setActiveAxisIdx}
          />
          <p className="text-[10px] text-slate-400 text-center mt-1">
            Hover or tap a dimension to inspect its sub-metrics
          </p>
        </div>

        <div className="md:col-span-6 space-y-2.5">
          {summary.axes.map((ax, idx) => {
            const tone = scoreTone(ax.score);
            const isSelected = activeAxisIdx === idx;
            return (
              <button
                key={ax.key}
                type="button"
                onMouseEnter={() => setActiveAxisIdx(idx)}
                onMouseLeave={() => setActiveAxisIdx(null)}
                onClick={() => setActiveAxisIdx(isSelected ? null : idx)}
                className={`w-full text-left p-2 rounded-xl border transition-all duration-150 ${
                  isSelected
                    ? "bg-white border-indigo-200 shadow-sm"
                    : "bg-white/60 border-transparent hover:bg-white hover:border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ax.color }}
                    />
                    <span>{ax.fullLabel}</span>
                  </span>
                  <span className={`font-black text-xs ${tone.text}`}>{ax.score}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${tone.bar} transition-all duration-500`}
                    style={{ width: `${ax.score}%` }}
                  />
                </div>
              </button>
            );
          })}

          {activeAxis && activeAxis.breakdown.length > 0 && (
            <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-2.5 text-[11px] flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-bold text-indigo-800">{activeAxis.label}:</span>
              {activeAxis.breakdown.map((b) => (
                <span key={b.label} className="text-slate-700 font-medium">
                  {b.label}{" "}
                  <strong className="text-slate-900">
                    {b.value}%{b.suffix ? ` ${b.suffix}` : ""}
                  </strong>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Signals Strip: Strengths, Risks, Stress Overlap & Privacy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-700 uppercase tracking-wider">
            <HiShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Top Strengths ({summary.strengths.length})</span>
          </div>
          {summary.strengths.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {summary.strengths.slice(0, 5).map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 bg-emerald-100/80 text-emerald-800 text-[10px] font-bold rounded-md border border-emerald-200"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No standout strength threshold reached yet.</p>
          )}
        </div>

        <div className="bg-rose-50/40 border border-rose-100 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] font-black text-rose-700 uppercase tracking-wider">
            <HiShieldExclamation className="w-4 h-4 text-rose-600" />
            <span>Friction & Risk Alerts ({summary.risks.length})</span>
          </div>
          {summary.risks.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {summary.risks.slice(0, 5).map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 bg-rose-100/80 text-rose-800 text-[10px] font-bold rounded-md border border-rose-200"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <HiCheckCircle className="w-4 h-4 text-emerald-500" />
              <span>No critical risk flags detected</span>
            </p>
          )}
        </div>
      </div>

      {/* Compact Meta Footer: Busy Months + Dialogue & Privacy Counts */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
            <HiLockClosed className="w-3.5 h-3.5 text-teal-600" />
            {summary.shieldsActive}/3 Privacy Shields
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
            <HiLightningBolt className="w-3.5 h-3.5 text-amber-500" />
            {summary.synergyCount} Synergy · {summary.frictionCount} Discord
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
            <HiExclamationCircle className="w-3.5 h-3.5 text-rose-500" />
            {summary.scenarioCount} Conflict Scenario{summary.scenarioCount === 1 ? "" : "s"}
          </span>
        </div>

        {summary.busyOverlap.length > 0 && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold text-[10px]">
            <HiCalendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Stress Overlap: {summary.busyOverlap.join(", ")}</span>
          </div>
        )}
      </div>
    </section>
  );
}

