export interface RenderOptions {
  width: number;
  height: number;
  fit?: 'cover' | 'contain';
  progress?: number;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface Face3D {
  indices: number[];
  baseColor: [number, number, number];
  roughness: number;
}

/**
 * FRAME ASSET SPECIFICATION:
 * 
 * Desktop frames location: public/frames/desktop/
 * Mobile frames location:  public/frames/mobile/
 *
 * Naming pattern:
 *   frame-0001.webp
 *   frame-0002.webp
 *   ...
 *   frame-0120.webp
 *
 * BEHAVIOR:
 * When real frame images exist, they are drawn with proper aspect-ratio containment.
 * When absent, this renderer renders an art-directed studio obsidian monolith
 * as a temporary placeholder until real production sequence assets are deployed.
 */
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
    this.lastRenderedIndex = -1;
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

    ctx.clearRect(0, 0, width, height);

    // If an actual frame image is loaded from /public/frames/
    if (image && image.complete && image.naturalWidth > 0) {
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
      // Art-directed Cinematic Monolith Fallback
      // Renders a high-end luxury obsidian sculpture under precision studio lighting
      this.renderLuxuryStudioMonolith(ctx, width, height, progress);
    }

    this.lastRenderedIndex = frameIndex;
  }

  /**
   * Renders an art-directed 3D obsidian sculpture using analytical 3D projection,
   * depth sorting, diffuse studio lighting, and specular edge reflections.
   */
  private renderLuxuryStudioMonolith(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    progress: number
  ): void {
    const cx = width / 2;
    const cy = height * 0.48;
    const scale = Math.min(width, height) * 0.42;

    // Atmospheric Studio Backdrop — Subtle vertical gradient with theatrical spotlight
    const studioGrad = ctx.createRadialGradient(cx, cy * 0.9, scale * 0.2, cx, cy, scale * 1.8);
    studioGrad.addColorStop(0, 'rgba(157, 78, 221, 0.08)');
    studioGrad.addColorStop(0.4, 'rgba(25, 20, 36, 0.04)');
    studioGrad.addColorStop(1, 'rgba(6, 6, 8, 0)');
    ctx.fillStyle = studioGrad;
    ctx.fillRect(0, 0, width, height);

    // Floor Contact Shadow
    ctx.save();
    const shadowY = cy + scale * 0.72;
    const shadowGrad = ctx.createRadialGradient(cx, shadowY, 5, cx, shadowY, scale * 0.85);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, shadowY, scale * 0.75, scale * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3D Geometry: Sculptural Monolith with Beveled Chamfers
    // Rotation angles tied smoothly to scroll progress
    const rotY = progress * Math.PI * 2.2 + 0.45;
    const rotX = Math.sin(progress * Math.PI) * 0.25 - 0.12;

    // Monolith Vertices in Local Coordinates
    const w = 0.52;
    const h = 1.15;
    const d = 0.28;
    const b = 0.12; // Bevel offset

    const rawVertices: Point3D[] = [
      // Front face inner
      { x: -w + b, y: -h, z: d },
      { x: w - b, y: -h, z: d },
      { x: w - b, y: h, z: d },
      { x: -w + b, y: h, z: d },

      // Back face inner
      { x: -w + b, y: -h, z: -d },
      { x: w - b, y: -h, z: -d },
      { x: w - b, y: h, z: -d },
      { x: -w + b, y: h, z: -d },

      // Left bevel vertices
      { x: -w, y: -h + b, z: 0 },
      { x: -w, y: h - b, z: 0 },

      // Right bevel vertices
      { x: w, y: -h + b, z: 0 },
      { x: w, y: h - b, z: 0 },

      // Top apex jewel
      { x: 0, y: -h - 0.18, z: 0 },
    ];

    // Rotate and Project Vertices
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const cameraZ = 3.5;
    const fov = 1.9;

    const projected = rawVertices.map((v) => {
      // Rotate around Y
      let x1 = v.x * cosY + v.z * sinY;
      let y1 = v.y;
      let z1 = -v.x * sinY + v.z * cosY;

      // Rotate around X
      let y2 = y1 * cosX - z1 * sinX;
      let z2 = y1 * sinX + z1 * cosX;

      const pz = z2 + cameraZ;
      const px = cx + (x1 / pz) * scale * fov;
      const py = cy + (y2 / pz) * scale * fov;

      return { x: px, y: py, z: pz, rawX: x1, rawY: y2, rawZ: z2 };
    });

    // Monolith Faces Definitions
    const faces: Face3D[] = [
      { indices: [0, 1, 2, 3], baseColor: [22, 22, 28], roughness: 0.2 },
      { indices: [5, 4, 7, 6], baseColor: [14, 14, 18], roughness: 0.3 },
      { indices: [4, 0, 3, 7], baseColor: [18, 17, 24], roughness: 0.25 },
      { indices: [1, 5, 6, 2], baseColor: [32, 30, 42], roughness: 0.15 },
      { indices: [0, 4, 8], baseColor: [28, 25, 38], roughness: 0.2 },
      { indices: [1, 10, 5], baseColor: [42, 38, 56], roughness: 0.1 },
      { indices: [3, 9, 7], baseColor: [16, 15, 20], roughness: 0.3 },
      { indices: [2, 6, 11], baseColor: [24, 22, 32], roughness: 0.2 },
      { indices: [0, 1, 12], baseColor: [55, 48, 72], roughness: 0.08 },
      { indices: [4, 5, 12], baseColor: [20, 18, 28], roughness: 0.2 },
    ];

    // Light Vectors in Camera Space
    // Key light: crisp high studio directional light from top right
    const lx = 0.58;
    const ly = -0.72;
    const lz = 0.38;

    // Rim/Fill light: subtle cool magenta back-edge light
    const rx = -0.7;
    const ry = 0.3;
    const rz = -0.65;

    // Compute Face Depths & Normals, then Sort (Back-to-Front)
    const renderableFaces = faces
      .map((face) => {
        const pts = face.indices.map((i) => projected[i]);
        const avgZ = pts.reduce((sum, p) => sum + p.z, 0) / pts.length;

        // Normal calculation
        const p0 = projected[face.indices[0]];
        const p1 = projected[face.indices[1]];
        const p2 = projected[face.indices[2]];

        const v1x = p1.rawX - p0.rawX;
        const v1y = p1.rawY - p0.rawY;
        const v1z = p1.rawZ - p0.rawZ;

        const v2x = p2.rawX - p0.rawX;
        const v2y = p2.rawY - p0.rawY;
        const v2z = p2.rawZ - p0.rawZ;

        let nx = v1y * v2z - v1z * v2y;
        let ny = v1z * v2x - v1x * v2z;
        let nz = v1x * v2y - v1y * v2x;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;

        // Diffuse lighting intensity
        const diffKey = Math.max(0, nx * lx + ny * ly + nz * lz);
        const diffRim = Math.max(0, nx * rx + ny * ry + nz * rz);

        // Specular highlight on obsidian surface
        const spec = Math.pow(diffKey, 16) * (1 - face.roughness) * 1.5;

        return {
          face,
          pts,
          avgZ,
          diffKey,
          diffRim,
          spec,
          isFrontFacing: nz > -0.15,
        };
      })
      .filter((f) => f.isFrontFacing)
      .sort((a, b) => b.avgZ - a.avgZ);

    // Draw Shaded 3D Facets
    renderableFaces.forEach(({ face, pts, diffKey, diffRim, spec }) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();

      // Material color blend
      const [br, bg, bb] = face.baseColor;
      const r = Math.min(255, Math.floor(br + diffKey * 95 + diffRim * 45 + spec * 180));
      const g = Math.min(255, Math.floor(bg + diffKey * 85 + diffRim * 20 + spec * 180));
      const b = Math.min(255, Math.floor(bb + diffKey * 115 + diffRim * 75 + spec * 220));

      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fill();

      // Architectural Hairline Bevel Edges
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.08 + spec * 0.35})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    });
  }
}
