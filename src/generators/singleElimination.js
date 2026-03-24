import { createMatch, generateSeeding, layoutBracket, generateConnectors, getNumRounds } from './utils';
import { COLORS } from '../constants';

export function generateSingleElimination(numPlayers) {
  const numRounds = getNumRounds(numPlayers);
  const seeds = generateSeeding(numPlayers);
  const matches = [];

  // Generate round 1 matches
  const round1Count = numPlayers / 2;
  for (let i = 0; i < round1Count; i++) {
    matches.push(createMatch({
      id: `W-R1-M${i + 1}`,
      round: 1,
      section: 'winners',
      matchIndex: i,
      player1: `Seed ${seeds[i * 2]}`,
      player2: `Seed ${seeds[i * 2 + 1]}`,
    }));
  }

  // Generate subsequent rounds
  for (let r = 2; r <= numRounds; r++) {
    const matchCount = numPlayers / Math.pow(2, r);
    for (let i = 0; i < matchCount; i++) {
      const match = createMatch({
        id: `W-R${r}-M${i + 1}`,
        round: r,
        section: 'winners',
        matchIndex: i,
      });
      matches.push(match);
    }
  }

  // Link matches: winner of each pair feeds into next round
  for (let r = 1; r < numRounds; r++) {
    const roundMatches = matches.filter(m => m.round === r && m.section === 'winners');
    const nextRoundMatches = matches.filter(m => m.round === r + 1 && m.section === 'winners');

    for (let i = 0; i < roundMatches.length; i++) {
      const nextMatchIndex = Math.floor(i / 2);
      if (nextRoundMatches[nextMatchIndex]) {
        roundMatches[i].nextMatchId = nextRoundMatches[nextMatchIndex].id;
        roundMatches[i].nextSlot = i % 2;
      }
    }
  }

  // Layout
  layoutBracket(matches);

  // Generate connectors
  const connectors = generateConnectors(matches, matches, COLORS.winners.line);

  // Round labels
  const roundLabels = [];
  for (let r = 1; r <= numRounds; r++) {
    const label = r === numRounds ? 'Finals' : r === numRounds - 1 ? 'Semifinals' : `Round ${r}`;
    roundLabels.push({ round: r, label, section: 'winners' });
  }

  return {
    sections: [
      { id: 'winners', label: 'Main Bracket', matches, connectors, color: COLORS.winners },
    ],
    roundLabels,
    allMatches: matches,
    allConnectors: connectors,
  };
}
