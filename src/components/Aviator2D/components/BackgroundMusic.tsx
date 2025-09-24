import React, { useEffect, useRef } from 'react';
import bgMusic from '../avitor game/bg_music.mp3';

interface BackgroundMusicProps {
  enabled: boolean;
  volume?: number; // Optional volume prop (0.0 to 1.0)
}

const BackgroundMusic: React.FC<BackgroundMusicProps> = ({ enabled, volume = 0.05 }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(bgMusic);
      audioRef.current.loop = true;
      audioRef.current.volume = volume; // Use the volume prop
    }

    if (enabled) {
      // Start playing
      audioRef.current.play().catch((error) => {
        // Autoplay might be blocked by browser, but audio is ready
      });
    } else {
      // Pause music
      audioRef.current.pause();
    }
          }, [enabled, volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // This component doesn't render anything visible
  return null;
};

export default BackgroundMusic;
