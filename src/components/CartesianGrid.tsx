import React, { useRef, useEffect, useState } from "react";

interface CartesianGridProps {
  initialPoint: [number, number];
  coordinates: [number, number][];
  showCoordinates?: boolean; // Renders the actual labels
  showShape?: boolean; // Renders the lines connecting points
  interactivePointIndex?: number | null; // Highlighted point
}

export const CartesianGrid: React.FC<CartesianGridProps> = ({
  initialPoint,
  coordinates,
  showCoordinates = true,
  showShape = true,
  interactivePointIndex = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });

  // Handle responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep it square
        setDimensions({ width, height: width });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const gridMin = -10;
  const gridMax = 10;
  const range = gridMax - gridMin;

  const { width, height } = dimensions;
  const padding = 25; // padding for labels
  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;

  // Convert Cartesian (x, y) coordinates to SVG space pixel positions
  const getSvgCoordinates = (x: number, y: number) => {
    // x: ranges from -10 to +10. Translate -10 to 0, and 10 to plotWidth
    const svgX = padding + ((x - gridMin) / range) * plotWidth;
    // y: ranges from -10 to +10, but SVG y starts at top so invert
    const svgY = padding + ((gridMax - y) / range) * plotHeight;
    return { x: svgX, y: svgY };
  };

  // Generate grid lines coordinates
  const gridLines = [];
  for (let i = gridMin; i <= gridMax; i++) {
    // Vertical grid line
    const startV = getSvgCoordinates(i, gridMin);
    const endV = getSvgCoordinates(i, gridMax);
    // Horizontal grid line
    const startH = getSvgCoordinates(gridMin, i);
    const endH = getSvgCoordinates(gridMax, i);

    gridLines.push({
      key: `v-${i}`,
      x1: startV.x,
      y1: startV.y,
      x2: endV.x,
      y2: endV.y,
      isAxis: i === 0,
      val: i,
    });

    gridLines.push({
      key: `h-${i}`,
      x1: startH.x,
      y1: startH.y,
      x2: endH.x,
      y2: endH.y,
      isAxis: i === 0,
      val: i,
    });
  }

  // Convert user coordinates list into sequential SVG points
  const svgPoints = coordinates.map((pt) => getSvgCoordinates(pt[0], pt[1]));

  return (
    <div
      ref={containerRef}
      className="w-full relative aspect-square bg-[#F8FAFC]/50 rounded-2xl border-4 border-purple-100 shadow-inner flex items-center justify-center p-1 select-none overflow-hidden"
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full"
      >
        {/* Defs for arrow markers */}
        <defs>
          <marker
            id="vector-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
          </marker>
          <marker
            id="thick-axis-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0F172A" />
          </marker>
        </defs>

        {/* 1. Thin Grid Lines */}
        {gridLines
          .filter((line) => !line.isAxis)
          .map((line) => (
            <line
              key={line.key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="2,3"
            />
          ))}

        {/* 2. Bold Cartesian Axes (X and Y axis) */}
        {gridLines
          .filter((line) => line.isAxis)
          .map((line) => {
            const isYAxis = line.key.startsWith("v");
            return (
              <line
                key={line.key}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="#0F172A"
                strokeWidth="2.5"
                // Add tiny arrowheads on coordinate axis end points
                markerEnd={
                  isYAxis
                    ? line.val === gridMax
                      ? "url(#thick-axis-arrow)"
                      : undefined
                    : line.val === gridMax
                    ? "url(#thick-axis-arrow)"
                    : undefined
                }
                markerStart={
                  isYAxis
                    ? line.val === gridMin
                      ? "url(#thick-axis-arrow)"
                      : undefined
                    : line.val === gridMin
                    ? "url(#thick-axis-arrow)"
                    : undefined
                }
              />
            );
          })}

        {/* 3. Coordinate axis number labels */}
        {gridLines.map((line) => {
          if (line.val % 5 !== 0 || line.val === 0) return null;

          if (line.key.startsWith("v")) {
            // Y Axis coordinates labels (positioned next to X=0 vertical line)
            const labelPos = getSvgCoordinates(0.3, line.val);
            return (
              <text
                key={`label-y-${line.val}`}
                x={labelPos.x}
                y={labelPos.y + 4}
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
                fontWeight="500"
                fill="#475569"
                textAnchor="start"
              >
                {line.val}
              </text>
            );
          } else {
            // X Axis coordinates labels (positioned next to Y=0 horizontal line)
            const labelPos = getSvgCoordinates(line.val, -0.6);
            return (
              <text
                key={`label-x-${line.val}`}
                x={labelPos.x}
                y={labelPos.y + 2}
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
                fontWeight="500"
                fill="#475569"
                textAnchor="middle"
              >
                {line.val}
              </text>
            );
          }
        })}

        {/* Subtitle labels for axis title directions */}
        <text
          x={getSvgCoordinates(gridMax - 0.5, -0.8).x}
          y={getSvgCoordinates(gridMax - 0.5, -0.8).y}
          fontSize="12"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
          fill="#0F172A"
          textAnchor="middle"
        >
          X
        </text>
        <text
          x={getSvgCoordinates(0.6, gridMax - 0.5).x}
          y={getSvgCoordinates(0.6, gridMax - 0.5).y}
          fontSize="12"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
          fill="#0F172A"
          textAnchor="start"
        >
          Y
        </text>

        {/* Origin '0' */}
        {(() => {
          const originPos = getSvgCoordinates(-0.5, -0.6);
          return (
            <text
              x={originPos.x}
              y={originPos.y}
              fontFamily="JetBrains Mono, monospace"
              fontSize="11"
              fontWeight="600"
              fill="#475569"
              textAnchor="middle"
            >
              0
            </text>
          );
        })()}

        {/* 4. Draw Connecting Shapes (Only in Teacher Mode / showShape = true) */}
        {showShape && svgPoints.length > 1 && (
          <g>
            {/* Outline connection path */}
            <path
              d={`M ${svgPoints.map((pt) => `${pt.x} ${pt.y}`).join(" L ")}`}
              fill="rgba(192, 132, 252, 0.15)"
              stroke="#A855F7"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />

            {/* Direct vector movement lines (dashed with blue arrows) to illustrate the paths */}
            {svgPoints.map((pt, index) => {
              if (index === 0) return null;
              const prev = svgPoints[index - 1];
              return (
                <line
                  key={`vector-${index}`}
                  x1={prev.x}
                  y1={prev.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="#0284C7"
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                  markerEnd="url(#vector-arrow)"
                />
              );
            })}
          </g>
        )}

        {/* 5. Highlighted Dots/Vertices */}
        {showShape &&
          coordinates.map((pt, index) => {
            const pos = getSvgCoordinates(pt[0], pt[1]);
            const isHighlighted = interactivePointIndex === index;
            const isInitial = index === 0;

            return (
              <g key={`vertex-g-${index}`} className="group cursor-pointer">
                {/* Visual glow indicator */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHighlighted ? 12 : 7}
                  fill={isInitial ? "rgba(225, 29, 72, 0.25)" : "rgba(168, 85, 247, 0.25)"}
                  className="transition-all duration-300 animate-pulse"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHighlighted ? 6 : 4}
                  fill={isInitial ? "#E11D48" : "#A855F7"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  className="transition-all duration-200 group-hover:scale-125"
                />

                {/* Micro tooltip label for each vertex coordinate point */}
                {showCoordinates && (
                  <g className={isHighlighted ? "opacity-100" : "opacity-0 group-hover:opacity-100 transition-opacity duration-200"}>
                    <rect
                      x={pos.x - 30}
                      y={pos.y - 30}
                      width="60"
                      height="20"
                      rx="6"
                      fill="#1E293B"
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 16}
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                      textAnchor="middle"
                    >
                      {isInitial ? "A awal" : `T${index}`} ({pt[0]},{pt[1]})
                    </text>
                  </g>
                )}
              </g>
            );
          })}
      </svg>
    </div>
  );
};
