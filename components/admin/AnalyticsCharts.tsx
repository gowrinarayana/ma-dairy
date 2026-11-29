'use client';

import React from 'react';

interface MetricTrendProps {
  data: number[];
  labels: string[];
  color?: string;
  height?: number;
  suffix?: string;
  title: string;
  currentValue: string | number;
  changeText?: string;
  isPositive?: boolean;
}

export function AnalyticsAreaChart({
  data,
  labels,
  color = '#10b981',
  height = 160,
  suffix = 'L',
  title,
  currentValue,
  changeText = '+12.4% vs last week',
  isPositive = true,
}: MetricTrendProps) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;

  // Generate SVG coordinates
  const points = data.map((val, i) => {
    const x = data.length <= 1 ? 150 : (i / (data.length - 1)) * 300;
    const y = height - ((val - min) / range) * (height - 30) - 15;
    return `${x},${y}`;
  });

  const pathD = data.length <= 1 ? `M 0,${height - 15} L 300,${height - 15}` : `M ${points.join(' L ')}`;
  const areaD = `${pathD} L 300,${height} L 0,${height} Z`;

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">{title}</span>
          <span
            className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
              isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {changeText}
          </span>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-gray-950">
          {currentValue} <span className="text-sm font-semibold text-gray-500">{suffix}</span>
        </div>
      </div>

      <div className="mt-4 relative">
        <svg viewBox={`0 0 300 ${height}`} className="w-full overflow-visible" style={{ height: `${height}px` }}>
          <defs>
            <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="0.3" />
              <stop offset="100%" stopColor={color} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Area Fill */}
          <path d={areaD} fill={`url(#grad-${title.replace(/\s+/g, '')})`} />

          {/* Line Stroke */}
          <path d={pathD} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Points */}
          {data.map((val, i) => {
            const x = data.length <= 1 ? 150 : (i / (data.length - 1)) * 300;
            const y = height - ((val - min) / range) * (height - 30) - 15;
            return (
              <g key={i} className="group">
                <circle cx={x} cy={y} r="4" fill="#ffffff" stroke={color} strokeWidth="2.5" />
              </g>
            );
          })}
        </svg>

        {/* X Axis Labels */}
        <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-2">
          {labels.map((l, idx) => (
            <span key={idx}>{l}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AnalyticsBarComparison({
  categories,
  dataset1,
  dataset2,
  label1 = 'Cow Milk (L)',
  label2 = 'Buffalo Milk (L)',
}: {
  categories: string[];
  dataset1: number[];
  dataset2: number[];
  label1?: string;
  label2?: string;
}) {
  const allVals = [...dataset1, ...dataset2];
  const max = Math.max(...allVals, 1);

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-100">
        <div>
          <h4 className="text-base font-black text-gray-950">Daily Milk Production Yield Comparison</h4>
          <p className="text-xs text-gray-500">Gir Cow A2 Milk vs Murrah Buffalo High-Fat Milk (Liters)</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-600" />
            <span className="text-gray-700">{label1}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-gray-700">{label2}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end pt-4 min-h-[180px]">
        {categories.map((cat, idx) => {
          const v1 = dataset1[idx] || 0;
          const v2 = dataset2[idx] || 0;
          const h1 = (v1 / max) * 140;
          const h2 = (v2 / max) * 140;

          return (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div className="flex items-end gap-1.5 h-[140px] w-full justify-center">
                {/* Bar 1 */}
                <div
                  style={{ height: `${Math.max(h1, 6)}px` }}
                  className="w-3 sm:w-5 bg-emerald-600 rounded-t-md hover:opacity-80 transition relative group cursor-pointer"
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-0.5 px-1.5 rounded pointer-events-none z-20 whitespace-nowrap">
                    {v1}L
                  </div>
                </div>

                {/* Bar 2 */}
                <div
                  style={{ height: `${Math.max(h2, 6)}px` }}
                  className="w-3 sm:w-5 bg-amber-500 rounded-t-md hover:opacity-80 transition relative group cursor-pointer"
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-0.5 px-1.5 rounded pointer-events-none z-20 whitespace-nowrap">
                    {v2}L
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-bold text-gray-500">{cat}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
