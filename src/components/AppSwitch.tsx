import React from 'react';

interface AppSwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accentColor?: string;
  ariaLabel?: string;
}

export const AppSwitch: React.FC<AppSwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
  accentColor = '#38BDF8',
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onValueChange(!value)}
      dir="ltr"
      className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full border transition-colors duration-200 ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
      }`}
      style={{
        backgroundColor: value ? accentColor : 'rgba(255,255,255,0.08)',
        borderColor: value ? accentColor : 'rgba(255,255,255,0.12)',
      }}
    >
      <span
        className={`inline-block h-[24px] w-[24px] rounded-full shadow-md transition-transform duration-200 ${
          value ? 'translate-x-[24px] bg-[#070B14]' : 'translate-x-[2px] bg-[#CBD5E1]'
        }`}
      />
    </button>
  );
};
