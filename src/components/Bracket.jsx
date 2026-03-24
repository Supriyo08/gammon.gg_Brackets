import { useMemo, useEffect } from 'react';
import BracketSection from './BracketSection';
import Connector from './Connector';
import usePanZoom from '../hooks/usePanZoom';
import { MATCH_WIDTH, MATCH_HEIGHT } from '../constants';

export default function Bracket({ bracketData }) {
  const { sections, crossConnectors, allMatches } = bracketData;

  // Calculate SVG bounds
  const bounds = useMemo(() => {
    if (!allMatches || allMatches.length === 0) {
      return { x: 0, y: 0, width: 800, height: 600 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const m of allMatches) {
      minX = Math.min(minX, m.position.x);
      minY = Math.min(minY, m.position.y);
      maxX = Math.max(maxX, m.position.x + MATCH_WIDTH);
      maxY = Math.max(maxY, m.position.y + MATCH_HEIGHT);
    }

    const padding = 80;
    return {
      x: minX - padding,
      y: minY - padding,
      width: maxX - minX + padding * 2,
      height: maxY - minY + padding * 2,
    };
  }, [allMatches]);

  const { viewBox, svgRef, handlers, handleWheel, zoomIn, zoomOut, resetView, scale } = usePanZoom(bounds);

  // Attach wheel handler with passive: false
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const wheelHandler = (e) => handleWheel(e);
    svg.addEventListener('wheel', wheelHandler, { passive: false });
    return () => svg.removeEventListener('wheel', wheelHandler);
  }, [handleWheel, svgRef]);

  if (!allMatches || allMatches.length === 0) {
    return <div className="bracket-empty">No bracket data</div>;
  }

  const matchCount = allMatches.length;
  const connectorCount = crossConnectors ? crossConnectors.length : 0;

  return (
    <div className="bracket-container">
      <div className="bracket-controls">
        <button onClick={zoomIn} title="Zoom In">+</button>
        <button onClick={zoomOut} title="Zoom Out">−</button>
        <button onClick={resetView} title="Reset View">Reset</button>
        <span className="bracket-info">
          {matchCount} matches | Zoom: {Math.round((1 / (viewBox.width / bounds.width)) * 100)}%
        </span>
      </div>

      <svg
        ref={svgRef}
        className="bracket-svg"
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ cursor: 'grab' }}
        {...handlers}
      >
        {/* Background grid pattern */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#222" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect
          x={viewBox.x - 1000}
          y={viewBox.y - 1000}
          width={viewBox.width + 2000}
          height={viewBox.height + 2000}
          fill="url(#grid)"
        />

        {/* Cross-section connectors (dashed, behind everything) */}
        {crossConnectors && crossConnectors.map(conn => (
          <Connector key={conn.id} connector={conn} />
        ))}

        {/* Bracket sections */}
        {sections.map(section => (
          <BracketSection key={section.id} section={section} />
        ))}
      </svg>
    </div>
  );
}
