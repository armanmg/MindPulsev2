import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'highlight' | 'subtle';
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<CardProps['variant']>, string> = {
  default:
    'bg-[#121726] border border-white/[0.065] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
  elevated:
    'bg-[#171E31] border border-white/[0.085] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_32px_rgba(0,0,0,0.32)]',
  highlight:
    'bg-gradient-to-b from-[#162036] to-[#121726] border border-[#38BDF8]/22 shadow-[inset_0_1px_0_rgba(56,189,248,0.12),0_10px_28px_rgba(0,0,0,0.28)]',
  subtle: 'bg-[#0D111D] border border-white/[0.055]',
};

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  return (
    <div
      className={`rounded-[22px] p-4 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </div>
  );
};
