import React from "react";
import "./AnimatedBurstBackground.css";
import { useSVGAssets } from "../utils/svgAssetManager";

const AnimatedBurstBackground: React.FC<{ animate?: boolean }> = () => {
  const svgAssets = useSVGAssets();
  
  return (
    <div
      className="burst-bg"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
        background: `url(${svgAssets.bgSunAlt}) center center / cover no-repeat, #111`,
      }}
    >
      {/* Subtle dark overlay for higher contrast */}
      <div className="burst-dark-overlay" />
      {/* Blue radial glow overlay */}
      <div className="burst-blue-glow" />
    </div>
  );
};

export default AnimatedBurstBackground;