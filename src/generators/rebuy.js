import { createMatch, generateSeeding, layoutBracket, generateConnectors, generateCrossConnectors, getNumRounds } from './utils';
import { COLORS, SECTION_GAP, ROUND_WIDTH, MATCH_HEIGHT, VERTICAL_GAP } from '../constants';

export function generateRebuy(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const mainMatches = [];
  const rebuyMatches = [];

  // === MAIN BRACKET ===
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

  // === REBUY BRACKET ===
  // Losers from Round 1 and Round 2 can rebuy
  // They play in a separate bracket, and the winner re-enters the main bracket

  // Rebuy eligible = losers from R1 + R2
  // R1 losers = numPlayers/2, R2 losers = numPlayers/4
  // Total rebuy players = 3*numPlayers/4... but we simplify:
  // R1 losers pair up in rebuy R1
  // R2 losers join in rebuy R2
  // Rebuy winner re-enters main bracket at R3 (or semifinals if small)

  const rebuyR1Count = round1Count / 2; // R1 losers pair up
  const rebuyRounds = getNumRounds(round1Count) + 1; // +1 for R2 dropout feed
  const reentryRound = Math.min(3, numRounds); // Re-entry point in main bracket

  // Rebuy Round 1: R1 losers pair up
  for (let i = 0; i < rebuyR1Count; i++) {
    rebuyMatches.push(createMatch({
      id: `RB-R1-M${i + 1}`,
      round: 1,
      section: 'rebuy',
      matchIndex: i,
    }));
  }

  // Rebuy Round 2: RB-R1 winners vs R2 losers (major round)
  const rebuyR2Count = Math.max(1, rebuyR1Count);
  for (let i = 0; i < rebuyR2Count; i++) {
    rebuyMatches.push(createMatch({
      id: `RB-R2-M${i + 1}`,
      round: 2,
      section: 'rebuy',
      matchIndex: i,
    }));
  }

  // Remaining rebuy rounds (play down to 1 winner)
  let currentCount = rebuyR2Count;
  let rr = 3;
  while (currentCount > 1) {
    currentCount = Math.max(1, Math.floor(currentCount / 2));
    for (let i = 0; i < currentCount; i++) {
      rebuyMatches.push(createMatch({
        id: `RB-R${rr}-M${i + 1}`,
        round: rr,
        section: 'rebuy',
        matchIndex: i,
      }));
    }
    rr++;
  }

  const totalRebuyRounds = rr - 1;

  // Link rebuy bracket internally
  for (let r = 1; r < totalRebuyRounds; r++) {
    const currentRound = rebuyMatches.filter(m => m.round === r);
    const nextRound = rebuyMatches.filter(m => m.round === r + 1);

    for (let i = 0; i < currentRound.length; i++) {
      if (r === 1) {
        // RB-R1 winners go to RB-R2 slot 0
        if (nextRound[i]) {
          currentRound[i].nextMatchId = nextRound[i].id;
          currentRound[i].nextSlot = 0;
        }
      } else {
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
  }

  // Link main R1 losers -> rebuy R1
  const mainR1 = mainMatches.filter(m => m.round === 1);
  const rbR1 = rebuyMatches.filter(m => m.round === 1);
  for (let i = 0; i < mainR1.length; i++) {
    const rbIdx = Math.floor(i / 2);
    if (rbR1[rbIdx]) {
      mainR1[i].nextLoserMatchId = rbR1[rbIdx].id;
      mainR1[i].nextLoserSlot = i % 2;
    }
  }

  // Link main R2 losers -> rebuy R2 slot 1
  const mainR2 = mainMatches.filter(m => m.round === 2);
  const rbR2 = rebuyMatches.filter(m => m.round === 2);
  for (let i = 0; i < mainR2.length; i++) {
    if (rbR2[i]) {
      mainR2[i].nextLoserMatchId = rbR2[i].id;
      mainR2[i].nextLoserSlot = 1;
    }
  }

  // Rebuy winner re-enters main bracket
  // Create a re-entry match in main bracket
  const rebuyFinal = rebuyMatches.find(m => m.round === totalRebuyRounds && m.matchIndex === 0);
  const reentryTarget = mainMatches.find(m => m.round === reentryRound && m.matchIndex === 0);

  // Add a special re-entry connector (we'll mark the rebuy winner's next match)
  if (rebuyFinal && reentryTarget) {
    // Create a playoff match between rebuy winner and lowest seed remaining
    const playoffMatch = createMatch({
      id: 'RB-PLAYOFF',
      round: reentryRound,
      section: 'rebuy',
      matchIndex: 99,
    });
    rebuyFinal.nextMatchId = playoffMatch.id;
    rebuyFinal.nextSlot = 0;

    // The playoff feeds into the main bracket
    playoffMatch.nextMatchId = reentryTarget.id;
    playoffMatch.nextSlot = 1; // enters as slot 1

    rebuyMatches.push(playoffMatch);
  }

  // === LAYOUT ===
  const mainHeight = layoutBracket(mainMatches, 0, 0);
  const rebuyStartY = mainHeight + SECTION_GAP;
  layoutBracket(rebuyMatches.filter(m => m.id !== 'RB-PLAYOFF'), 0, rebuyStartY);

  // Position playoff match - offset to avoid overlapping with rebuy bracket
  const playoff = rebuyMatches.find(m => m.id === 'RB-PLAYOFF');
  if (playoff && reentryTarget) {
    // Find the max Y used by other rebuy matches
    let rebuyMaxY = 0;
    for (const m of rebuyMatches) {
      if (m.id !== 'RB-PLAYOFF') {
        rebuyMaxY = Math.max(rebuyMaxY, m.position.y);
      }
    }
    playoff.position = {
      x: reentryTarget.position.x - ROUND_WIDTH,
      y: rebuyMaxY + MATCH_HEIGHT + VERTICAL_GAP,
    };
  }

  const allMatches = [...mainMatches, ...rebuyMatches];
  const mainConnectors = generateConnectors(mainMatches, allMatches, COLORS.winners.line);
  const rebuyConnectors = generateConnectors(rebuyMatches, allMatches, COLORS.rebuy.line);
  const crossConnectors = generateCrossConnectors(allMatches, COLORS.rebuy.line, true);

  return {
    sections: [
      { id: 'winners', label: 'Main Bracket', matches: mainMatches, connectors: mainConnectors, color: COLORS.winners },
      { id: 'rebuy', label: 'Rebuy Bracket (R1 & R2 Losers)', matches: rebuyMatches, connectors: rebuyConnectors, color: COLORS.rebuy },
    ],
    crossConnectors,
    allMatches,
    allConnectors: [...mainConnectors, ...rebuyConnectors, ...crossConnectors],
  };
}
