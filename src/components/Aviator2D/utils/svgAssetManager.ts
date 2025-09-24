// SVG Asset Manager - Prevents repeated SVG requests and optimizes loading
import { useMemo } from 'react';

// Pre-import all SVG assets to prevent repeated requests
const SVG_ASSETS = {
  // Game assets
  partnersLogo: new URL('../avitor game/partners-logo.svg', import.meta.url).href,
  officialBadge: new URL('../avitor game/official.svg', import.meta.url).href,
  bgSun: new URL('../avitor game/bg-sun.svg', import.meta.url).href,
  blurImage: new URL('../avitor game/blur.svg', import.meta.url).href,
  plane0: new URL('../avitor game/plane-0.svg', import.meta.url).href,
  plane1: new URL('../avitor game/plane-1.svg', import.meta.url).href,
  plane2: new URL('../avitor game/plane-2.svg', import.meta.url).href,
  plane3: new URL('../avitor game/plane-3.svg', import.meta.url).href,
  
  // Alternative assets (from assets folder)
  partnersLogoAlt: new URL('../assets/partners-logo.svg', import.meta.url).href,
  officialBadgeAlt: new URL('../assets/official.svg', import.meta.url).href,
  plane1Alt: new URL('../assets/plane-1.svg', import.meta.url).href,
  bgSunAlt: new URL('../assets/bg-sun.svg', import.meta.url).href,
  
  // Additional assets
  prop: new URL('../avitor game/prop.svg', import.meta.url).href,
  propAlt: new URL('../assets/prop.svg', import.meta.url).href,
};

// Cache for preloaded images
const imageCache = new Map<string, HTMLImageElement>();

// Preload critical SVG images
const preloadCriticalImages = () => {
  const criticalImages = [
    SVG_ASSETS.partnersLogo,
    SVG_ASSETS.officialBadge,
    SVG_ASSETS.bgSun,
    SVG_ASSETS.blurImage,
    SVG_ASSETS.plane0,
    SVG_ASSETS.plane1,
    SVG_ASSETS.plane2,
    SVG_ASSETS.plane3,
  ];

  criticalImages.forEach((src) => {
    if (!imageCache.has(src)) {
      const img = new Image();
      img.src = src;
      imageCache.set(src, img);
    }
  });
};

// Initialize preloading
preloadCriticalImages();

// Hook to get SVG assets with memoization
export const useSVGAssets = () => {
  return useMemo(() => SVG_ASSETS, []);
};

// Function to get specific SVG asset
export const getSVGAsset = (key: keyof typeof SVG_ASSETS): string => {
  return SVG_ASSETS[key];
};

// Function to preload additional images
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (imageCache.has(src)) {
      resolve();
      return;
    }

    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      resolve();
    };
    img.onerror = reject;
    img.src = src;
  });
};

// Export all assets for direct import
export default SVG_ASSETS;
