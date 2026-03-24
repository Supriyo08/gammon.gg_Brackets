import { createMatch, generateSeeding, layoutBracket, layoutLosersBracket, generateConnectors, generateCrossConnectors, getNumRounds } from './utils';
import { COLORS, MATCH_HEIGHT, VERTICAL_GAP, ROUND_WIDTH, SECTION_GAP } from '../constants';

export function generateTripleElimination(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const winnersMatches = [];
  const losersMatches = [];
  const lastLifeMatches = [];
  const finalsMatches = [];

  // === WINNERS BRACKET (same as double elim) ===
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

  // === LOSERS BRACKET (1st loss) ===
  const numLosersRounds = (numRounds - 1) * 2;

  for (let lr = 1; lr <= numLosersRounds; lr++) {
    const groupIndex = Math.ceil(lr / 2);
    const matchCount = Math.max(1, numPlayers / Math.pow(2, groupIndex + 1));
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

  // Winners losers -> Losers bracket
  for (let wr = 1; wr <= numRounds; wr++) {
    const winnersRound = winnersMatches.filter(m => m.round === wr);
    const targetLR = wr === 1 ? 1 : (wr - 1) * 2;
    const losersRound = losersMatches.filter(m => m.round === targetLR);

    if (losersRound.length > 0) {
      for (let i = 0; i < winnersRound.length; i++) {
        if (wr === 1) {
          const loserIdx = Math.floor(i / 2);
          if (losersRound[loserIdx]) {
            winnersRound[i].nextLoserMatchId = losersRound[loserIdx].id;
            winnersRound[i].nextLoserSlot = i % 2;
          }
        } else {
          if (losersRound[i]) {
            winnersRound[i].nextLoserMatchId = losersRound[i].id;
            winnersRound[i].nextLoserSlot = 1;
          }
        }
      }
    }
  }

  // === LAST LIFE BRACKET (2nd loss) ===
  // Losers from the losers bracket drop here
  const numLastLifeRounds = Math.max(1, (numLosersRounds - 1) * 2);
  const actualLastLifeRounds = Math.min(numLastLifeRounds, numLosersRounds);

  // Simplified: create a proportional last life bracket
  const llRoundCount = Math.max(2, numRounds);
  for (let llr = 1; llr <= llRoundCount; llr++) {
    const matchCount = Math.max(1, Math.floor(numPlayers / Math.pow(2, llr + 2)));
    for (let i = 0; i < matchCount; i++) {
      lastLifeMatches.push(createMatch({
        id: `LL-R${llr}-M${i + 1}`,
        round: llr,
        section: 'lastLife',
        matchIndex: i,
      }));
    }
  }

  // Link last life bracket internally
  for (let llr = 1; llr < llRoundCount; llr++) {
    const currentRound = lastLifeMatches.filter(m => m.round === llr);
    const nextRound = lastLifeMatches.filter(m => m.round === llr + 1);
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

  // Link losers bracket losers -> last life
  // Losers from odd rounds of losers bracket feed into last life
  for (let lr = 1; lr <= numLosersRounds; lr++) {
    const losersRound = losersMatches.filter(m => m.round === lr);
    const targetLL = Math.ceil(lr / 2);
    const llRound = lastLifeMatches.filter(m => m.round === targetLL);

    if (llRound.length > 0) {
      for (let i = 0; i < losersRound.length; i++) {
        if (llRound[i]) {
          losersRound[i].nextLoserMatchId = llRound[i].id;
          losersRound[i].nextLoserSlot = lr % 2 === 0 ? 1 : i % 2;
        } else if (llRound[Math.floor(i / 2)]) {
          losersRound[i].nextLoserMatchId = llRound[Math.floor(i / 2)].id;
          losersRound[i].nextLoserSlot = i % 2;
        }
      }
    }
  }

  // === GRAND FINALS ===
  const gf1 = createMatch({ id: 'GF-M1', round: 1, section: 'finals', matchIndex: 0 });
  const gf2 = createMatch({ id: 'GF-M2', round: 2, section: 'finals', matchIndex: 0 });

  // WB champion -> GF
  const wbChamp = winnersMatches.find(m => m.round === numRounds && m.matchIndex === 0);
  if (wbChamp) {
    wbChamp.nextMatchId = gf1.id;
    wbChamp.nextSlot = 0;
  }

  // LB champion -> GF
  const lbChamp = losersMatches.find(m => m.round === numLosersRounds && m.matchIndex === 0);
  if (lbChamp) {
    lbChamp.nextMatchId = gf1.id;
    lbChamp.nextSlot = 1;
  }

  // LL champion -> GF2
  const llChamp = lastLifeMatches.find(m => m.round === llRoundCount && m.matchIndex === 0);
  if (llChamp) {
    llChamp.nextMatchId = gf2.id;
    llChamp.nextSlot = 1;
  }

  gf1.nextMatchId = gf2.id;
  gf1.nextSlot = 0;

  finalsMatches.push(gf1, gf2);

  // === LAYOUT ===
  const winnersHeight = layoutBracket(winnersMatches, 0, 0);
  const losersStartY = winnersHeight + SECTION_GAP;
  const losersHeight = layoutLosersBracket(losersMatches, 0, losersStartY);
  const llStartY = losersStartY + losersHeight + SECTION_GAP;
  layoutLosersBracket(lastLifeMatches, 0, llStartY);

  // Position grand finals
  const allMatchesSoFar = [...winnersMatches, ...losersMatches, ...lastLifeMatches];
  let maxX = 0;
  for (const m of allMatchesSoFar) {
    maxX = Math.max(maxX, m.position.x);
  }

  gf1.position = { x: maxX + ROUND_WIDTH, y: (winnersHeight + llStartY) / 2 };
  gf2.position = { x: maxX + ROUND_WIDTH * 2, y: gf1.position.y };

  const allMatches = [...winnersMatches, ...losersMatches, ...lastLifeMatches, ...finalsMatches];
  const winnersConnectors = generateConnectors(winnersMatches, allMatches, COLORS.winners.line);
  const losersConnectors = generateConnectors(losersMatches, allMatches, COLORS.losers.line);
  const llConnectors = generateConnectors(lastLifeMatches, allMatches, COLORS.lastLife.line);
  const finalsConnectors = generateConnectors(finalsMatches, allMatches, COLORS.finals.line);
  const crossConnectors = generateCrossConnectors(allMatches, COLORS.losers.line, true);

  const gfConns = [];
  if (wbChamp) gfConns.push(...generateConnectors([wbChamp], allMatches, COLORS.winners.line));
  if (lbChamp) gfConns.push(...generateConnectors([lbChamp], allMatches, COLORS.losers.line));
  if (llChamp) gfConns.push(...generateConnectors([llChamp], allMatches, COLORS.lastLife.line));

  const allConnectors = [...winnersConnectors, ...losersConnectors, ...llConnectors, ...finalsConnectors, ...crossConnectors, ...gfConns];

  return {
    sections: [
      { id: 'winners', label: 'Winners Bracket', matches: winnersMatches, connectors: winnersConnectors, color: COLORS.winners },
      { id: 'losers', label: 'Losers Bracket (1st Loss)', matches: losersMatches, connectors: losersConnectors, color: COLORS.losers },
      { id: 'lastLife', label: 'Last Life Bracket (2nd Loss)', matches: lastLifeMatches, connectors: llConnectors, color: COLORS.lastLife },
      { id: 'finals', label: 'Grand Finals', matches: finalsMatches, connectors: [...finalsConnectors, ...gfConns], color: COLORS.finals },
    ],
    crossConnectors,
    allMatches,
    allConnectors,
  };
}
