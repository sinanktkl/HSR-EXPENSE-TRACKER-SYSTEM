// THEME TOKENS — single source of truth for all colors (React Native version).
// Each theme is a plain object of semantic tokens. Components read them via
// useTheme() and never hardcode hex values.
//
// To tweak a color: edit it here. To add a theme: add an entry and it shows up
// in Settings automatically.

const THEME_LIST = [
  {
    id: 'aurora',
    name: 'Aurora',
    dark: false,
    colors: {
      bg: '#F5F6FB',
      card: '#FFFFFF',
      surface2: '#EEF0F8',
      text: '#1B1F2A',
      textMuted: '#6B7280',
      border: '#E4E7F0',
      primary: '#6366F1',
      primaryText: '#FFFFFF',
      accent: '#14B8A6',
      income: '#16A34A',
      expense: '#DC2626',
      warning: '#D97706',
      info: '#2563EB',
      chart: ['#6366F1', '#14B8A6', '#F59E0B', '#EC4899', '#3B82F6', '#10B981', '#8B5CF6', '#EF4444'],
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    dark: true,
    colors: {
      bg: '#0E1117',
      card: '#171C26',
      surface2: '#1F2632',
      text: '#E6EAF2',
      textMuted: '#8A93A3',
      border: '#28303C',
      primary: '#34D399',
      primaryText: '#06201A',
      accent: '#38BDF8',
      income: '#34D399',
      expense: '#F87171',
      warning: '#FBBF24',
      info: '#60A5FA',
      chart: ['#34D399', '#38BDF8', '#FBBF24', '#F472B6', '#818CF8', '#2DD4BF', '#A78BFA', '#FB7185'],
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    dark: false,
    colors: {
      bg: '#FFF7F2',
      card: '#FFFFFF',
      surface2: '#FCEDE3',
      text: '#2A211C',
      textMuted: '#8A7568',
      border: '#F0DDD0',
      primary: '#F97316',
      primaryText: '#FFFFFF',
      accent: '#EC4899',
      income: '#15803D',
      expense: '#DC2626',
      warning: '#CA8A04',
      info: '#2563EB',
      chart: ['#F97316', '#EC4899', '#F59E0B', '#14B8A6', '#6366F1', '#EF4444', '#84CC16', '#06B6D4'],
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    dark: false,
    colors: {
      bg: '#F3F8F3',
      card: '#FFFFFF',
      surface2: '#E6F0E6',
      text: '#1A241A',
      textMuted: '#5F6B5F',
      border: '#D8E6D8',
      primary: '#15803D',
      primaryText: '#FFFFFF',
      accent: '#0EA5A4',
      income: '#15803D',
      expense: '#DC2626',
      warning: '#CA8A04',
      info: '#2563EB',
      chart: ['#15803D', '#0EA5A4', '#CA8A04', '#0284C7', '#7C3AED', '#DC2626', '#65A30D', '#DB2777'],
    },
  },
];

export const THEMES = THEME_LIST;
export const THEMES_BY_ID = Object.fromEntries(THEME_LIST.map((t) => [t.id, t]));
export const DEFAULT_THEME = 'aurora';

export function getTheme(id) {
  return THEMES_BY_ID[id] || THEMES_BY_ID[DEFAULT_THEME];
}
