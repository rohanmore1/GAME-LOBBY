// SVG Preloader - Preloads SVG assets in memory to prevent repeated requests
import { getSVGAsset } from './svgAssetManager';

// Define the valid asset keys explicitly for type safety
export type SVGAssetKey =
  | 'partnersLogo'
  | 'officialBadge'
  | 'bgSun'
  | 'blurImage'
  | 'plane0'
  | 'plane1'
  | 'plane2'
  | 'plane3'
  | 'partnersLogoAlt'
  | 'officialBadgeAlt'
  | 'plane1Alt'
  | 'bgSunAlt'
  | 'prop'
  | 'propAlt';

class SVGPreloader {
  private static instance: SVGPreloader;
  private preloadedAssets = new Map<string, string>();
  private loadingPromises = new Map<string, Promise<string>>();

  private constructor() {
    this.preloadCriticalAssets();
  }

  public static getInstance(): SVGPreloader {
    if (!SVGPreloader.instance) {
      SVGPreloader.instance = new SVGPreloader();
    }
    return SVGPreloader.instance;
  }

  private async preloadCriticalAssets(): Promise<void> {
    const criticalAssets: SVGAssetKey[] = [
      'partnersLogo',
      'officialBadge',
      'bgSun',
      'blurImage',
      'plane0',
      'plane1',
      'plane2',
      'plane3',
      'partnersLogoAlt',
      'officialBadgeAlt',
      'plane1Alt',
      'bgSunAlt'
    ];

    const preloadPromises = criticalAssets.map(assetKey => 
      this.preloadAsset(assetKey)
    );

    try {
      await Promise.all(preloadPromises);
      console.log('All critical SVG assets preloaded successfully');
    } catch (error) {
      console.warn('Some SVG assets failed to preload:', error);
    }
  }

  public async preloadAsset(assetKey: SVGAssetKey): Promise<string> {
    const assetUrl = getSVGAsset(assetKey);
    
    // Return cached version if available
    if (this.preloadedAssets.has(assetUrl)) {
      return this.preloadedAssets.get(assetUrl)!;
    }

    // Return existing loading promise if asset is already loading
    if (this.loadingPromises.has(assetUrl)) {
      return this.loadingPromises.get(assetUrl)!;
    }

    // Create new loading promise
    const loadingPromise = this.fetchAndCacheAsset(assetUrl);
    this.loadingPromises.set(assetUrl, loadingPromise);

    try {
      const result = await loadingPromise;
      this.preloadedAssets.set(assetUrl, result);
      this.loadingPromises.delete(assetUrl);
      return result;
    } catch (error) {
      this.loadingPromises.delete(assetUrl);
      throw error;
    }
  }

  private async fetchAndCacheAsset(url: string): Promise<string> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch SVG: ${response.status}`);
      }
      
      const svgContent = await response.text();
      
      // Convert to data URL for better caching (handle UTF-8 safely)
      const utf8ToBase64 = (str: string) => {
        return btoa(unescape(encodeURIComponent(str)));
      };
      const dataUrl = `data:image/svg+xml;base64,${utf8ToBase64(svgContent)}`;
      
      return dataUrl;
    } catch (error) {
      console.warn(`Failed to preload SVG asset: ${url}`, error);
      // Return original URL as fallback
      return url;
    }
  }

  public getPreloadedAsset(assetKey: SVGAssetKey): string | null {
    const assetUrl = getSVGAsset(assetKey);
    return this.preloadedAssets.get(assetUrl) || null;
  }

  public isAssetPreloaded(assetKey: SVGAssetKey): boolean {
    const assetUrl = getSVGAsset(assetKey);
    return this.preloadedAssets.has(assetUrl);
  }

  public getPreloadedAssetsCount(): number {
    return this.preloadedAssets.size;
  }

  public clearCache(): void {
    this.preloadedAssets.clear();
    this.loadingPromises.clear();
  }
}

// Export singleton instance
export const svgPreloader = SVGPreloader.getInstance();

// Hook for React components
export const useSVGPreloader = () => {
  return svgPreloader;
};

export default svgPreloader;
