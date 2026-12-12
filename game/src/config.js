// Paper Caravan: shared tuning, palette and layout constants.
export const VIEW = { width: 1280, height: 720 };
export const PALETTE = {
  skyTop: '#1d1440', skyMid: '#4a2560', skyLow: '#b4503f', sun: '#ffd98a',
  duneFar: '#8a5a44', duneNear: '#e0a55e', sand: '#e8b86d', sandDark: '#c98d4b',
  ink: '#241a2e', paper: '#f6e7c8', paperEdge: '#c9a86a', teal: '#2ec4b6',
  danger: '#e4572e', gold: '#ffc93c', violet: '#7b5ea7', green: '#5aa469',
  blue: '#3a86c8', white: '#fff8ea', dim: 'rgba(20,12,34,0.72)',
};
export const RARITY_COLORS = { starter: '#9b8b78', common: '#3a86c8', uncommon: '#2ec4b6', rare: '#ffc93c', curse: '#8e44ad' };
export const TUNING = {
  playerHp: 75, baseEnergy: 3, handSize: 5, maxHand: 10, startGold: 60,
  floors: 12, eliteGold: 45, battleGold: [14, 26], restHealFraction: 0.3,
  removePrice: 75, relicPrice: 120,
};
export const FONT = {
  title: '700 64px Georgia, serif', heading: '700 34px Georgia, serif',
  big: '700 26px Verdana, sans-serif', mid: '700 19px Verdana, sans-serif',
  body: '16px Verdana, sans-serif', small: '700 14px Verdana, sans-serif',
  tiny: '12px Verdana, sans-serif',
};
export function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
