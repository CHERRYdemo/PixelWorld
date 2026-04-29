// Typewriter UI Component - Mobile Optimized
import { TYPEWRITER_COLORS, drawPixelRect, drawPixelBlock, drawPixelCircle, addPixelNoise, getPixelSize } from '../utils/pixelArt.js';

export interface BirthdayInput {
  year: string;
  month: string;
  day: string;
  currentField: 'year' | 'month' | 'day';
}

export type InputField = 'year' | 'month' | 'day';

export class TypewriterUI {
  private input: BirthdayInput;
  private errorMessage: string | null = null;
  private errorTimer: number | null = null;

  // Layout - Mobile optimized
  private paperX: number;
  private paperY: number;
  private paperWidth: number;
  private paperHeight: number;

  private keyboardY: number;
  private keySize: number;
  private keyGap: number;
  private keyboardWidth: number;

  // Animation
  private typewriterAlpha: number = 1;

  constructor(canvasWidth: number, canvasHeight: number) {
    // Initialize input
    this.input = {
      year: '',
      month: '',
      day: '',
      currentField: 'year',
    };

    // Calculate layout for mobile
    const padding = Math.min(20, canvasWidth * 0.05);
    this.paperWidth = Math.min(canvasWidth - padding * 2, 360);
    this.paperHeight = Math.min(100, canvasHeight * 0.15);
    this.paperX = (canvasWidth - this.paperWidth) / 2;
    this.paperY = Math.min(40, canvasHeight * 0.05);

    // Mobile-friendly keyboard layout
    // 3 columns of buttons
    const availableWidth = canvasWidth - padding * 2;
    this.keySize = Math.min(60, (availableWidth - 20) / 3); // 3 buttons per row
    this.keyGap = Math.min(10, availableWidth * 0.02);
    this.keyboardWidth = this.keySize * 3 + this.keyGap * 2;
    this.keyboardY = this.paperY + this.paperHeight + Math.min(30, canvasHeight * 0.04);
  }

  /**
   * Handle number input with auto-switch to next field
   */
  inputNumber(num: number): void {
    const field = this.input.currentField;
    const current = this.input[field];

    // If field is full (4 for year, 2 for month/day), remove oldest digit
    const maxLength = field === 'year' ? 4 : 2;
    let newValue: string;

    if (current.length >= maxLength) {
      newValue = current.substring(1) + num.toString();
    } else {
      newValue = current + num.toString();
    }

    this.input[field] = newValue;

    // Auto-switch to next field when current field is complete
    if (newValue.length === maxLength) {
      if (field === 'year') {
        // Year complete, switch to month
        this.input.currentField = 'month';
      } else if (field === 'month') {
        // Month complete, switch to day
        this.input.currentField = 'day';
      }
      // Note: Day doesn't auto-switch, wait for user to click complete
    }

    // Clear error when user inputs
    this.clearError();
  }

  /**
   * Handle period button - switch to next field with auto-padding
   * Fixed: Don't skip fields
   */
  inputPeriod(): void {
    const field = this.input.currentField;
    const current = this.input[field];
    const fields: InputField[] = ['year', 'month', 'day'];
    const currentIndex = fields.indexOf(field);
    const maxLength = field === 'year' ? 4 : 2;

    // Auto-pad with zeros if needed, but DON'T switch field yet
    if (current.length === 1 && maxLength === 2) {
      // Pad single digit to two digits
      this.input[field] = current.padStart(maxLength, '0');
    } else if (current.length === 0 && maxLength === 2) {
      // Empty field becomes "00"
      this.input[field] = '00';
    } else if (field === 'year' && current.length > 0 && current.length < 4) {
      // Pad year to 4 digits
      this.input[field] = current.padStart(4, '0');
    }

    // Always move to next field (only one field at a time)
    const nextIndex = (currentIndex + 1) % fields.length;
    this.input.currentField = fields[nextIndex];
    this.clearError();
  }

  /**
   * Handle delete button - clear all fields
   */
  delete(): void {
    this.input.year = '';
    this.input.month = '';
    this.input.day = '';
    this.input.currentField = 'year';
    this.clearError();
  }

  /**
   * Validate date
   */
  validate(): { valid: boolean; date?: Date; message?: string } {
    const year = parseInt(this.input.year);
    const month = parseInt(this.input.month);
    const day = parseInt(this.input.day);

    // Check if all fields are filled
    if (!this.input.year || !this.input.month || !this.input.day) {
      return { valid: false, message: '请输入完整的日期' };
    }

    const currentYear = new Date().getFullYear();

    if (year < 1900) {
      return { valid: false, message: '年份不能早于1900年' };
    }

    if (year > currentYear) {
      return { valid: false, message: '年份不能晚于今年' };
    }

    if (month < 1 || month > 12) {
      return { valid: false, message: '月份无效' };
    }

    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
      return { valid: false, message: `该月没有这一天` };
    }

