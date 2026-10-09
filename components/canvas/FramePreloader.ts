import { CANVAS_CONFIG } from '@/lib/constants';
import { formatFrameNumber } from '@/lib/utils';

export interface PreloaderOptions {
  totalFrames: number;
  basePath: string;
  posterUrl: string;
  cacheLimit?: number;
}

/**
 * Manages prioritized progressive preloading and caching of frame images.
 * If external frame images are not found, it gracefully falls back to the poster image
 * or a procedurally generated cinematic dark canvas representation.
 */
export class FramePreloader {
  private totalFrames: number;
  private basePath: string;
  private posterUrl: string;
  private cacheLimit: number;

  private cache: Map<number, HTMLImageElement> = new Map();
  private loadingSet: Set<number> = new Set();
  private posterImage: HTMLImageElement | null = null;
  private failedIndices: Set<number> = new Set();

  constructor(options: PreloaderOptions) {
    this.totalFrames = options.totalFrames;
    this.basePath = options.basePath;
    this.posterUrl = options.posterUrl;
    this.cacheLimit = options.cacheLimit || CANVAS_CONFIG.cacheLimit;

    this.preloadPoster();
  }

  /**
   * Preload the poster / hero fallback image immediately
   */
  private preloadPoster(): void {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.src = this.posterUrl;
    img.onload = () => {
      this.posterImage = img;
    };
  }

  /**
   * Get the URL for a specific frame index (0-indexed to 1-padded)
   */
  public getFrameUrl(index: number): string {
    const frameNum = formatFrameNumber(index + 1, CANVAS_CONFIG.padLength);
    return `${this.basePath}/${CANVAS_CONFIG.filePrefix}${frameNum}${CANVAS_CONFIG.fileExtension}`;
  }

  /**
   * Fetch an image from cache or request it.
   */
  public getImage(index: number): HTMLImageElement | null {
    const clampedIndex = Math.max(0, Math.min(index, this.totalFrames - 1));

    if (this.cache.has(clampedIndex)) {
      return this.cache.get(clampedIndex)!;
    }

    if (!this.loadingSet.has(clampedIndex) && !this.failedIndices.has(clampedIndex)) {
      this.loadSingleFrame(clampedIndex);
    }

    return this.posterImage;
  }

  /**
   * Loads a single frame image and adds to cache
   */
  private loadSingleFrame(index: number): Promise<HTMLImageElement | null> {
    if (this.cache.has(index)) {
      return Promise.resolve(this.cache.get(index)!);
    }

    this.loadingSet.add(index);
    const url = this.getFrameUrl(index);

    return new Promise((resolve) => {
      const img = new Image();
      img.src = url;

      img.onload = () => {
        this.loadingSet.delete(index);
        this.manageCacheSize();
        this.cache.set(index, img);
        resolve(img);
      };

      img.onerror = () => {
        this.loadingSet.delete(index);
        this.failedIndices.add(index);
        // Fallback to poster image if frame is missing
        resolve(this.posterImage);
      };
    });
  }

  /**
   * Preload a window of frames around the current active frame index.
   * Priority is given to immediately adjacent frames in the expected direction.
   */
  public preloadWindow(currentIndex: number, radius = 6): void {
    if (typeof window === 'undefined') return;

    const start = Math.max(0, currentIndex - radius);
    const end = Math.min(this.totalFrames - 1, currentIndex + radius);

    // Prioritize direct neighbors first
    const priorities: number[] = [currentIndex];
    for (let i = 1; i <= radius; i++) {
      if (currentIndex + i <= end) priorities.push(currentIndex + i);
      if (currentIndex - i >= start) priorities.push(currentIndex - i);
    }

    priorities.forEach((idx) => {
      if (!this.cache.has(idx) && !this.loadingSet.has(idx) && !this.failedIndices.has(idx)) {
        this.loadSingleFrame(idx);
      }
    });
  }

  /**
   * Maintain cache within memory limits using LRU strategy
   */
  private manageCacheSize(): void {
    while (this.cache.size >= this.cacheLimit) {
      // Remove oldest inserted keys
      const iterator = this.cache.keys();
      const firstKey = iterator.next().value;
      if (firstKey !== undefined) {
        const evictedImg = this.cache.get(firstKey);
        if (evictedImg) {
          evictedImg.onload = null;
          evictedImg.onerror = null;
          evictedImg.src = '';
        }
        this.cache.delete(firstKey);
      } else {
        break;
      }
    }
  }

  /**
   * Clean up all loaded frame resources
   */
  public destroy(): void {
    for (const img of this.cache.values()) {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    }
    this.cache.clear();
    this.loadingSet.clear();
    this.failedIndices.clear();
    if (this.posterImage) {
      this.posterImage.onload = null;
      this.posterImage.onerror = null;
      this.posterImage.src = '';
      this.posterImage = null;
    }
  }
}
