import { createMatch, generateSeeding, layoutBracket, layoutLosersBracket, generateConnectors, generateCrossConnectors, getNumRounds } from './utils';
import { COLORS, MATCH_HEIGHT, VERTICAL_GAP, ROUND_WIDTH, SECTION_GAP } from '../constants';

export function generateDoubleElimination(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const winnersMatches = [];
  const losersMatches = [];
  const finalsMatches = [];

  // === WINNERS BRACKET ===
  const round1Count = numPlayers / 2;
  for (let i = 0; i < round1Count; i++) {
    winnersMatches.push(createMatch({
      id: `W-R1-M${i + 1}`,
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
      winnersMatches.push(createMatch({
        id: `W-R${r}-M${i + 1}`,
        round: r,
        section: 'winners',
        matchIndex: i,
      }));
    }
  }

  // Link winners bracket
  for (let r = 1; r < numRounds; r++) {
    const roundMatches = winnersMatches.filter(m => m.round === r);
    const nextRoundMatches = winnersMatches.filter(m => m.round === r + 1);
    for (let i = 0; i < roundMatches.length; i++) {
      const nextIdx = Math.floor(i / 2);
      if (nextRoundMatches[nextIdx]) {
        roundMatches[i].nextMatchId = nextRoundMatches[nextIdx].id;
        roundMatches[i].nextSlot = i % 2;
      }
    }
  }

  // === LOSERS BRACKET ===
  // Losers bracket has (numRounds - 1) * 2 rounds
  // Odd losers rounds = minor (internal matches from previous losers round)
  // Even losers rounds = major (winners dropdowns feed in)
  const numLosersRounds = (numRounds - 1) * 2;

  // Calculate match counts per losers round
  // LR1: numPlayers/4 matches (losers from WR1 pair up)
  // LR2: numPlayers/4 matches (LR1 winners vs WR2 losers)
  // LR3: numPlayers/8 matches (LR2 winners pair up)
  // LR4: numPlayers/8 matches (LR3 winners vs WR3 losers)
  // etc.
  const losersRoundCounts = [];
  for (let lr = 1; lr <= numLosersRounds; lr++) {
    const groupIndex = Math.ceil(lr / 2);
    const count = numPlayers / Math.pow(2, groupIndex + 1);
    losersRoundCounts.push(Math.max(1, count));
  }

  for (let lr = 1; lr <= numLosersRounds; lr++) {
    const matchCount = losersRoundCounts[lr - 1];
    for (let i = 0; i < matchCount; i++) {
      losersMatches.push(createMatch({
        id: `L-R${lr}-M${i + 1}`,
        round: lr,
        section: 'losers',
        matchIndex: i,
      }));
    }
  }

  // Link losers bracket internally
  for (let lr = 1; lr < numLosersRounds; lr++) {
    const currentRound = losersMatches.filter(m => m.round === lr);
    const nextRound = losersMatches.filter(m => m.round === lr + 1);

    const isMinorRound = lr % 2 === 1; // Odd rounds are minor

    if (isMinorRound) {
      // Minor round -> major round: same number of matches or halved
      // Winners go to next round
      for (let i = 0; i < currentRound.length; i++) {
        if (nextRound.length === currentRound.length) {
          // Same count - 1:1 mapping
          currentRound[i].nextMatchId = nextRound[i].id;
          currentRound[i].nextSlot = 0; // Internal losers feed slot 0
        } else {
          // Halved - pair up
          const nextIdx = Math.floor(i / 2);
          if (nextRound[nextIdx]) {
            currentRound[i].nextMatchId = nextRound[nextIdx].id;
            currentRound[i].nextSlot = i % 2;
          }
        }
      }
    } else {
      // Major round -> minor round: winners pair up or go 1:1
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
  }

  // Link winners losers to losers bracket
  // WR1 losers -> LR1, WR2 losers -> LR2, WR3 losers -> LR4, WR4 losers -> LR6, etc.
  for (let wr = 1; wr <= numRounds; wr++) {
    const winnersRound = winnersMatches.filter(m => m.round === wr);
    let targetLR;
    if (wr === 1) {
      targetLR = 1;
    } else {
      targetLR = (wr - 1) * 2;
    }

    const losersRound = losersMatches.filter(m => m.round === targetLR);

    if (losersRound.length > 0) {
      for (let i = 0; i < winnersRound.length; i++) {
        if (wr === 1) {
          // WR1 losers pair up in LR1
          const loserIdx = Math.floor(i / 2);
          if (losersRound[loserIdx]) {
            winnersRound[i].nextLoserMatchId = losersRound[loserIdx].id;
            winnersRound[i].nextLoserSlot = i % 2;
          }
        } else {
          // WR2+ losers feed into major rounds as slot 1
          if (losersRound[i]) {
            winnersRound[i].nextLoserMatchId = losersRound[i].id;
            winnersRound[i].nextLoserSlot = 1;
          }
        }
      }
    }
  }

  // === GRAND FINALS ===
  const grandFinal = createMatch({
    id: 'GF-M1',
    round: numRounds + 1,
    section: 'finals',
    matchIndex: 0,
  });

  const grandFinalReset = createMatch({
    id: 'GF-M2',
    round: numRounds + 2,
    section: 'finals',
    matchIndex: 0,
    player1: 'GF Winner (if losers champ wins)',
    player2: '',
  });

  // Winners bracket champion -> GF slot 0
  const wbChampion = winnersMatches.find(m => m.round === numRounds && m.matchIndex === 0);
  if (wbChampion) {
    wbChampion.nextMatchId = grandFinal.id;
    wbChampion.nextSlot = 0;
  }

  // Losers bracket champion -> GF slot 1
  const lbChampion = losersMatches.find(m => m.round === numLosersRounds && m.matchIndex === 0);
  if (lbChampion) {
    lbChampion.nextMatchId = grandFinal.id;
    lbChampion.nextSlot = 1;
  }

  grandFinal.nextMatchId = grandFinalReset.id;
  grandFinal.nextSlot = 0;

  finalsMatches.push(grandFinal, grandFinalReset);

  // === LAYOUT ===
  const winnersHeight = layoutBracket(winnersMatches, 0, 0);
  const losersStartY = winnersHeight + SECTION_GAP;
  layoutLosersBracket(losersMatches, 0, losersStartY);

  // Position grand finals
  const allMatchesSoFar = [...winnersMatches, ...losersMatches];
  let maxX = 0;
  for (const m of allMatchesSoFar) {
    maxX = Math.max(maxX, m.position.x);
  }

  const winnersLastY = wbChampion ? wbChampion.position.y : 0;
  const losersLastY = lbChampion ? lbChampion.position.y : losersStartY;

  grandFinal.position = {
    x: maxX + ROUND_WIDTH,
    y: (winnersLastY + losersLastY) / 2,
  };
  grandFinalReset.position = {
    x: maxX + ROUND_WIDTH * 2,
    y: grandFinal.position.y,
  };

  const allMatches = [...winnersMatches, ...losersMatches, ...finalsMatches];

  // Generate connectors
  const winnersConnectors = generateConnectors(winnersMatches, allMatches, COLORS.winners.line);
  const losersConnectors = generateConnectors(losersMatches, allMatches, COLORS.losers.line);
  const finalsConnectors = generateConnectors(finalsMatches, allMatches, COLORS.finals.line);
  const crossConnectors = generateCrossConnectors(allMatches, COLORS.losers.line, true);

  // Link WB champion and LB champion to grand finals
  const gfConnectors = [];
  if (wbChampion) {
    gfConnectors.push(...generateConnectors([wbChampion], allMatches, COLORS.winners.line));
  }
  if (lbChampion) {
    gfConnectors.push(...generateConnectors([lbChampion], allMatches, COLORS.losers.line));
  }

  const allConnectors = [...winnersConnectors, ...losersConnectors, ...finalsConnectors, ...crossConnectors, ...gfConnectors];

  return {
    sections: [
      { id: 'winners', label: 'Winners Bracket', matches: winnersMatches, connectors: winnersConnectors, color: COLORS.winners },
      { id: 'losers', label: 'Losers Bracket', matches: losersMatches, connectors: losersConnectors, color: COLORS.losers },
      { id: 'finals', label: 'Grand Finals', matches: finalsMatches, connectors: [...finalsConnectors, ...gfConnectors], color: COLORS.finals },
    ],
    crossConnectors,
    allMatches,
    allConnectors,
  };
}
