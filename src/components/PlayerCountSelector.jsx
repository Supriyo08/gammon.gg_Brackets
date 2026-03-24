import { PLAYER_COUNTS } from '../constants';

export default function PlayerCountSelector({ selected, onChange }) {
  return (
    <div className="player-count-selector">
      <label>Players:</label>
      {PLAYER_COUNTS.map(count => (
        <button
          key={count}
          className={`count-btn ${selected === count ? 'active' : ''}`}
          onClick={() => onChange(count)}
        >
          {count}
        </button>
      ))}
    </div>
  );
}
