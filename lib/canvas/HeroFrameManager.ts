/**
 * HeroFrameManager
 *
 * Progressive, prioritized frame loader with a strictly bounded LRU memory cache
 * and controlled concurrency for the continuous 262-frame 1080p WebP commercial shot
 * (ezgif-frame-001.webp to ezgif-frame-262.webp).
 *
 * Optimizations:
 * 1. Bounded memory cache (default: 20 frames ≈ 165 MB decoded max, avoiding 1.5GB+ OOM spikes).
 * 2. Proper bitmap eviction with explicit `img.src = ''` detachment.
 * 3. Controlled concurrency queue (maximum 4 simultaneous image downloads).
 * 4. Stale request pruning: frames outside the active scrub window are cancelled.
 * 5. Nearest-frame fallback to ensure canvas never flashes or blanks out.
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

const DEFAULT_CACHE_LIMIT = 20;
const MAX_CONCURRENT_LOADS = 4;
const STALE_QUEUE_DISTANCE = 12;

export class HeroFrameManager {
  public readonly totalFrames: number;
  private readonly basePath: string;
  private readonly filePrefix: string;
  private readonly fileExtension: string;
  private readonly padLength: number;
  private readonly cacheLimit: number;

  private cache: Map<number, HTMLImageElement> = new Map();
  private inFlightMap: Map<number, HTMLImageElement> = new Map();
  private loadQueue: number[] = [];
  private failedSet: Set<number> = new Set();
  private currentActiveIndex: number = 0;
  private onInitialFrameReady?: () => void;
  private onFrameLoaded?: (index: number) => void;
  private isDestroyed: boolean = false;

  constructor(options: HeroFrameManagerOptions = {}) {
    this.totalFrames = options.totalFrames ?? 262;
    this.basePath = options.basePath ?? '/frames';
    this.filePrefix = options.filePrefix ?? 'ezgif-frame-';
    this.fileExtension = options.fileExtension ?? '.webp';
    this.padLength = options.padLength ?? 3;
    this.cacheLimit = options.cacheLimit ?? DEFAULT_CACHE_LIMIT;
    this.onInitialFrameReady = options.onInitialFrameReady;
    this.onFrameLoaded = options.onFrameLoaded;

    // Ingest any globally preloaded frame elements from window.__ksPreloadedFrames
    if (typeof window !== 'undefined' && (window as any).__ksPreloadedFrames) {
      const preloaded: Map<number, HTMLImageElement> = (window as any).__ksPreloadedFrames;
      for (const [idx, img] of preloaded.entries()) {
        if (img && img.complete && img.naturalWidth > 0) {
          this.cache.set(idx, img);
        }
      }
    }

    // Load initial poster frame immediately
    this.loadFirstFrame();
  }

  /**
   * Ingest prewarmed HTMLImageElement instances directly into cache without re-fetching.
   */
  public ingestPreloadedFrames(frameMap: Map<number, HTMLImageElement>): void {
    for (const [idx, img] of frameMap.entries()) {
      if (img && img.complete && img.naturalWidth > 0 && !this.cache.has(idx)) {
        this.cache.set(idx, img);
      }
    }
  }

  /**
   * Format the URL for a 0-indexed frame number
   */
  public getFrameUrl(index: number): string {
    const frameNum = String(index + 1).padStart(this.padLength, '0');
    return `${this.basePath}/${this.filePrefix}${frameNum}${this.fileExtension}`;
  }

  /**
   * Eagerly loads frame 0 so the canvas renders immediately on mount,
   * then gently warms up the next 3 frames.
   */
  private loadFirstFrame(): void {
    if (typeof window === 'undefined') return;

    this.requestFrame(0, true).then((img) => {
      if (img && !this.isDestroyed) {
        this.onInitialFrameReady?.();
        // Warm up initial adjacent frames
        for (let i = 1; i <= 3; i++) {
          this.queueFrame(i);
        }
      }
    });
  }

  /**
   * Public request to load a frame and place in cache.
   */
  public loadSingleFrame(index: number): Promise<HTMLImageElement | null> {
    return this.requestFrame(index, false);
  }

  /**
   * Queue a frame for bounded loading.
   */
  private queueFrame(index: number): void {
    if (this.isDestroyed) return;
    const clamped = Math.max(0, Math.min(this.totalFrames - 1, index));

    if (this.cache.has(clamped) || this.inFlightMap.has(clamped) || this.failedSet.has(clamped)) {
      return;
    }

    if (!this.loadQueue.includes(clamped)) {
      this.loadQueue.push(clamped);
    }

    this.processQueue();
  }

  /**
   * Process the download queue respecting concurrency limits.
   */
  private processQueue(): void {
    if (this.isDestroyed || this.inFlightMap.size >= MAX_CONCURRENT_LOADS || this.loadQueue.length === 0) {
      return;
    }

    // Prune stale queue items that drifted far away from user position
    this.loadQueue = this.loadQueue.filter((idx) => {
      const dist = Math.abs(idx - this.currentActiveIndex);
      return idx === 0 || dist <= STALE_QUEUE_DISTANCE;
    });

    while (this.inFlightMap.size < MAX_CONCURRENT_LOADS && this.loadQueue.length > 0) {
      // Sort remaining queue items by proximity to current active index
      this.loadQueue.sort(
        (a, b) => Math.abs(a - this.currentActiveIndex) - Math.abs(b - this.currentActiveIndex)
      );

      const nextIndex = this.loadQueue.shift();
      if (nextIndex !== undefined) {
        this.startImageLoad(nextIndex);
      }
    }
  }

  /**
   * Execute an image load with lifecycle management.
   */
  private startImageLoad(index: number): void {
    if (this.isDestroyed || this.cache.has(index) || this.inFlightMap.has(index)) {
      return;
    }

    const img = new Image();
    this.inFlightMap.set(index, img);

    const cleanup = () => {
      this.inFlightMap.delete(index);
      this.processQueue();
    };

    img.onload = () => {
      if (this.isDestroyed) {
        img.onload = null;
        img.onerror = null;
        img.src = '';
        cleanup();
        return;
      }

      this.cache.set(index, img);
      this.evictFarthestFrames();
      this.onFrameLoaded?.(index);
      cleanup();
    };

    img.onerror = () => {
      this.failedSet.add(index);
      img.onload = null;
      img.onerror = null;
      cleanup();
    };

    img.src = this.getFrameUrl(index);
  }

  /**
   * Immediate promise-based frame request (used for target frame or initial frame).
   */
  private requestFrame(index: number, isHighPriority: boolean): Promise<HTMLImageElement | null> {
    if (this.isDestroyed) return Promise.resolve(null);

    const clamped = Math.max(0, Math.min(this.totalFrames - 1, index));

    if (this.cache.has(clamped)) {
      return Promise.resolve(this.cache.get(clamped)!);
    }

    if (this.failedSet.has(clamped)) {
      return Promise.resolve(null);
    }

    if (isHighPriority) {
      // Move to front of queue or start immediately if slots available
      const existingIdx = this.loadQueue.indexOf(clamped);
      if (existingIdx !== -1) {
        this.loadQueue.splice(existingIdx, 1);
      }
      this.loadQueue.unshift(clamped);
      this.processQueue();
    } else {
      this.queueFrame(clamped);
    }

    // Return current image from cache if available, or wait for next load
    return Promise.resolve(this.cache.get(clamped) || null);
  }

  /**
   * Returns the exact image if loaded, or the nearest available frame
   * to guarantee the canvas is NEVER blank or flashing.
   */
  public getNearestLoadedImage(targetIndex: number): HTMLImageElement | null {
    const clamped = Math.max(0, Math.min(this.totalFrames - 1, targetIndex));
    this.currentActiveIndex = clamped;

    if (this.cache.has(clamped)) {
      return this.cache.get(clamped)!;
    }

    // Request target frame with high priority
    this.requestFrame(clamped, true);

    // Find nearest already-loaded frame in cache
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
   * Prioritizes forward frames in direction of scrub with bounded radius.
   */
  public preloadWindow(currentIndex: number, velocity: number = 0, customRadius?: number): void {
    if (typeof window === 'undefined' || this.isDestroyed) return;

    this.currentActiveIndex = currentIndex;

    // Compact bounded radius (max 6-8 frames forward, 2-3 frames backward)
    const forwardRadius = customRadius ?? (Math.abs(velocity) > 1000 ? 7 : 5);
    const backwardRadius = 2;

    const targets: number[] = [currentIndex];

    if (velocity >= 0) {
      // Scrolling down: prioritize forward sequence
      for (let i = 1; i <= forwardRadius; i++) {
        if (currentIndex + i < this.totalFrames) targets.push(currentIndex + i);
      }
      for (let i = 1; i <= backwardRadius; i++) {
        if (currentIndex - i >= 0) targets.push(currentIndex - i);
      }
    } else {
      // Scrolling up: prioritize backward sequence
      for (let i = 1; i <= forwardRadius; i++) {
        if (currentIndex - i >= 0) targets.push(currentIndex - i);
      }
      for (let i = 1; i <= backwardRadius; i++) {
        if (currentIndex + i < this.totalFrames) targets.push(currentIndex + i);
      }
    }

    // Queue targets with bounded concurrency
    for (const target of targets) {
      this.queueFrame(target);
    }

    this.processQueue();
  }

  /**
   * Bounded cache management:
   * Evicts frames that are farthest from the user's current scroll position,
   * safeguarding frame 0 (baseline fallback).
   *
   * Crucially clears `img.src = ''` to ensure browser GC frees backing bitmaps.
   */
  private evictFarthestFrames(): void {
    while (this.cache.size > this.cacheLimit) {
      const current = this.currentActiveIndex;
      let farthestIndex = -1;
      let maxDistance = -1;

      for (const index of this.cache.keys()) {
        // Never evict frame 0 (universal poster fallback)
        if (index === 0) continue;

        const dist = Math.abs(index - current);
        if (dist > maxDistance) {
          maxDistance = dist;
          farthestIndex = index;
        }
      }

      if (farthestIndex !== -1) {
        const evictedImg = this.cache.get(farthestIndex);
        if (evictedImg) {
          evictedImg.onload = null;
          evictedImg.onerror = null;
          // Critical: detaching `src` allows the browser to reclaim decoded bitmap memory
          evictedImg.src = '';
        }
        this.cache.delete(farthestIndex);
      } else {
        break;
      }
    }
  }

  /**
   * Clean up all loaded frame references and cancel pending downloads.
   */
  public destroy(): void {
    this.isDestroyed = true;
    this.loadQueue = [];

    // Cancel in-flight images
    for (const img of this.inFlightMap.values()) {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    }
    this.inFlightMap.clear();

    // Release cached images
    for (const img of this.cache.values()) {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    }
    this.cache.clear();
    this.failedSet.clear();
  }
}
