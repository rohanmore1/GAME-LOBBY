import React, { useEffect, useRef, type ReactNode } from 'react';
import { saveAnimationState, getAnimationState } from '../utils/localStorage';

interface Point {
  x: number;
  y: number;
}

interface TakeoffMotionProps {
  children: ReactNode;
  isActive: boolean;
  crashed: boolean;
  duration?: number; // in ms
  gameAreaRef: React.RefObject<HTMLDivElement | null>;
  onAnimate?: (point: Point) => void;
  onPositionChange?: (point: Point) => void;
  showCenter: boolean;
  animationEnabled: boolean;
}

const TakeoffMotion: React.FC<TakeoffMotionProps> = ({
  children,
  isActive,
  crashed,
  duration = 5000,
  gameAreaRef,
  onAnimate,
  onPositionChange,
  showCenter,
  animationEnabled,
}) => {
  const motionRef = useRef<HTMLDivElement | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ x: number; y: number }>({ x: 10, y: -2 });
  const animationProgressRef = useRef<number>(0);
  const animationStartTimeRef = useRef<number>(0);

  // Simple animation function
  const animate = (currentTime: number) => {
    if (!motionRef.current || !gameAreaRef.current || !isActive || crashed) {
      return;
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = currentTime;
    }
    
    const elapsed = currentTime - startTimeRef.current;
    const takeoffProgress = Math.min(elapsed / duration, 1);
    
    const gameArea = gameAreaRef.current;
    const gameWidth = gameArea.clientWidth;
    const gameHeight = gameArea.clientHeight;
    const planeWidth = 150;
    const planeHeight = 112;
    const initialX = 10;
    const initialY = -2;
    
    const maxTravelX = gameWidth - planeWidth - initialX; 
    const maxTravelY = gameHeight - planeHeight;
    const preferredTravelX = gameWidth * 0.75 - initialX;
    const travelX = Math.min(preferredTravelX, maxTravelX);
    const travelY = maxTravelY;

    // Simple easing
    const xEase = takeoffProgress;
    const yEase = takeoffProgress * takeoffProgress;

    const takeoffX = initialX + xEase * travelX;
    const takeoffY = initialY - yEase * travelY;

    let finalX = takeoffX;
    let finalY = takeoffY;

    if (takeoffProgress >= 1) {
      const timeInHover = elapsed - duration;
      const hoverFrequency = 0.001;
      const hoverProgress = (1 - Math.cos(timeInHover * hoverFrequency)) / 2;
      
      const xOscillation = hoverProgress * 40;
      const yOscillation = hoverProgress * 80;
      
      finalX = takeoffX + xOscillation;
      finalY = takeoffY + yOscillation;
    }
    
    // Use transform3d for hardware acceleration
    motionRef.current.style.transform = `translate3d(${finalX}px, ${finalY}px, 0)`;
    
    lastPositionRef.current = { x: finalX, y: finalY };
    onAnimate?.({ x: finalX, y: finalY });
    
    // Save animation progress every 100ms for smooth restoration
    if (Math.floor(elapsed / 100) !== Math.floor((elapsed - 16) / 100)) {
      animationProgressRef.current = takeoffProgress;
      saveAnimationState({
        planePosition: { x: finalX, y: finalY },
        trailPoints: [],
        lastTrailPoint: null,
        startAnchor: null,
        animationProgress: takeoffProgress
      });
    }
    
    if (isActive && !crashed) {
      animationIdRef.current = requestAnimationFrame(animate);
    }
  };

  // Handle crash animation
  useEffect(() => {
    if (crashed && motionRef.current) {
      // Cancel normal animation
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
      
      // Realistic crash animation - plane flies forward and slightly up like normal takeoff
      const startX = lastPositionRef.current.x;
      const startY = lastPositionRef.current.y;
      
      // Calculate fast exit trajectory - plane flies far outside the box
      // - Much further forward movement (far outside game area)
      // - Slight upward movement for natural flight path
      // - Fast speed for dramatic effect
      const targetX = startX + 1500; // Move much further forward (far outside box)
      const targetY = startY - 300; // Slight upward movement (natural flight)
      
      // Apply fast transition for dramatic crash animation
      motionRef.current.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      motionRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) rotate(8deg)`;
      
      // Reset transition after animation completes
      setTimeout(() => {
        if (motionRef.current) {
          motionRef.current.style.transition = 'none';
        }
      }, 800);
    }
  }, [crashed]);

  // Main animation effect
  useEffect(() => {
    if (!motionRef.current || !gameAreaRef.current) return;

    // Cancel existing animation
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
    
    if (!isActive || crashed) {
      return;
    }

    startTimeRef.current = null;
    animationIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    };
  }, [isActive, crashed, duration, gameAreaRef, onAnimate]);

  // Restore animation state from local storage on mount
  useEffect(() => {
    try {
      const savedAnimationState = getAnimationState();
      if (savedAnimationState.lastUpdate > 0) {
        // Calculate how much time has passed since the animation was saved
        const timeSinceSave = Date.now() - savedAnimationState.lastUpdate;
        const maxResumeTime = 30000; // Only resume if less than 30 seconds have passed
        
        if (timeSinceSave < maxResumeTime && savedAnimationState.animationProgress > 0) {
          // Resume animation from saved progress
          animationProgressRef.current = savedAnimationState.animationProgress;
          animationStartTimeRef.current = Date.now() - (savedAnimationState.animationProgress * duration);
          
          // Set plane position to saved position
          if (motionRef.current && savedAnimationState.planePosition) {
            motionRef.current.style.transform = `translate3d(${savedAnimationState.planePosition.x}px, ${savedAnimationState.planePosition.y}px, 0)`;
            lastPositionRef.current = savedAnimationState.planePosition;
          }
          
          console.log('Animation resumed from saved state:', savedAnimationState.animationProgress);
        }
      }
    } catch (error) {
      console.error('Failed to restore animation state:', error);
    }
  }, []);

  // Set initial position and visibility
  useEffect(() => {
    if (motionRef.current) {
      if (showCenter) {
        // During loader bar, keep plane visible at starting position
        motionRef.current.style.transform = 'translate3d(10px, -2px, 0)';
        motionRef.current.style.transition = 'opacity 0.3s ease-in';
        motionRef.current.style.opacity = '1';
      } else {
        // When loader completes, reset position for takeoff
        motionRef.current.style.transform = 'translate3d(10px, -2px, 0)';
        motionRef.current.style.transition = 'none';
        motionRef.current.style.opacity = '1';
      }
    }
  }, [showCenter]);

  return (
    <div 
      ref={motionRef} 
      className="plane-sprite-wrapper"
      style={{
        willChange: 'transform',
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
        perspective: '1000px',
        transformStyle: 'preserve-3d',
        opacity: animationEnabled ? 1 : 0,
        visibility: animationEnabled ? 'visible' : 'hidden',
      }}
    >
      {children}
    </div>
  );
};

export default React.memo(TakeoffMotion);
