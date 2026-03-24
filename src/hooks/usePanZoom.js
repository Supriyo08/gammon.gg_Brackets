import { useState, useCallback, useRef, useEffect } from 'react';

export default function usePanZoom(initialViewBox) {
  const [viewBox, setViewBox] = useState(initialViewBox);
  const [scale, setScale] = useState(1);
  const isPanning = useRef(false);
  const startPoint = useRef({ x: 0, y: 0 });
  const svgRef = useRef(null);

  const resetView = useCallback(() => {
    setViewBox(initialViewBox);
    setScale(1);
  }, [initialViewBox]);

  useEffect(() => {
    setViewBox(initialViewBox);
    setScale(1);
  }, [initialViewBox]);

  const handleMouseDown = useCallback((e) => {
    if (e.button !== 0) return; // Only left click
    isPanning.current = true;
    startPoint.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.style.cursor = 'grabbing';
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isPanning.current) return;

    const dx = (e.clientX - startPoint.current.x) * (viewBox.width / window.innerWidth);
    const dy = (e.clientY - startPoint.current.y) * (viewBox.height / window.innerHeight);

    setViewBox(prev => ({
      ...prev,
      x: prev.x - dx,
      y: prev.y - dy,
    }));

    startPoint.current = { x: e.clientX, y: e.clientY };
  }, [viewBox.width, viewBox.height]);

  const handleMouseUp = useCallback((e) => {
    isPanning.current = false;
    if (e.currentTarget) {
      e.currentTarget.style.cursor = 'grab';
    }
  }, []);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
    const newScale = Math.max(0.1, Math.min(10, scale * zoomFactor));

    // Zoom toward cursor position
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const cursorX = ((e.clientX - rect.left) / rect.width) * viewBox.width + viewBox.x;
    const cursorY = ((e.clientY - rect.top) / rect.height) * viewBox.height + viewBox.y;

    const newWidth = viewBox.width * zoomFactor;
    const newHeight = viewBox.height * zoomFactor;

    setViewBox({
      x: cursorX - (cursorX - viewBox.x) * zoomFactor,
      y: cursorY - (cursorY - viewBox.y) * zoomFactor,
      width: newWidth,
      height: newHeight,
    });

    setScale(newScale);
  }, [scale, viewBox]);

  const zoomIn = useCallback(() => {
    setViewBox(prev => ({
      x: prev.x + prev.width * 0.1,
      y: prev.y + prev.height * 0.1,
      width: prev.width * 0.8,
      height: prev.height * 0.8,
    }));
    setScale(s => s * 1.25);
  }, []);

  const zoomOut = useCallback(() => {
    setViewBox(prev => ({
      x: prev.x - prev.width * 0.125,
      y: prev.y - prev.height * 0.125,
      width: prev.width * 1.25,
      height: prev.height * 1.25,
    }));
    setScale(s => s * 0.8);
  }, []);

  return {
    viewBox,
    scale,
    svgRef,
    handlers: {
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
    },
    handleWheel,
    zoomIn,
    zoomOut,
    resetView,
  };
}
