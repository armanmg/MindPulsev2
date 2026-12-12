import React from 'react';

interface PhaseBadgeProps {
  label: string;
  tone?: 'ready' | 'accent' | 'warning';
}

const TONE_MAP = {
  ready: 'bg-[#34D399]/12 text-[#34D399] border-[#34D399]/30',
  accent: 'bg-[#38BDF8]/12 text-[#38BDF8] border-[#38BDF8]/30',
  warning: 'bg-[#FBBF24]/12 text-[#FBBF24] border-[#FBBF24]/30',
};

export const PhaseBadge: React.FC<PhaseBadgeProps> = ({
  label,
  tone = 'ready',
}) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${TONE_MAP[tone]}`}
  >
    {label}
  </span>
);
