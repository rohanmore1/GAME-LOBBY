import React, { useEffect, useRef, useState } from "react";

interface LoaderBarProps {
  duration?: number; // in ms
  onComplete?: () => void;
}

const LoaderBar: React.FC<LoaderBarProps> = ({ duration = 7000, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  // Keep latest onComplete without retriggering the animation effect
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let startTime: number | null = null;
    let animationId: number;

    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime; // Align time origin with rAF
      const elapsed = currentTime - startTime;
      const percent = Math.min(Math.max(elapsed / duration, 0), 1);
      setProgress(percent);

      if (percent < 1) {
        animationId = requestAnimationFrame(animate);
      } else {
        if (onCompleteRef.current) onCompleteRef.current();
      }
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [duration]);

  return (
    <div style={{
      width: 200,
      height: 3,
      borderRadius: 1.5,
      background: "#333333", // Gray background for entire line
      margin: "0 auto 12px auto",
      overflow: "hidden",
      position: "relative"
    }}>
      <div style={{
        height: "100%",
        width: `${(1 - progress) * 100}%`,
        background: "linear-gradient(90deg, #ff0000 70%, #cc0000 100%)", // Red line that shrinks
        borderRadius: 1.5,
        position: "absolute",
        left: 0, // Start from left
        right: "auto"
      }} />
    </div>
  );
};

export default LoaderBar; 