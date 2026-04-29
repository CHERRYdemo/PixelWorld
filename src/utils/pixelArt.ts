// Pixel Art Rendering Utilities for 8-Bit Typewriter

/**
 * 8-bit color palette for vintage typewriter - Super Mario Style!
 */
export const TYPEWRITER_COLORS = {
  body: '#E52521',           // Mario red (body)
  bodyHighlight: '#FF9999', // Light red highlight
  bodyShadow: '#8B0000',     // Dark red shadow
  keyBase: '#FBD000',        // Coin gold (keys)
  keyHighlight: '#FFF000',   // Bright gold highlight
  keyShadow: '#C68C00',      // Dark gold shadow
  keyText: '#E52521',        // Mario red text
  paper: '#FCF8F0',          // Cloud white paper
  paperShadow: '#E8E0D0',    // Light shadow
  accent: '#00A800',         // Luigi green accent
  metal: '#00A8F8',          // Sky blue metal (Mario overalls)
};

/**
 * Draw pixel-perfect rectangle (no anti-aliasing)
 */
export function drawPixelRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(width), Math.floor(height));
}

/**
 * Draw 8-bit shaded block (3-level shading: top light, middle base, bottom dark)
 */
export function drawPixelBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  baseColor: string,
  highlightColor: string,
  shadowColor: string,
  pixelSize: number = 4
): void {
  // Top edge: highlight
  drawPixelRect(ctx, x, y, width, pixelSize, highlightColor);

  // Middle: base color
  drawPixelRect(ctx, x, y + pixelSize, width, height - pixelSize * 2, baseColor);

  // Bottom edge: shadow
  drawPixelRect(ctx, x, y + height - pixelSize, width, pixelSize, shadowColor);
}

/**
 * Draw pixel circle (for round keys)
 */
export function drawPixelCircle(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  color: string,
  pixelSize: number = 4
): void {
  const x = Math.floor(centerX);
  const y = Math.floor(centerY);
  const r = Math.max(1, Math.floor(radius / pixelSize));

  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) {
        drawPixelRect(
          ctx,
          x + dx * pixelSize,
          y + dy * pixelSize,
          pixelSize,
          pixelSize,
          color
        );
      }
    }
  }
}

/**
 * Draw pixel hexagon (for alternative key shape)
 * Simplified to use circle for 8-bit style
 */
export function drawPixelHexagon(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  color: string,
  pixelSize: number = 4
): void {
  // Use circle for simpler 8-bit style
  drawPixelCircle(ctx, centerX, centerY, radius, color, pixelSize);
}

/**
 * Add pixel noise texture to an area
 */
export function addPixelNoise(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  noiseColor: string,
  density: number = 0.95,
  pixelSize: number = 2
): void {
  for (let py = 0; py < height; py += pixelSize) {
    for (let px = 0; px < width; px += pixelSize) {
      if (Math.random() > density) {
        drawPixelRect(
          ctx,
          x + px,
          y + py,
          pixelSize,
          pixelSize,
          noiseColor
        );
      }
    }
  }
}

/**
 * Get appropriate pixel size based on screen width
 */
export function getPixelSize(canvasWidth: number): number {
  return canvasWidth < 768 ? 2 : 4; // Smaller pixels on mobile
}
