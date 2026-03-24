import { useState, useMemo } from 'react';
import FormatSelector from './components/FormatSelector';
import PlayerCountSelector from './components/PlayerCountSelector';
import Bracket from './components/Bracket';
import { generateSingleElimination } from './generators/singleElimination';
import { generateDoubleElimination } from './generators/doubleElimination';
import { generateTripleElimination } from './generators/tripleElimination';
import { generateConsolation } from './generators/consolation';
import { generateRebuy } from './generators/rebuy';
import { generateLastChance } from './generators/lastChance';
import './App.css';

const generators = {
  single: generateSingleElimination,
  double: generateDoubleElimination,
  triple: generateTripleElimination,
  consolation: generateConsolation,
  rebuy: generateRebuy,
  lastChance: generateLastChance,
};

const formatDescriptions = {
  single: 'Lose once and you\'re out. The classic bracket format.',
  double: 'Must lose twice to be eliminated. Features Winners and Losers brackets with Grand Finals.',
  triple: 'Must lose three times. Winners, Losers (1st loss), and Last Life (2nd loss) brackets.',
  consolation: 'Main single-elimination bracket plus a consolation bracket for Round 1 losers.',
  rebuy: 'Losers from Rounds 1-2 can buy back in through a secondary bracket.',
  lastChance: 'Losers from every round get one more chance in a separate Last Chance bracket.',
};

function App() {
  const [format, setFormat] = useState('single');
  const [playerCount, setPlayerCount] = useState(8);

  const bracketData = useMemo(() => {
    const generator = generators[format];
    if (!generator) return null;
    try {
      return generator(playerCount);
    } catch (err) {
      console.error('Bracket generation error:', err);
      return null;
    }
  }, [format, playerCount]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tournament Bracket Generator</h1>
        <p className="format-desc">{formatDescriptions[format]}</p>
      </header>

      <div className="controls">
        <FormatSelector selected={format} onChange={setFormat} />
        <PlayerCountSelector selected={playerCount} onChange={setPlayerCount} />
      </div>

      <main className="bracket-main">
        {bracketData ? (
          <Bracket bracketData={bracketData} />
        ) : (
          <div className="bracket-error">
            Failed to generate bracket. Try a different configuration.
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>Scroll to zoom | Click and drag to pan | </span>
        <span className="legend">
          <span className="legend-item winners">Winners</span>
          <span className="legend-item losers">Losers</span>
          <span className="legend-item finals">Finals</span>
          <span className="legend-item consolation-leg">Consolation</span>
          <span className="legend-item rebuy-leg">Rebuy</span>
          <span className="legend-item lastlife-leg">Last Life</span>
        </span>
      </footer>
    </div>
  );
}

export default App;
