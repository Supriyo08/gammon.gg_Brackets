import { useState, useMemo } from 'react';
import Bracket from './Bracket';
import FormatSelector from './FormatSelector';
import PlayerCountSelector from './PlayerCountSelector';
import { generateSingleElimination } from '../generators/singleElimination';
import { generateDoubleElimination } from '../generators/doubleElimination';
import { generateTripleElimination } from '../generators/tripleElimination';
import { generateConsolation } from '../generators/consolation';
import { generateRebuy } from '../generators/rebuy';
import { generateLastChance } from '../generators/lastChance';

const generators = {
  single: generateSingleElimination,
  double: generateDoubleElimination,
  triple: generateTripleElimination,
  consolation: generateConsolation,
  rebuy: generateRebuy,
  lastChance: generateLastChance,
};

/**
 * TournamentBracket - Drop-in tournament bracket component.
 *
 * @param {Object} props
 * @param {string} [props.format='single'] - Tournament format: 'single' | 'double' | 'triple' | 'consolation' | 'rebuy' | 'lastChance'
 * @param {number} [props.playerCount=8] - Number of players (must be power of 2: 4, 8, 16, 32, 64, 128, 256, 512, 1024)
 * @param {boolean} [props.showControls=false] - Show format and player count selector UI
 * @param {string} [props.className] - Additional CSS class for the wrapper div
 * @param {Object} [props.style] - Inline styles for the wrapper div
 * @param {Object} [props.bracketData] - Pre-generated bracket data (skips internal generation if provided)
 */
export default function TournamentBracket({
  format: initialFormat = 'single',
  playerCount: initialPlayerCount = 8,
  showControls = false,
  className = '',
  style = {},
  bracketData: externalData = null,
}) {
  const [format, setFormat] = useState(initialFormat);
  const [playerCount, setPlayerCount] = useState(initialPlayerCount);

  // Use external data if provided, otherwise generate internally
  const bracketData = useMemo(() => {
    if (externalData) return externalData;

    const generator = generators[format];
    if (!generator) return null;

    try {
      return generator(playerCount);
    } catch (err) {
      console.error('bracket-forge: generation error', err);
      return null;
    }
  }, [format, playerCount, externalData]);

  return (
    <div
      className={`bracket-forge ${className}`}
      style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', ...style }}
    >
      {showControls && (
        <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <FormatSelector selected={format} onChange={setFormat} />
          <PlayerCountSelector selected={playerCount} onChange={setPlayerCount} />
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0 }}>
        {bracketData ? (
          <Bracket bracketData={bracketData} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' }}>
            Failed to generate bracket.
          </div>
        )}
      </div>
    </div>
  );
}
