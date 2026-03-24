import { MATCH_WIDTH, MATCH_HEIGHT } from '../constants';

export default function Match({ match, color }) {
  const { position, players, id } = match;
  const { x, y } = position;

  return (
    <g className="match-group">
      {/* Match background */}
      <rect
        x={x}
        y={y}
        width={MATCH_WIDTH}
        height={MATCH_HEIGHT}
        rx={6}
        ry={6}
        fill={color.bg}
        stroke={color.border}
        strokeWidth={1.5}
      />

      {/* Divider line */}
      <line
        x1={x}
        y1={y + MATCH_HEIGHT / 2}
        x2={x + MATCH_WIDTH}
        y2={y + MATCH_HEIGHT / 2}
        stroke={color.border}
        strokeWidth={0.5}
        strokeOpacity={0.4}
      />

      {/* Match ID label */}
      <text
        x={x + MATCH_WIDTH - 5}
        y={y + 10}
        fill={color.text}
        fontSize={8}
        textAnchor="end"
        opacity={0.4}
      >
        {id}
      </text>

      {/* Player 1 */}
      <text
        x={x + 8}
        y={y + MATCH_HEIGHT * 0.3 + 4}
        fill="#e0e0e0"
        fontSize={11}
        fontFamily="monospace"
      >
        {players[0] || 'TBD'}
      </text>

      {/* Player 2 */}
      <text
        x={x + 8}
        y={y + MATCH_HEIGHT * 0.7 + 4}
        fill="#e0e0e0"
        fontSize={11}
        fontFamily="monospace"
      >
        {players[1] || 'TBD'}
      </text>
    </g>
  );
}
