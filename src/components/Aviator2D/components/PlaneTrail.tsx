import React, { useEffect, useState, useRef } from "react";

interface PlaneTrailProps {
  progress: number; // 0 to 1
  color?: string;
  renderPlane?: (x: number, y: number) => React.ReactNode;
}

const WIDTH = 1200;
const DEFAULT_HEIGHT = 400;
const CURVE_WIDTH_RATIO = 0.75; // 75% of the SVG width
const CURVE_MARGIN_RIGHT = 40; // px

const PlaneTrail: React.FC<PlaneTrailProps> = ({
  progress,
  color = "#e23b4a",
  renderPlane
}) => {

  const [svgHeight, setSvgHeight] = useState(DEFAULT_HEIGHT);
  const [svgWidth, setSvgWidth] = useState(WIDTH);
  const [flyOffset, setFlyOffset] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Animate the up/down offset for the plane ONLY when at the end
  useEffect(() => {
    if (progress === 1) {
      let frame: number;
      const animate = () => {
        setFlyOffset((prev) => prev + 0.012); // Slower up/down motion
        frame = requestAnimationFrame(animate);
      };
      animate();
      return () => cancelAnimationFrame(frame);
    } else {
      setFlyOffset(0);
    }
  }, [progress]);

  // Dynamically update svgHeight and svgWidth to match parent container
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setSvgHeight(containerRef.current.offsetHeight);
        setSvgWidth(containerRef.current.offsetWidth);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Generate a smooth, increasing curve (no wave), with left-bottom fill
  const getPath = () => {
    const curveWidth = svgWidth * CURVE_WIDTH_RATIO + 60;
    const points = [];
    const steps = 100;
    for (let i = 0; i <= steps * progress; i++) {
      const t = i / steps;
      const x = t * (curveWidth - CURVE_MARGIN_RIGHT);
      let y = svgHeight - Math.pow(t, 1.7) * svgHeight * 0.85;
      y = Math.max(0, Math.min(svgHeight, y));
      points.push(`${x},${y}`);
    }
    const lastX = (curveWidth - CURVE_MARGIN_RIGHT) * progress;
    return `M0,${svgHeight} L${points.join(" ")} L${lastX},${svgHeight} Z`;
  };

  // Tip position for the plane, with margin
  const curveWidth = svgWidth * CURVE_WIDTH_RATIO + 60;
  const tipT = progress;
  const tipX = (progress === 1 ? 1 : tipT) * (curveWidth - CURVE_MARGIN_RIGHT);
  let tipY = svgHeight - Math.pow(progress === 1 ? 1 : tipT, 1.7) * svgHeight * 0.85;
  tipY = Math.max(0, Math.min(svgHeight, tipY));
  const flyY = tipY;

  return (
    <div ref={containerRef} style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{
          width: "100%",
          height: "100%",
        }}
      >
        <path d={getPath()} fill={color} fillOpacity={0.5} />
        {renderPlane && renderPlane(tipX, flyY)}
      </svg>
    </div>
  );
};

export default PlaneTrail;
