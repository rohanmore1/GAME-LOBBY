import React, { useState, useEffect, useMemo } from 'react';
import { svgPreloader } from '../utils/svgPreloader';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  onLoad?: () => void;
  onError?: () => void;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
  'aria-hidden'?: boolean;
}

// Cache for loaded images to prevent repeated requests
const imageCache = new Map<string, HTMLImageElement>();
const loadingPromises = new Map<string, Promise<void>>();

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className,
  style,
  onClick,
  onLoad,
  onError,
  loading = 'lazy',
  draggable = false,
  'aria-hidden': ariaHidden,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>('');

  // Memoize the image source to prevent unnecessary re-renders
  const memoizedSrc = useMemo(() => src, [src]);

  useEffect(() => {
    if (!memoizedSrc) return;

    // Check if image is already cached
    if (imageCache.has(memoizedSrc)) {
      setImageSrc(memoizedSrc);
      setIsLoaded(true);
      return;
    }

    // Check if image is already loading
    if (loadingPromises.has(memoizedSrc)) {
      loadingPromises.get(memoizedSrc)?.then(() => {
        setImageSrc(memoizedSrc);
        setIsLoaded(true);
      });
      return;
    }

    // Try to get preloaded SVG asset first
    if (memoizedSrc.includes('.svg')) {
      try {
        // Check if this is a known asset that can be preloaded
        const assetKeys = Object.keys(svgPreloader.getPreloadedAsset as any);
        for (const key of assetKeys) {
          const preloadedAsset = svgPreloader.getPreloadedAsset(key as any);
          if (preloadedAsset && preloadedAsset.includes(memoizedSrc)) {
            setImageSrc(preloadedAsset);
            setIsLoaded(true);
            return;
          }
        }
      } catch (error) {
        // Continue with normal loading if preloader fails
      }
    }

    // Load the image
    const loadImage = async () => {
      try {
        const img = new Image();
        
        const loadPromise = new Promise<void>((resolve, reject) => {
          img.onload = () => {
            imageCache.set(memoizedSrc, img);
            setImageSrc(memoizedSrc);
            setIsLoaded(true);
            setHasError(false);
            onLoad?.();
            resolve();
          };
          
          img.onerror = () => {
            setHasError(true);
            setImageSrc(memoizedSrc); // Still set src for fallback
            onError?.();
            reject(new Error(`Failed to load image: ${memoizedSrc}`));
          };
        });

        loadingPromises.set(memoizedSrc, loadPromise);
        img.src = memoizedSrc;
        
        await loadPromise;
      } catch (error) {
        console.warn('Image loading failed:', error);
      } finally {
        loadingPromises.delete(memoizedSrc);
      }
    };

    loadImage();
  }, [memoizedSrc, onLoad, onError]);

  // Preload image when component mounts
  useEffect(() => {
    if (memoizedSrc && !imageCache.has(memoizedSrc)) {
      const img = new Image();
      img.src = memoizedSrc;
    }
  }, [memoizedSrc]);

  return (
    <img
      src={imageSrc || memoizedSrc}
      alt={alt}
      className={className}
      style={style}
      onClick={onClick}
      loading={loading}
      draggable={draggable}
      aria-hidden={ariaHidden}
      onLoad={() => !isLoaded && setIsLoaded(true)}
      onError={() => !hasError && setHasError(true)}
    />
  );
};

export default React.memo(OptimizedImage);
