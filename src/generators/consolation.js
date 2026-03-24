import { createMatch, generateSeeding, layoutBracket, generateConnectors, generateCrossConnectors, getNumRounds } from './utils';
import { COLORS, SECTION_GAP, ROUND_WIDTH } from '../constants';

export function generateConsolation(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const mainMatches = [];
  const consolationMatches = [];

  // === MAIN BRACKET (single elimination) ===
  const round1Count = numPlayers / 2;
  for (let i = 0; i < round1Count; i++) {
    mainMatches.push(createMatch({
      id: `M-R1-M${i + 1}`,
      round: 1,
      section: 'winners',
      matchIndex: i,
      player1: `Seed ${seeds[i * 2]}`,
      player2: `Seed ${seeds[i * 2 + 1]}`,
    }));
  }

  for (let r = 2; r <= numRounds; r++) {
    const matchCount = numPlayers / Math.pow(2, r);
    for (let i = 0; i < matchCount; i++) {
      mainMatches.push(createMatch({
        id: `M-R${r}-M${i + 1}`,
        round: r,
        section: 'winners',
        matchIndex: i,
      }));
    }
  }

  // Link main bracket
  for (let r = 1; r < numRounds; r++) {
    const roundMatches = mainMatches.filter(m => m.round === r);
    const nextRoundMatches = mainMatches.filter(m => m.round === r + 1);
    for (let i = 0; i < roundMatches.length; i++) {
      const nextIdx = Math.floor(i / 2);
      if (nextRoundMatches[nextIdx]) {
        roundMatches[i].nextMatchId = nextRoundMatches[nextIdx].id;
        roundMatches[i].nextSlot = i % 2;
      }
    }
  }

  // === CONSOLATION BRACKET ===
  // Losers from Round 1 play in a separate single-elimination bracket
  const consolationR1Count = round1Count / 2;
  const consolationRounds = getNumRounds(round1Count);

  for (let cr = 1; cr <= consolationRounds; cr++) {
    const matchCount = Math.max(1, round1Count / Math.pow(2, cr));
    for (let i = 0; i < matchCount; i++) {
      consolationMatches.push(createMatch({
        id: `C-R${cr}-M${i + 1}`,
        round: cr,
        section: 'consolation',
        matchIndex: i,
      }));
    }
  }

  // Link consolation bracket
  for (let cr = 1; cr < consolationRounds; cr++) {
    const roundMatches = consolationMatches.filter(m => m.round === cr);
    const nextRoundMatches = consolationMatches.filter(m => m.round === cr + 1);
    for (let i = 0; i < roundMatches.length; i++) {
      const nextIdx = Math.floor(i / 2);
      if (nextRoundMatches[nextIdx]) {
        roundMatches[i].nextMatchId = nextRoundMatches[nextIdx].id;
        roundMatches[i].nextSlot = i % 2;
      }
    }
  }

  // Link Round 1 losers from main bracket to consolation bracket Round 1
  const mainR1 = mainMatches.filter(m => m.round === 1);
  const consR1 = consolationMatches.filter(m => m.round === 1);

  for (let i = 0; i < mainR1.length; i++) {
    const consIdx = Math.floor(i / 2);
    if (consR1[consIdx]) {
      mainR1[i].nextLoserMatchId = consR1[consIdx].id;
      mainR1[i].nextLoserSlot = i % 2;
    }
  }

  // === LAYOUT ===
  const mainHeight = layoutBracket(mainMatches, 0, 0);
  const consolationStartY = mainHeight + SECTION_GAP;
  layoutBracket(consolationMatches, 0, consolationStartY);

  const allMatches = [...mainMatches, ...consolationMatches];
  const mainConnectors = generateConnectors(mainMatches, allMatches, COLORS.winners.line);
  const consolationConnectors = generateConnectors(consolationMatches, allMatches, COLORS.consolation.line);
  const crossConnectors = generateCrossConnectors(allMatches, COLORS.consolation.line, true);

  return {
    sections: [
      { id: 'winners', label: 'Main Bracket', matches: mainMatches, connectors: mainConnectors, color: COLORS.winners },
      { id: 'consolation', label: 'Consolation Bracket (R1 Losers)', matches: consolationMatches, connectors: consolationConnectors, color: COLORS.consolation },
    ],
    crossConnectors,
    allMatches,
    allConnectors: [...mainConnectors, ...consolationConnectors, ...crossConnectors],
  };
}
