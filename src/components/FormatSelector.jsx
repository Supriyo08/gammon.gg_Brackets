import { FORMATS } from '../constants';

export default function FormatSelector({ selected, onChange }) {
  return (
    <div className="format-selector">
      {FORMATS.map(format => (
        <button
          key={format.id}
          className={`format-btn ${selected === format.id ? 'active' : ''}`}
          onClick={() => onChange(format.id)}
        >
          {format.label}
        </button>
      ))}
    </div>
  );
}
