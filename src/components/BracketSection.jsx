import Match from './Match';
import Connector from './Connector';
import { ROUND_WIDTH } from '../constants';

export default function BracketSection({ section }) {
  const { label, matches, connectors, color } = section;

  if (!matches || matches.length === 0) return null;

  // Find the leftmost x and topmost y for label placement
  let minX = Infinity, minY = Infinity;
  for (const m of matches) {
    if (m.position.x < minX) minX = m.position.x;
    if (m.position.y < minY) minY = m.position.y;
  }

  return (
    <g className="bracket-section">
      {/* Section label */}
      <text
        x={minX}
        y={minY - 12}
        fill={color.text}
        fontSize={14}
        fontWeight="bold"
        fontFamily="sans-serif"
      >
        {label}
      </text>

      {/* Connectors (drawn first so they're behind matches) */}
      {connectors && connectors.map(conn => (
        <Connector key={conn.id} connector={conn} />
      ))}

      {/* Matches */}
      {matches.map(match => (
        <Match key={match.id} match={match} color={color} />
      ))}
    </g>
  );
}
