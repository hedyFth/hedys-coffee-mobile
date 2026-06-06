// Hedy's Coffee — Dual theme (Dark + Light matching web)
import {useThemeStore} from './store/themeStore';

// ─── DARK PALETTE (current default) ─────────────────────────────
const DARK = {
  bg: '#0f0b07',
  surface: '#1a1209',
  surface2: '#241a0d',
  surface3: '#2e2214',
  primary: '#c8952a',
  primaryDark: '#a67a1e',
  primaryLight: '#e8c87a',
  text: '#f5f0e8',
  textMuted: '#a89880',
  textDim: '#665e54',
  border: 'rgba(200,149,42,0.15)',
  error: '#e05555',
  success: '#4caf7d',
  info: '#5594e0',
  white: '#ffffff',
  // StatusBar
  statusBar: 'light-content',
  navThemeDark: true,
};

// ─── LIGHT PALETTE (matching website) ───────────────────────────
const LIGHT = {
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surface2: '#F5F0EB',
  surface3: '#EDE5DB',
  primary: '#3C2415',
  primaryDark: '#2A1A0E',
  primaryLight: '#5C3A24',
  text: '#2A1A0E',
  textMuted: '#7A6B5D',
  textDim: '#A89888',
  border: 'rgba(0,0,0,0.08)',
  error: '#C0392B',
  success: '#2E7D4F',
  info: '#2874A6',
  white: '#ffffff',
  // StatusBar
  statusBar: 'dark-content',
  navThemeDark: false,
};

// ─── Dynamic getter — call useColors() in components ────────────
export function useColors() {
  const mode = useThemeStore(s => s.mode);
  return mode === 'light' ? LIGHT : DARK;
}

// ─── Static fallback for non-component files (default dark) ─────
// ⚠️ This won't react to theme changes. Use useColors() in components.
export const COLORS = DARK;

// ─── Status colors & labels (same in both themes) ──────────────
export const STATUS_COLORS = {
  EN_ATTENTE: '#f59e0b',
  EN_PREPARATION: '#3b82f6',
  EN_LIVRAISON: '#8b5cf6',
  LIVREE: '#10b981',
  ANNULEE: '#ef4444',
};

export const STATUS_LABELS = {
  EN_ATTENTE: 'En attente',
  EN_PREPARATION: 'En préparation',
  EN_LIVRAISON: 'En livraison',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
};

export const FONTS = {
  regular: {fontSize: 14},
  bold: {fontSize: 14, fontWeight: '700'},
  h1: {fontSize: 26, fontWeight: '800'},
  h2: {fontSize: 20, fontWeight: '700'},
  h3: {fontSize: 16, fontWeight: '700'},
  small: {fontSize: 12},
  caption: {fontSize: 11},
};

// Export palettes for direct access if needed
export {DARK, LIGHT};
