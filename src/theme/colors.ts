export const colors = {
  // 2026 Obsidian-Midnight Surface System (60-30-10)
  background: '#0B0E17',
  backgroundDeep: '#070910',
  card: '#121726',
  cardElevated: '#171E31',
  accentSurface: '#132238',
  accentBorder: 'rgba(56, 189, 248, 0.24)',

  // Refined Brand Highlights (10% Accent Budget)
  primary: '#38BDF8',
  primaryMuted: 'rgba(56, 189, 248, 0.12)',
  primaryBorder: 'rgba(56, 189, 248, 0.28)',
  secondary: '#FB7185',
  secondaryMuted: 'rgba(251, 113, 133, 0.12)',
  secondaryBorder: 'rgba(251, 113, 133, 0.28)',

  // Typography Colors (WCAG AA+ on Obsidian)
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',

  // Mood States
  moodGood: '#34D399',
  moodGoodBg: 'rgba(52, 211, 153, 0.13)',
  moodBad: '#FB7185',
  moodBadBg: 'rgba(251, 113, 133, 0.13)',
  moodNeutral: '#94A3B8',
  moodNeutralBg: 'rgba(148, 163, 184, 0.13)',
  moodBusy: '#FBBF24',
  moodBusyBg: 'rgba(251, 191, 36, 0.13)',

  // Semantic & Priority
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  divider: 'rgba(255, 255, 255, 0.065)',
  overlay: 'rgba(4, 6, 12, 0.78)',
} as const;

export type ColorName = keyof typeof colors;
