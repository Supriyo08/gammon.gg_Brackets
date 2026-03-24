import { createMatch, generateSeeding, layoutBracket, layoutLosersBracket, generateConnectors, generateCrossConnectors, getNumRounds } from './utils';
import { COLORS, SECTION_GAP, ROUND_WIDTH, MATCH_HEIGHT, VERTICAL_GAP } from '../constants';

export function generateLastChance(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const mainMatches = [];
  const lcMatches = [];
  const finalsMatches = [];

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

  // === LAST CHANCE BRACKET ===
  // Losers from EVERY round of main bracket drop into last chance bracket
  // Structure similar to losers bracket in double elimination:
  // - Losers from R1 form LC-R1
  // - LC-R1 winners face R2 losers in LC-R2
  // - LC-R2 winners face R3 losers in LC-R3 (if exists, otherwise pair up)
  // etc.

  const numLCRounds = (numRounds - 1) * 2;

  for (let lr = 1; lr <= numLCRounds; lr++) {
    const groupIndex = Math.ceil(lr / 2);
    const matchCount = Math.max(1, numPlayers / Math.pow(2, groupIndex + 1));
    for (let i = 0; i < matchCount; i++) {
      lcMatches.push(createMatch({
        id: `LC-R${lr}-M${i + 1}`,
        round: lr,
        section: 'lastChance',
        matchIndex: i,
      }));
    }
  }

  // Link last chance bracket internally
  for (let lr = 1; lr < numLCRounds; lr++) {
    const currentRound = lcMatches.filter(m => m.round === lr);
    const nextRound = lcMatches.filter(m => m.round === lr + 1);

    for (let i = 0; i < currentRound.length; i++) {
      if (nextRound.length === currentRound.length) {
        currentRound[i].nextMatchId = nextRound[i].id;
        currentRound[i].nextSlot = 0;
      } else {
        const nextIdx = Math.floor(i / 2);
        if (nextRound[nextIdx]) {
          currentRound[i].nextMatchId = nextRound[nextIdx].id;
          currentRound[i].nextSlot = i % 2;
        }
      }
    }
  }

  // Link main bracket losers -> last chance bracket
  for (let wr = 1; wr <= numRounds; wr++) {
    const winnersRound = mainMatches.filter(m => m.round === wr);
    const targetLR = wr === 1 ? 1 : (wr - 1) * 2;
    const lcRound = lcMatches.filter(m => m.round === targetLR);

    if (lcRound.length > 0) {
      for (let i = 0; i < winnersRound.length; i++) {
        if (wr === 1) {
          const lcIdx = Math.floor(i / 2);
          if (lcRound[lcIdx]) {
            winnersRound[i].nextLoserMatchId = lcRound[lcIdx].id;
            winnersRound[i].nextLoserSlot = i % 2;
          }
        } else {
          if (lcRound[i]) {
            winnersRound[i].nextLoserMatchId = lcRound[i].id;
            winnersRound[i].nextLoserSlot = 1;
          }
        }
      }
    }
  }

  // === FINAL ===
  // Last chance winner vs Main bracket winner
  const finalMatch = createMatch({
    id: 'LC-FINAL',
    round: numRounds + 1,
    section: 'finals',
    matchIndex: 0,
  });

  const mainChamp = mainMatches.find(m => m.round === numRounds && m.matchIndex === 0);
  if (mainChamp) {
    mainChamp.nextMatchId = finalMatch.id;
    mainChamp.nextSlot = 0;
  }

  const lcChamp = lcMatches.find(m => m.round === numLCRounds && m.matchIndex === 0);
  if (lcChamp) {
    lcChamp.nextMatchId = finalMatch.id;
    lcChamp.nextSlot = 1;
  }

  finalsMatches.push(finalMatch);

  // === LAYOUT ===
  const mainHeight = layoutBracket(mainMatches, 0, 0);
  const lcStartY = mainHeight + SECTION_GAP;
  layoutLosersBracket(lcMatches, 0, lcStartY);

  // Position final
  const allMatchesSoFar = [...mainMatches, ...lcMatches];
  let maxX = 0;
  for (const m of allMatchesSoFar) {
    maxX = Math.max(maxX, m.position.x);
  }

  const mainLastY = mainChamp ? mainChamp.position.y : 0;
  const lcLastY = lcChamp ? lcChamp.position.y : lcStartY;
  finalMatch.position = { x: maxX + ROUND_WIDTH, y: (mainLastY + lcLastY) / 2 };

  const allMatches = [...mainMatches, ...lcMatches, ...finalsMatches];
  const mainConnectors = generateConnectors(mainMatches, allMatches, COLORS.winners.line);
  const lcConnectors = generateConnectors(lcMatches, allMatches, COLORS.lastChance.line);
  const finalsConnectors = generateConnectors(finalsMatches, allMatches, COLORS.finals.line);
  const crossConnectors = generateCrossConnectors(allMatches, COLORS.lastChance.line, true);

  const gfConns = [];
  if (mainChamp) gfConns.push(...generateConnectors([mainChamp], allMatches, COLORS.winners.line));
  if (lcChamp) gfConns.push(...generateConnectors([lcChamp], allMatches, COLORS.lastChance.line));

  return {
    sections: [
      { id: 'winners', label: 'Main Bracket', matches: mainMatches, connectors: mainConnectors, color: COLORS.winners },
      { id: 'lastChance', label: 'Last Chance Bracket', matches: lcMatches, connectors: lcConnectors, color: COLORS.lastChance },
      { id: 'finals', label: 'Championship Final', matches: finalsMatches, connectors: [...finalsConnectors, ...gfConns], color: COLORS.finals },
    ],
    crossConnectors,
    allMatches,
    allConnectors: [...mainConnectors, ...lcConnectors, ...finalsConnectors, ...crossConnectors, ...gfConns],
  };
}
