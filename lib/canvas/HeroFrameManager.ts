/**
 * HeroFrameManager
 * 
 * Progressive, prioritized frame loader with a bounded LRU memory cache
 * for the 100-frame 1080p PNG commercial shot (ezgif-frame-001.png to ezgif-frame-100.png).
 */

export interface HeroFrameManagerOptions {
  totalFrames?: number;
  basePath?: string;
  filePrefix?: string;
  fileExtension?: string;
  padLength?: number;
  cacheLimit?: number;
  onInitialFrameReady?: () => void;
  onFrameLoaded?: (index: number) => void;
}

export class HeroFrameManager {
  public readonly totalFrames: number;
  private readonly basePath: string;
  private readonly filePrefix: string;
  private readonly fileExtension: string;
  private readonly padLength: number;
  private readonly cacheLimit: number;

  private cache: Map<number, HTMLImageElement> = new Map();
  private loadingSet: Set<number> = new Set();
  private failedSet: Set<number> = new Set();
  private currentActiveIndex: number = 0;
  private onInitialFrameReady?: () => void;
  private onFrameLoaded?: (index: number) => void;
  private isDestroyed: boolean = false;

  constructor(options: HeroFrameManagerOptions = {}) {
    this.totalFrames = options.totalFrames ?? 100;
    this.basePath = options.basePath ?? '/frames';
    this.filePrefix = options.filePrefix ?? 'ezgif-frame-';
    this.fileExtension = options.fileExtension ?? '.png';
    this.padLength = options.padLength ?? 3;
    this.cacheLimit = options.cacheLimit ?? 26; // Bounded cache: ~200MB uncompressed footprint
    this.onInitialFrameReady = options.onInitialFrameReady;
    this.onFrameLoaded = options.onFrameLoaded;

    // Load first frame immediately
    this.loadFirstFrame();
  }

  /**
   * Format the URL for a 0-indexed frame number
   */
  public getFrameUrl(index: number): string {
    const frameNum = String(index + 1).padStart(this.padLength, '0');
    return `${this.basePath}/${this.filePrefix}${frameNum}${this.fileExtension}`;
  }

  /**
   * Eagerly loads frame 0 so the hero background renders immediately on mount.
   */
  private loadFirstFrame(): void {
    if (typeof window === 'undefined') return;

    this.loadSingleFrame(0).then((img) => {
      if (img && !this.isDestroyed) {
        this.onInitialFrameReady?.();
      }
    });
  }

  /**
   * Load a single frame and place it in bounded cache upon completion.
   */
  public loadSingleFrame(index: number): Promise<HTMLImageElement | null> {
    if (this.isDestroyed) return Promise.resolve(null);

    const clamped = Math.max(0, Math.min(this.totalFrames - 1, index));

    if (this.cache.has(clamped)) {
      return Promise.resolve(this.cache.get(clamped)!);
    }

    if (this.loadingSet.has(clamped) || this.failedSet.has(clamped)) {
      return Promise.resolve(null);
    }

    this.loadingSet.add(clamped);
    const url = this.getFrameUrl(clamped);

    return new Promise((resolve) => {
      const img = new Image();
      img.src = url;

      const handleSuccess = () => {
        if (this.isDestroyed) {
          resolve(null);
          return;
        }
        this.loadingSet.delete(clamped);
        this.cache.set(clamped, img);
        this.evictFarthestFrames();
        this.onFrameLoaded?.(clamped);
        resolve(img);
      };

      img.onload = () => {
        handleSuccess();
      };

      img.onerror = () => {
        this.loadingSet.delete(clamped);
        this.failedSet.add(clamped);
        resolve(null);
      };

      // If decode is supported, attempt decode to warm up GPU cache
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Non-fatal if decode fails or image is already processed
        });
      }
    });
  }

  /**
   * Returns the exact image if loaded, or the nearest available frame
   * to guarantee the canvas is NEVER blank.
   */
  public getNearestLoadedImage(targetIndex: number): HTMLImageElement | null {
    const clamped = Math.max(0, Math.min(this.totalFrames - 1, targetIndex));
    this.currentActiveIndex = clamped;

    if (this.cache.has(clamped)) {
      return this.cache.get(clamped)!;
    }

    // Find nearest already-loaded frame
    let nearestIndex = -1;
    let minDistance = Infinity;

    for (const cachedIndex of this.cache.keys()) {
      const dist = Math.abs(cachedIndex - clamped);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIndex = cachedIndex;
      }
    }

    if (nearestIndex !== -1) {
      return this.cache.get(nearestIndex)!;
    }

    return null;
  }

  /**
   * Preload a directional window of frames around the current index.
   * Prioritizes frames in the direction of travel (down vs up).
   */
  public preloadWindow(currentIndex: number, velocity: number = 0, radius: number = 7): void {
    if (typeof window === 'undefined' || this.isDestroyed) return;

    this.currentActiveIndex = currentIndex;
    const targets: number[] = [];

    // Current target frame has highest priority
    targets.push(currentIndex);

    if (velocity >= 0) {
      // Scrolling down: prioritize forward frames first
      for (let i = 1; i <= radius; i++) {
        if (currentIndex + i < this.totalFrames) targets.push(currentIndex + i);
        if (currentIndex - i >= 0) targets.push(currentIndex - i);
      }
    } else {
      // Scrolling up: prioritize backward frames first
      for (let i = 1; i <= radius; i++) {
        if (currentIndex - i >= 0) targets.push(currentIndex - i);
        if (currentIndex + i < this.totalFrames) targets.push(currentIndex + i);
      }
    }

    targets.forEach((idx) => {
      if (!this.cache.has(idx) && !this.loadingSet.has(idx) && !this.failedSet.has(idx)) {
        this.loadSingleFrame(idx);
      }
    });
  }

  /**
   * Bounded cache management:
   * Evicts frames that are farthest from the user's current scroll position.
   */
  private evictFarthestFrames(): void {
    if (this.cache.size <= this.cacheLimit) return;

    const current = this.currentActiveIndex;

    // Find the cached frame with the largest distance from current active frame
    let farthestIndex = -1;
    let maxDistance = -1;

    for (const index of this.cache.keys()) {
      // Never evict frame 0 (safe baseline fallback)
      if (index === 0) continue;

      const dist = Math.abs(index - current);
      if (dist > maxDistance) {
        maxDistance = dist;
        farthestIndex = index;
      }
    }

    if (farthestIndex !== -1) {
      this.cache.delete(farthestIndex);
    }
  }

  /**
   * Clean up all loaded frame references.
   */
  public destroy(): void {
    this.isDestroyed = true;
    this.cache.clear();
    this.loadingSet.clear();
    this.failedSet.clear();
  }
}