    return {
      valid: true,
      date: new Date(year, month - 1, day),
    };
  }

  /**
   * Show error message
   */
  private showError(message: string): void {
    this.errorMessage = message;

    // Auto-clear after 3 seconds
    if (this.errorTimer) {
      clearTimeout(this.errorTimer);
    }
    this.errorTimer = window.setTimeout(() => {
      this.errorMessage = null;
    }, 3000);
  }

  /**
   * Clear error message
   */
  private clearError(): void {
    this.errorMessage = null;
    if (this.errorTimer) {
      clearTimeout(this.errorTimer);
      this.errorTimer = null;
    }
  }

  /**
   * Handle click/touch event - Mobile optimized layout
   */
  handleClick(x: number, y: number): { action: string; success: boolean; data?: any } {
    // Calculate keyboard position
    const keyboardCenterX = this.paperX + this.paperWidth / 2;
    const keyboardStartX = keyboardCenterX - this.keyboardWidth / 2;

    // Calculate which row
    const rowHeight = this.keySize + this.keyGap;
    const relativeY = y - this.keyboardY;

    if (relativeY < 0 || relativeY > rowHeight * 5 - this.keyGap) {
      return { action: 'none', success: false };
    }

    const row = Math.floor(relativeY / rowHeight);

    // Calculate which column
    const relativeX = x - keyboardStartX;
    if (relativeX < 0 || relativeX > this.keyboardWidth) {
      return { action: 'none', success: false };
    }

    const col = Math.floor(relativeX / rowHeight);

    // Row 0: 1 2 3
    if (row === 0) {
      if (col >= 0 && col <= 2) {
        const num = col + 1;
        this.inputNumber(num);
        return { action: 'input', success: true, value: num };
      }
    }
    // Row 1: 4 5 6
    else if (row === 1) {
      if (col >= 0 && col <= 2) {
        const num = col + 4;
        this.inputNumber(num);
        return { action: 'input', success: true, value: num };
      }
    }
    // Row 2: 7 8 9
    else if (row === 2) {
      if (col >= 0 && col <= 2) {
        const num = col + 7;
        this.inputNumber(num);
        return { action: 'input', success: true, value: num };
      }
    }
    // Row 3: 0 . ⌫
    else if (row === 3) {
      if (col === 0) {
        // Zero
        this.inputNumber(0);
        return { action: 'input', success: true, value: 0 };
      } else if (col === 1) {
        // Period
        this.inputPeriod();
        return { action: 'period', success: true };
      } else if (col === 2) {
        // Delete
        this.delete();
        return { action: 'delete', success: true };
      }
    }
    // Row 4: ✓ (long bar from '0' to '⌫')
    else if (row === 4) {
      // Complete button now spans from keyboardStartX to keyboardStartX + completeWidth
      const completeWidth = this.keySize * 3 + this.keyGap * 2;

      if (x >= keyboardStartX && x <= keyboardStartX + completeWidth) {
        // Complete - validate
        const result = this.validate();
        if (result.valid && result.date) {
          return { action: 'complete', success: true, date: result.date };
        } else {
          this.showError(result.message || '日期无效');
          return { action: 'error', success: false, message: result.message };
        }
      }
    }

    return { action: 'none', success: false };
  }

  /**
   * Update animation
   */
  update(deltaTime: number): void {
    // Animation logic if needed
  }

  /**
   * Render the UI
   */
  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();

    // Apply fade
    ctx.globalAlpha = this.typewriterAlpha;

    // Ensure pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;

    // Get pixel size for this screen
    const pixelSize = getPixelSize(ctx.canvas.width);

    // Render typewriter body
    this.renderTypewriterBody(ctx, pixelSize);

    // Render paper area
    this.renderPaper(ctx, pixelSize);

    // Render keyboard
    this.renderKeyboard(ctx, pixelSize);

    // Render error message
    if (this.errorMessage) {
      this.renderError(ctx, pixelSize);
    }

    ctx.restore();
  }

  /**
   * Render typewriter body/housing
   */
  private renderTypewriterBody(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    const bodyWidth = this.keyboardWidth + 40;
    const bodyHeight = (this.keySize + this.keyGap) * 5 + 60;
    const bodyX = (this.paperX + this.paperWidth / 2) - bodyWidth / 2;
    const bodyY = this.keyboardY - 30;

    // Main body with 8-bit shading
    drawPixelBlock(
      ctx,
      bodyX,
      bodyY,
      bodyWidth,
      bodyHeight,
      TYPEWRITER_COLORS.body,
      TYPEWRITER_COLORS.bodyHighlight,
      TYPEWRITER_COLORS.bodyShadow,
      pixelSize
    );

    // Metal trim on top
    drawPixelRect(
      ctx,
      bodyX - 4,
      bodyY - 4,
      bodyWidth + 8,
      4,
      TYPEWRITER_COLORS.metal
    );

    // Metal trim on bottom
    drawPixelRect(
      ctx,
      bodyX - 4,
      bodyY + bodyHeight,
      bodyWidth + 8,
      4,
      TYPEWRITER_COLORS.metal
    );

    // Paper carriage slot (dark opening at top)
    drawPixelRect(
      ctx,
      bodyX + 20,
      bodyY + 10,
      bodyWidth - 40,
      25,
      '#1A1A1A'
    );

    // Carriage slot edges
    drawPixelRect(
      ctx,
      bodyX + 20,
      bodyY + 10,
      bodyWidth - 40,
      2,
      TYPEWRITER_COLORS.metal
    );
  }

  /**
   * Render paper area - 8-bit pixel art style with carriage slot effect
   */
  private renderPaper(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    // Paper appears to come out of the typewriter carriage slot
    const paperY = this.paperY - 10;

    // Paper shadow (depth effect)
    drawPixelRect(
      ctx,
      this.paperX + 4,
      paperY + 4,
      this.paperWidth,
      this.paperHeight,
      TYPEWRITER_COLORS.paperShadow
    );

    // Main paper with aged color
    drawPixelRect(
      ctx,
      this.paperX,
      paperY,
      this.paperWidth,
      this.paperHeight,
      TYPEWRITER_COLORS.paper
    );

    // Add noise texture for aged paper effect
    this.addPaperNoise(ctx, this.paperX, paperY, this.paperWidth, this.paperHeight);

    // Paper border (Mario style - black)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.strokeRect(this.paperX, paperY, this.paperWidth, this.paperHeight);

    // Text
    ctx.fillStyle = '#000000'; // Black text on white paper
    const fontSize = Math.min(18, this.paperHeight * 0.25);
    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const centerX = this.paperX + this.paperWidth / 2;
    const labelY = paperY + Math.min(15, this.paperHeight * 0.2);
    const inputY = labelY + fontSize * 1.5;

    // Label
    ctx.fillText('请输入诞生日：', centerX, labelY);

    // Input display - show values with leading zeros and dot separators
    const display = this.formatDisplay();
    const inputFontSize = Math.min(22, this.paperHeight * 0.3);
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;

    const parts = display.split('.');
    const yearX = centerX - this.paperWidth * 0.25;
    const monthX = centerX;
    const dayX = centerX + this.paperWidth * 0.25;

    // Draw year field
    this.drawField(ctx, parts[0], yearX, inputY, 'year');

    // Draw first dot separator
    ctx.fillStyle = '#000000';
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('.', yearX + this.paperWidth * 0.12, inputY);

    // Draw month field
    this.drawField(ctx, parts[1], monthX, inputY, 'month');

    // Draw second dot separator
    ctx.fillStyle = '#000000';
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('.', monthX + this.paperWidth * 0.12, inputY);

    // Draw day field
    this.drawField(ctx, parts[2], dayX, inputY, 'day');
  }

  /**
   * Add pixel noise texture to paper for aged effect
   */
  private addPaperNoise(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    addPixelNoise(
      ctx,
      x,
      y,
      width,
      height,
      'rgba(139, 69, 19, 0.08)', // Subtle brown noise
      0.96, // 4% of pixels get noise
      2
    );
  }

  /**
   * Draw a single field with Mario-style flashing effect
   */
  private drawField(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    field: 'year' | 'month' | 'day'
  ): void {
    const isCurrent = this.input.currentField === field;
    const inputFontSize = Math.min(22, this.paperHeight * 0.3);

    // Mario-style yellow flashing for current field (coin color!)
    if (isCurrent) {
      const flashIntensity = Math.abs(Math.sin(Date.now() / 300)) * 0.3 + 0.7;
      ctx.fillStyle = `rgba(251, 208, 0, ${flashIntensity})`; // Coin gold

      // Draw flashing background (pixelated, no rounded corners)
      const fieldWidth = this.paperWidth * 0.2;
      const fieldHeight = inputFontSize * 1.2;
      ctx.fillRect(Math.floor(x - fieldWidth / 2), Math.floor(y - 2), Math.floor(fieldWidth), Math.floor(fieldHeight));
    }

    // Draw text
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = isCurrent ? '#E52521' : '#000000'; // Mario red when selected, black otherwise
    ctx.fillText(text, x, y);
  }

  /**
   * Format display string - Show with leading zeros
   */
  private formatDisplay(): string {
    // Display with padding but keep internal state as user typed
    const yearDisplay = this.input.year.padEnd(4, '□').replace(/ /g, '□');
    const monthDisplay = this.input.month.padEnd(2, '□').replace(/ /g, '□');
    const dayDisplay = this.input.day.padEnd(2, '□').replace(/ /g, '□');

    return `${yearDisplay}.${monthDisplay}.${dayDisplay}`;
  }

  /**
   * Render keyboard - Mobile optimized layout with 8-bit pixel art keys
   * Layout:
   * 1 2 3
   * 4 5 6
   * 7 8 9
   * 0 . ⌫
   *   ✓
   */
  private renderKeyboard(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    const keyboardCenterX = this.paperX + this.paperWidth / 2;
    const keyboardStartX = keyboardCenterX - this.keyboardWidth / 2;
    const rowHeight = this.keySize + this.keyGap;

    // Row 0: 1 2 3
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 1).toString(), pixelSize);
    }

    // Row 1: 4 5 6
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY + rowHeight;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 4).toString(), pixelSize);
    }

    // Row 2: 7 8 9
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY + rowHeight * 2;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 7).toString(), pixelSize);
    }

    // Row 3: 0 . ⌫
    this.renderKey(ctx, keyboardStartX, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, '0', pixelSize);
    this.renderKey(ctx, keyboardStartX + rowHeight, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, '.', '#00A800', pixelSize); // Luigi green
    this.renderKey(ctx, keyboardStartX + rowHeight * 2, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, '⌫', '#00A800', pixelSize); // Luigi green background (was red)

    // Row 4: ✓ (long bar from '0' left edge to '⌫' right edge)
    const completeWidth = this.keySize * 3 + this.keyGap * 2; // Span all 3 keys
    const completeX = keyboardStartX; // Start at '0' position
    this.renderKey(ctx, completeX, this.keyboardY + rowHeight * 4, completeWidth, this.keySize, '完成', '#00A800', pixelSize); // Luigi green
  }

  /**
   * Render a single key - 8-bit pixel art mechanical key
   */
  private renderKey(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    color: string = TYPEWRITER_COLORS.keyBase,
    pixelSize: number = 4
  ): void {
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const radius = Math.min(width, height) / 2 - 2;

    // Key shadow (depth effect)
    drawPixelCircle(
      ctx,
      centerX + 2,
      centerY + 2,
      radius,
      TYPEWRITER_COLORS.keyShadow,
      pixelSize
    );

    // Key base with custom color
    drawPixelCircle(
      ctx,
      centerX,
      centerY,
      radius,
      color,
      pixelSize
    );

    // Key highlight (top-left for 3D effect)
    drawPixelCircle(
      ctx,
      centerX - radius * 0.3,
      centerY - radius * 0.3,
      radius * 0.4,
      TYPEWRITER_COLORS.keyHighlight,
      Math.max(2, pixelSize / 2)
    );

    // Key label - make delete icon larger
    ctx.fillStyle = TYPEWRITER_COLORS.keyText;
    let fontSize = Math.min(24, height * 0.5);

    // Make delete icon (⌫) 40% larger
    if (label === '⌫') {
      fontSize = fontSize * 1.4;
    }

    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, centerX, centerY);
  }

  /**
   * Render error message - Super Mario style
   */
  private renderError(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    if (!this.errorMessage) return;

    const centerX = this.paperX + this.paperWidth / 2;
    const rowHeight = this.keySize + this.keyGap;
    const errorY = this.keyboardY + rowHeight * 5 + 10;

    // Error background (Mario style - red with black border)
    ctx.fillStyle = '#E52521'; // Mario red
    const errorWidth = Math.min(this.paperWidth, 300);
    const errorHeight = Math.min(30, this.keySize * 0.6);
    ctx.fillRect(Math.floor(centerX - errorWidth / 2), Math.floor(errorY), Math.floor(errorWidth), Math.floor(errorHeight));

    // Error border (black)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.floor(centerX - errorWidth / 2), Math.floor(errorY), Math.floor(errorWidth), Math.floor(errorHeight));

    // Error text
    ctx.fillStyle = '#FFFFFF'; // White text
    const fontSize = Math.min(14, this.keySize * 0.3);
    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.errorMessage, centerX, errorY + errorHeight / 2);
  }

  /**
   * Set fade animation
   */
  setFade(alpha: number): void {
    this.typewriterAlpha = Math.max(0, Math.min(1, alpha));
  }

  /**
   * Get current fade value
   */
  getFade(): number {
    return this.typewriterAlpha;
  }

  /**
   * Get input value
   */
  getInput(): BirthdayInput {
    return { ...this.input };
  }

  /**
   * Get paper position for transition
   */
  getPaperPosition(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.paperX,
      y: this.paperY,
      width: this.paperWidth,
      height: this.paperHeight,
    };
  }
}
