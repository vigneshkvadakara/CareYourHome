/**
 * Care Your Home colour tokens.
 *
 * Contrast notes (WCAG AA against white):
 * - `primary` (#2E9E4F) is ~3.4:1, so use it for fills, icons and large text only.
 * - `primaryText` / `primaryStrong` are deeper brand greens (>4.5:1) for small text
 *   and for surfaces that carry small white text.
 * - `accent` CTAs always use dark text (`textOnAccent`, ~7.7:1).
 */
export const colors = {
  primary: '#2E9E4F',
  primaryStrong: '#23843F',
  primaryDark: '#1B6B33',
  primaryText: '#1E7B3A',
  primary50: '#EAF6EE',
  primary100: '#D4EEDC',
  primary200: '#A9DDB9',

  accent: '#FFB020',
  accentPressed: '#E89A00',
  accentSoft: '#FFF4DC',
  accentText: '#8A5A00',

  background: '#F4FAF5',
  surface: '#FFFFFF',
  surfaceMuted: '#F7FAF8',

  text: '#2B2B2B',
  textSecondary: '#5F6B63',
  textMuted: '#6B776F',
  placeholder: '#8A958E',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#2B2B2B',

  border: '#E2EBE4',
  borderStrong: '#C9D8CD',

  error: '#C62F2F',
  errorSoft: '#FDECEC',
  info: '#1A64B0',
  infoSoft: '#E8F1FB',

  overlay: 'rgba(20, 35, 25, 0.45)',
  skeleton: '#E3EDE6',
  white: '#FFFFFF',
} as const;

/** Muted bg/fg pairs that make each service card distinct while chrome stays brand green. */
export const serviceTints = {
  green: { bg: '#E3F4E8', fg: '#23843F' },
  sky: { bg: '#E2EFFB', fg: '#1F6FC2' },
  rose: { bg: '#FCE7EA', fg: '#B83B55' },
  amber: { bg: '#FFF1D6', fg: '#A86A00' },
  teal: { bg: '#DDF2EF', fg: '#1A7A71' },
  violet: { bg: '#ECE8FB', fg: '#5B45B8' },
  slate: { bg: '#E9EEF0', fg: '#4A5E69' },
} as const;

export type TintKey = keyof typeof serviceTints;
