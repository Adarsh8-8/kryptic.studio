export interface RenderOptions {
  width: number;
  height: number;
  fit?: 'cover' | 'contain';
  progress?: number;
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private lastRenderedIndex: number = -1;
  private dpr: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.updateDPR();
  }

  public updateDPR(): void {
    if (typeof window === 'undefined') return;
    // Cap devicePixelRatio at 2.0 to balance crispness with GPU/battery efficiency
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }

  public resize(width: number, height: number): void {
    if (!this.canvas || !this.ctx) return;
    this.updateDPR();

    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(this.dpr, this.dpr);
    this.lastRenderedIndex = -1; // Invalidate to force re-render on size change
  }

  public render(
    image: HTMLImageElement | null,
    frameIndex: number,
    totalFrames: number,
    options: RenderOptions
  ): void {
    if (!this.ctx) return;

    const { width, height, fit = 'contain', progress = 0 } = options;
    const ctx = this.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (image && image.complete && image.naturalWidth > 0) {
      // Draw actual image with aspect ratio preservation
      const imgWidth = image.naturalWidth;
      const imgHeight = image.naturalHeight;
      const imgRatio = imgWidth / imgHeight;
      const canvasRatio = width / height;

      let drawWidth = width;
      let drawHeight = height;
      let offsetX = 0;
      let offsetY = 0;

      if (fit === 'cover') {
        if (canvasRatio > imgRatio) {
          drawHeight = width / imgRatio;
          offsetY = (height - drawHeight) / 2;
        } else {
          drawWidth = height * imgRatio;
          offsetX = (width - drawWidth) / 2;
        }
      } else {
        // 'contain'
        if (canvasRatio > imgRatio) {
          drawWidth = height * imgRatio;
          offsetX = (width - drawWidth) / 2;
        } else {
          drawHeight = width / imgRatio;
          offsetY = (height - drawHeight) / 2;
        }
      }

      ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
    } else {
      // Fallback: Elegant Procedural Cinematic Monolith
      // If external image sequence is not yet placed in public/frames/,
      // this renders a stunning cinematic sculpture driven directly by scroll progress
      this.renderCinematicPlaceholder(ctx, width, height, progress, frameIndex);
    }

    this.lastRenderedIndex = frameIndex;
  }

  private renderCinematicPlaceholder(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    progress: number,
    frameIndex: number
  ): void {
    const cx = width / 2;
    const cy = height / 2;
    const size = Math.min(width, height) * 0.38;

    // Atmospheric dark gradient backdrop
    const bgGradient = ctx.createRadialGradient(cx, cy, size * 0.1, cx, cy, size * 1.6);
    bgGradient.addColorStop(0, 'rgba(168, 85, 247, 0.12)');
    bgGradient.addColorStop(0.5, 'rgba(120, 40, 200, 0.04)');
    bgGradient.addColorStop(1, 'rgba(7, 7, 9, 0)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(cx, cy);

    // Continuous scroll rotation angle
    const angle = progress * Math.PI * 2;
    ctx.rotate(angle * 0.35);

    // Concentric cinematic precision rings
    const rings = 5;
    for (let i = 0; i < rings; i++) {
      const ringRatio = (i + 1) / rings;
      const r = size * ringRatio;
      const alpha = 0.15 + (1 - ringRatio) * 0.45;

      ctx.save();
      ctx.rotate((angle * (i % 2 === 0 ? 0.4 : -0.4)) + (i * Math.PI) / 6);

      // Gradient stroke
      const strokeGrad = ctx.createLinearGradient(-r, -r, r, r);
      strokeGrad.addColorStop(0, `rgba(192, 132, 252, ${alpha * 0.8})`);
      strokeGrad.addColorStop(0.5, `rgba(168, 85, 247, ${alpha * 0.3})`);
      strokeGrad.addColorStop(1, `rgba(245, 245, 247, ${alpha * 0.1})`);

      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = 1.5;

      // Draw multifaceted polygon / aperture ring
      const points = 6 + i * 2;
      ctx.beginPath();
      for (let p = 0; p < points; p++) {
        const theta = (p / points) * Math.PI * 2;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.restore();
    }

    // Central Monolith Core
    const coreGrad = ctx.createLinearGradient(-size * 0.4, -size * 0.4, size * 0.4, size * 0.4);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    coreGrad.addColorStop(0.3, 'rgba(192, 132, 252, 0.6)');
    coreGrad.addColorStop(0.7, 'rgba(147, 51, 234, 0.25)');
    coreGrad.addColorStop(1, 'rgba(10, 10, 15, 0.8)');

    ctx.save();
    ctx.rotate(angle * 0.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.fillStyle = coreGrad;

    const diamondSize = size * 0.32;
    ctx.beginPath();
    ctx.moveTo(0, -diamondSize * 1.3);
    ctx.lineTo(diamondSize, 0);
    ctx.lineTo(0, diamondSize * 1.3);
    ctx.lineTo(-diamondSize, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }
}
