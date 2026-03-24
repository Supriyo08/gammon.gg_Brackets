export const MATCH_WIDTH = 200;
export const MATCH_HEIGHT = 60;
export const HORIZONTAL_GAP = 80;
export const VERTICAL_GAP = 20;
export const ROUND_WIDTH = MATCH_WIDTH + HORIZONTAL_GAP;
export const SECTION_GAP = 60;

export const PLAYER_COUNTS = [4, 8, 16, 32, 64, 128, 256, 512, 1024];

export const FORMATS = [
  { id: 'single', label: 'Single Elimination' },
  { id: 'double', label: 'Double Elimination' },
  { id: 'triple', label: 'Triple Elimination' },
  { id: 'consolation', label: 'Consolation' },
  { id: 'rebuy', label: 'Rebuy' },
  { id: 'lastChance', label: 'Last Chance' },
];

export const COLORS = {
  winners: { bg: '#1a3a2a', border: '#2ecc71', text: '#2ecc71', line: '#2ecc71' },
  losers: { bg: '#3a1a1a', border: '#e74c3c', text: '#e74c3c', line: '#e74c3c' },
  consolation: { bg: '#2a2a3a', border: '#9b59b6', text: '#9b59b6', line: '#9b59b6' },
  finals: { bg: '#3a3a1a', border: '#f1c40f', text: '#f1c40f', line: '#f1c40f' },
  lastChance: { bg: '#3a2a1a', border: '#e67e22', text: '#e67e22', line: '#e67e22' },
  rebuy: { bg: '#1a2a3a', border: '#3498db', text: '#3498db', line: '#3498db' },
  lastLife: { bg: '#3a1a2a', border: '#e84393', text: '#e84393', line: '#e84393' },
};
