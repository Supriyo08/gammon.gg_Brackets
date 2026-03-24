// ============================================
// bracket-forge - Tournament Bracket Generator
// ============================================

// --- Styles (extracted to dist/style.css by Vite) ---
import './bracket-forge.css';

// --- Generators ---
export { generateSingleElimination } from './generators/singleElimination';
export { generateDoubleElimination } from './generators/doubleElimination';
export { generateTripleElimination } from './generators/tripleElimination';
export { generateConsolation } from './generators/consolation';
export { generateRebuy } from './generators/rebuy';
export { generateLastChance } from './generators/lastChance';

// --- Utilities ---
export {
  generateSeeding,
  generatePlayers,
  createMatch,
  layoutBracket,
  layoutLosersBracket,
  generateConnector,
  generateConnectors,
  generateCrossConnectors,
  getNumRounds,
} from './generators/utils';

// --- Constants ---
export {
  MATCH_WIDTH,
  MATCH_HEIGHT,
  HORIZONTAL_GAP,
  VERTICAL_GAP,
  ROUND_WIDTH,
  SECTION_GAP,
  PLAYER_COUNTS,
  FORMATS,
  COLORS,
} from './constants';

// --- React Components ---
export { default as TournamentBracket } from './components/TournamentBracket';
export { default as Bracket } from './components/Bracket';
export { default as BracketSection } from './components/BracketSection';
export { default as Match } from './components/Match';
export { default as Connector } from './components/Connector';
export { default as FormatSelector } from './components/FormatSelector';
export { default as PlayerCountSelector } from './components/PlayerCountSelector';

// --- Hooks ---
export { default as usePanZoom } from './hooks/usePanZoom';
