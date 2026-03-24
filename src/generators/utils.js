import { MATCH_WIDTH, MATCH_HEIGHT, HORIZONTAL_GAP, VERTICAL_GAP, ROUND_WIDTH } from '../constants';

/**
 * Generate standard seeding order for a bracket.
 * For n players: seed 1 vs seed n, seed 2 vs seed n-1, etc.
 * Arranged so that seeds meet at the expected round.
 */
export function generateSeeding(numPlayers) {
  const rounds = Math.log2(numPlayers);
  let seeds = [1, 2];

  for (let r = 1; r < rounds; r++) {
    const newSeeds = [];
    const sum = Math.pow(2, r + 1) + 1;
    for (const seed of seeds) {
      newSeeds.push(seed);
      newSeeds.push(sum - seed);
    }
    seeds = newSeeds;
  }

  return seeds;
}

/**
 * Generate player names from seed numbers
 */
export function generatePlayers(numPlayers) {
  return Array.from({ length: numPlayers }, (_, i) => `Player ${i + 1}`);
}

/**
 * Create a match object
 */
export function createMatch({ id, round, section, matchIndex, player1 = null, player2 = null }) {
  return {
    id,
    round,
    section,
    matchIndex,
    players: [player1, player2],
    nextMatchId: null,
    nextLoserMatchId: null,
    nextSlot: null,
    nextLoserSlot: null,
    position: { x: 0, y: 0 },
  };
}

/**
 * Calculate positions for a standard single-elimination style bracket section.
 * Returns the total height used.
 */
export function layoutBracket(matches, startX = 0, startY = 0) {
  if (matches.length === 0) return 0;

  const rounds = {};
  for (const m of matches) {
    if (!rounds[m.round]) rounds[m.round] = [];
    rounds[m.round].push(m);
  }

  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const firstRound = roundNumbers[0];
  const firstRoundMatches = rounds[firstRound] || [];

  // Position first round evenly
  for (let i = 0; i < firstRoundMatches.length; i++) {
    firstRoundMatches[i].position = {
      x: startX + (firstRoundMatches[i].round - firstRound) * ROUND_WIDTH,
      y: startY + i * (MATCH_HEIGHT + VERTICAL_GAP),
    };
  }

  // Position subsequent rounds centered between feeders
  for (let ri = 1; ri < roundNumbers.length; ri++) {
    const roundNum = roundNumbers[ri];
    const roundMatches = rounds[roundNum];

    for (let i = 0; i < roundMatches.length; i++) {
      const match = roundMatches[i];
      // Find feeder matches
      const feeders = matches.filter(m => m.nextMatchId === match.id);

      if (feeders.length === 2) {
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: (feeders[0].position.y + feeders[1].position.y) / 2,
        };
      } else if (feeders.length === 1) {
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: feeders[0].position.y,
        };
      } else {
        // No feeders found (e.g., grand final fed from different sections)
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: startY + i * (MATCH_HEIGHT + VERTICAL_GAP),
        };
      }
    }
  }

  // Calculate total height
  let maxY = 0;
  for (const m of matches) {
    maxY = Math.max(maxY, m.position.y + MATCH_HEIGHT);
  }

  return maxY - startY;
}

/**
 * Layout a losers bracket where rounds alternate between
 * "minor" rounds (internal losers play each other) and
 * "major" rounds (winners drop-down feeds join)
 */
export function layoutLosersBracket(matches, startX = 0, startY = 0) {
  if (matches.length === 0) return 0;

  const rounds = {};
  for (const m of matches) {
    if (!rounds[m.round]) rounds[m.round] = [];
    rounds[m.round].push(m);
  }

  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const firstRound = roundNumbers[0];
  const firstRoundMatches = rounds[firstRound] || [];

  // Position first round evenly
  for (let i = 0; i < firstRoundMatches.length; i++) {
    firstRoundMatches[i].position = {
      x: startX + (firstRoundMatches[i].round - firstRound) * ROUND_WIDTH,
      y: startY + i * (MATCH_HEIGHT + VERTICAL_GAP),
    };
  }

  // Position subsequent rounds
  for (let ri = 1; ri < roundNumbers.length; ri++) {
    const roundNum = roundNumbers[ri];
    const roundMatches = rounds[roundNum];

    for (let i = 0; i < roundMatches.length; i++) {
      const match = roundMatches[i];
      const feeders = matches.filter(m => m.nextMatchId === match.id);

      if (feeders.length === 2) {
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: (feeders[0].position.y + feeders[1].position.y) / 2,
        };
      } else if (feeders.length === 1) {
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: feeders[0].position.y,
        };
      } else {
        match.position = {
          x: startX + (match.round - firstRound) * ROUND_WIDTH,
          y: startY + i * (MATCH_HEIGHT + VERTICAL_GAP),
        };
      }
    }
  }

  let maxY = 0;
  for (const m of matches) {
    maxY = Math.max(maxY, m.position.y + MATCH_HEIGHT);
  }

  return maxY - startY;
}

/**
 * Generate connector data between two matches
 */
export function generateConnector(fromMatch, toMatch, slot, color) {
  const fromX = fromMatch.position.x + MATCH_WIDTH;
  const fromY = fromMatch.position.y + MATCH_HEIGHT / 2;
  const toX = toMatch.position.x;
  const toY = toMatch.position.y + (slot === 0 ? MATCH_HEIGHT * 0.3 : MATCH_HEIGHT * 0.7);
  const midX = (fromX + toX) / 2;

  return {
    id: `conn-${fromMatch.id}-${toMatch.id}`,
    path: `M ${fromX} ${fromY} H ${midX} V ${toY} H ${toX}`,
    color,
  };
}

/**
 * Generate all connectors for a set of matches within a section
 */
export function generateConnectors(matches, allMatches, color) {
  const connectors = [];
  const matchMap = {};
  for (const m of allMatches) {
    matchMap[m.id] = m;
  }

  for (const match of matches) {
    if (match.nextMatchId && matchMap[match.nextMatchId]) {
      const toMatch = matchMap[match.nextMatchId];
      connectors.push(generateConnector(match, toMatch, match.nextSlot || 0, color));
    }
  }

  return connectors;
}

/**
 * Generate cross-section connectors (e.g., losers dropping from winners to losers bracket)
 */
export function generateCrossConnectors(allMatches, color, dashed = true) {
  const connectors = [];
  const matchMap = {};
  for (const m of allMatches) {
    matchMap[m.id] = m;
  }

  for (const match of allMatches) {
    if (match.nextLoserMatchId && matchMap[match.nextLoserMatchId]) {
      const toMatch = matchMap[match.nextLoserMatchId];
      const fromX = match.position.x + MATCH_WIDTH;
      const fromY = match.position.y + MATCH_HEIGHT / 2;
      const toX = toMatch.position.x;
      const toY = toMatch.position.y + (match.nextLoserSlot === 1 ? MATCH_HEIGHT * 0.7 : MATCH_HEIGHT * 0.3);
      const midX = fromX + 20;

      connectors.push({
        id: `cross-${match.id}-${toMatch.id}`,
        path: `M ${fromX} ${fromY} H ${midX} V ${toY} H ${toX}`,
        color,
        dashed,
      });
    }
  }

  return connectors;
}

export function getNumRounds(numPlayers) {
  return Math.ceil(Math.log2(numPlayers));
}
