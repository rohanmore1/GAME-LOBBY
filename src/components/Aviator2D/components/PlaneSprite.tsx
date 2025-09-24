import React, { useEffect, useState } from 'react';

interface PlaneSpriteProps {
  frames: string[];
  width: number;
  height: number;
  fps?: number; // Optional for backward compatibility
  onLoad?: () => void;
  isActive?: boolean;
  showCenter?: boolean;
}

const PlaneSprite: React.FC<PlaneSpriteProps> = ({ 
  frames, 
  width, 
  height, 
  fps = 6, 
  onLoad, 
  isActive = true, 
  showCenter = false 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);

  // Load first frame
  useEffect(() => {
    let isMounted = true;

    // Load just the first frame
    const img = new Image();
    img.onload = () => {
      if (isMounted) {
        setImageLoaded(true);
        if (onLoad) onLoad();
      }
    };
    img.onerror = () => {
      if (isMounted) {
        setImageLoaded(true);
        if (onLoad) onLoad();
      }
    };
    img.src = frames[0];

    return () => {
      isMounted = false;
    };
  }, [frames, onLoad]);

  // Frame animation - during loader bar (showCenter = true) AND takeoff (!showCenter && isActive)
  useEffect(() => {
    if (frames.length <= 1) {
      // Reset to first frame if no animation frames available
      setCurrentFrame(0);
      return;
    }

    // Always animate frames during loader bar OR during takeoff (but not during crash)
    // Animation continues even when visually hidden
    const shouldAnimate = (showCenter || (!showCenter && isActive));
    
    if (!shouldAnimate) {
      // Reset to first frame when not animating
      setCurrentFrame(0);
      return;
    }

    // Animate frames during active phases
    const frameInterval = 1000 / fps; // Convert fps to milliseconds
    const intervalId = setInterval(() => {
      setCurrentFrame((prevFrame) => (prevFrame + 1) % frames.length);
    }, frameInterval);

    return () => {
      clearInterval(intervalId);
    };
  }, [showCenter, isActive, frames.length, fps]);

  if (!imageLoaded) {
    return (
      <div 
        style={{ 
          width, 
          height, 
          backgroundColor: 'transparent',
          transform: 'translateZ(0)'
        }} 
      />
    );
  }

  return (
    <div 
      style={{ 
        width, 
        height,
        position: 'relative',
        overflow: 'hidden',
        transform: 'translateZ(0)',
        willChange: 'transform'
      }}
    >
      <img
        src={frames[currentFrame] || frames[0]}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          imageRendering: 'crisp-edges',
          transform: 'translateZ(0)',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          display: 'block',
          opacity: isActive ? 1 : 0
        }}
      />
    </div>
  );
};

export default React.memo(PlaneSprite);


