// Typewriter UI Component - Sky Background Design
import { drawPixelRect } from '../utils/pixelArt.js';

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
    this.keyboardWidth = this.paperWidth; // Match paper width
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
   * Render the UI with sky background
   */
  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();

    // Apply fade
    ctx.globalAlpha = this.typewriterAlpha;

    // Ensure pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;

    // Get pixel size for this screen (simplified - just use a reasonable default)
    const pixelSize = 4;

    // Render sky background first
    this.renderSkyBackground(ctx);

    // Render title area
    this.renderTitleArea(ctx);

    // Render paper area
    this.renderPaper(ctx, pixelSize);

    // Render keyboard
    this.renderKeyboard(ctx, pixelSize);

    // Render instruction text
    this.renderInstruction(ctx);

    // Render error message
    if (this.errorMessage) {
      this.renderError(ctx);
    }

    ctx.restore();
  }

  /**
   * Render sky background with gradient
   */
  private renderSkyBackground(ctx: CanvasRenderingContext2D): void {
    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;

    // Create gradient from light blue to slightly deeper blue
    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    gradient.addColorStop(0, '#87CEEB'); // Sky blue
    gradient.addColorStop(1, '#B0E0E6'); // Powder blue

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Add simple clouds
    this.renderCloud(ctx, canvasWidth * 0.1, canvasHeight * 0.08, 1.0);
    this.renderCloud(ctx, canvasWidth * 0.8, canvasHeight * 0.06, 0.8);

    // Add sun
    this.renderSun(ctx, canvasWidth * 0.85, canvasHeight * 0.12);
  }

  /**
   * Render a simple cloud
   */
  private renderCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number = 1.0): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';

    const baseSize = 20 * scale;

    // Draw cloud as overlapping circles
    ctx.beginPath();
    ctx.arc(x, y, baseSize, 0, Math.PI * 2);
    ctx.arc(x + baseSize * 0.8, y - baseSize * 0.2, baseSize * 0.7, 0, Math.PI * 2);
    ctx.arc(x + baseSize * 1.5, y, baseSize * 0.8, 0, Math.PI * 2);
    ctx.arc(x + baseSize * 0.5, y + baseSize * 0.3, baseSize * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Render sun
   */
  private renderSun(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    // Sun body
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();

    // Sun glow
    ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y, 35, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Render title area
   */
  private renderTitleArea(ctx: CanvasRenderingContext2D): void {
    const centerX = ctx.canvas.width / 2;
    const titleY = ctx.canvas.height * 0.08;

    // Main title: "地球 ONLINE"
    ctx.fillStyle = '#2c3e50';
    const mainFontSize = Math.min(28, ctx.canvas.width * 0.06);
    ctx.font = `bold ${mainFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('地球 ONLINE', centerX, titleY);

    // Subtitle: "生日挑战关卡"
    const subFontSize = Math.min(20, ctx.canvas.width * 0.045);
    ctx.font = `bold ${subFontSize}px "VT323", monospace`;
    ctx.fillText('生日挑战关卡', centerX, titleY + mainFontSize * 1.3);
  }

  /**
   * Render instruction text at bottom
   */
  private renderInstruction(ctx: CanvasRenderingContext2D): void {
    const centerX = ctx.canvas.width / 2;
    const rowHeight = this.keySize + this.keyGap;
    const instructionY = this.keyboardY + rowHeight * 5 + 15;

    ctx.fillStyle = '#7f8c8d';
    const fontSize = Math.min(14, ctx.canvas.width * 0.035);
    ctx.font = `${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('输入完成后按 确认 开始游戏', centerX, instructionY);
  }

  /**
   * Render typewriter body/housing (removed - not needed for new design)
   */
  private renderTypewriterBody(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    // Not needed for the new sky background design
  }

  /**
   * Render paper area - Updated to match design with beige background
   */
  private renderPaper(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    const paperY = this.paperY;

    // Paper shadow (depth effect)
    drawPixelRect(
      ctx,
      this.paperX + 4,
      paperY + 4,
      this.paperWidth,
      this.paperHeight,
      'rgba(0, 0, 0, 0.2)'
    );

    // Main paper with beige background (matching the design)
    drawPixelRect(
      ctx,
      this.paperX,
      paperY,
      this.paperWidth,
      this.paperHeight,
      '#F5E6D3' // Beige color from design
    );

    // Paper border (brown as in design)
    ctx.strokeStyle = '#D2B48C'; // Brown border
    ctx.lineWidth = 3;
    ctx.strokeRect(this.paperX, paperY, this.paperWidth, this.paperHeight);

    // Text
    ctx.fillStyle = '#333333'; // Dark gray text
    const fontSize = Math.min(16, this.paperHeight * 0.25);
    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const labelX = this.paperX + 15;
    const labelY = paperY + Math.min(12, this.paperHeight * 0.15);

    // Label
    ctx.fillText('请输入您的诞生日期:', labelX, labelY);

    // Input display - show values with leading zeros and dot separators
    const display = this.formatDisplay();
    const inputFontSize = Math.min(24, this.paperHeight * 0.35);
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;

    const inputY = labelY + fontSize * 1.8;
    const inputX = labelX;

    // Draw the full input string with fields
    const parts = display.split('.');

    // Calculate positions for each field
    const fieldWidth = this.paperWidth * 0.22;
    const yearX = inputX;
    const monthX = inputX + fieldWidth + 15;
    const dayX = inputX + fieldWidth * 2 + 30;

    // Draw year field
    this.drawField(ctx, parts[0], yearX, inputY, fieldWidth, 'year');

    // Draw first dot separator
    ctx.fillStyle = '#AAAAAA';
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('.', yearX + fieldWidth + 8, inputY);

    // Draw month field
    this.drawField(ctx, parts[1], monthX, inputY, fieldWidth, 'month');

    // Draw second dot separator
    ctx.fillStyle = '#AAAAAA';
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('.', monthX + fieldWidth + 8, inputY);

    // Draw day field
    this.drawField(ctx, parts[2], dayX, inputY, fieldWidth, 'day');
  }


  /**
   * Draw a single field with selection highlight
   */
  private drawField(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    width: number,
    field: 'year' | 'month' | 'day'
  ): void {
    const isCurrent = this.input.currentField === field;
    const inputFontSize = Math.min(24, this.paperHeight * 0.35);

    // Draw selection background for current field
    if (isCurrent) {
      ctx.fillStyle = 'rgba(100, 149, 237, 0.2)'; // Light blue highlight
      const fieldHeight = inputFontSize * 1.3;
      ctx.fillRect(Math.floor(x), Math.floor(y - 4), Math.floor(width), Math.floor(fieldHeight));
    }

    // Draw text
    ctx.font = `bold ${inputFontSize}px "VT323", monospace`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#333333'; // Dark gray text
    ctx.fillText(text, x, y);
  }

  /**
   * Format display string - Show with placeholder boxes
   */
  private formatDisplay(): string {
    // Display with placeholder boxes for empty positions
    const yearDisplay = this.input.year.padEnd(4, '□').replace(/ /g, '□');
    const monthDisplay = this.input.month.padEnd(2, '□').replace(/ /g, '□');
    const dayDisplay = this.input.day.padEnd(2, '□').replace(/ /g, '□');

    return `${yearDisplay}.${monthDisplay}.${dayDisplay}`;
  }

  /**
   * Render keyboard - Updated to match design with blue gradient buttons
   * Layout:
   * 1 2 3
   * 4 5 6
   * 7 8 9
   * . 0 DEL
   *     确认
   */
  private renderKeyboard(ctx: CanvasRenderingContext2D, pixelSize: number): void {
    const keyboardCenterX = this.paperX + this.paperWidth / 2;
    const keyboardStartX = keyboardCenterX - this.keyboardWidth / 2;
    const rowHeight = this.keySize + this.keyGap;

    // Row 0: 1 2 3
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 1).toString(), '#5b8fd8');
    }

    // Row 1: 4 5 6
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY + rowHeight;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 4).toString(), '#5b8fd8');
    }

    // Row 2: 7 8 9
    for (let i = 0; i < 3; i++) {
      const x = keyboardStartX + i * rowHeight;
      const y = this.keyboardY + rowHeight * 2;
      this.renderKey(ctx, x, y, this.keySize, this.keySize, (i + 7).toString(), '#5b8fd8');
    }

    // Row 3: . 0 DEL
    this.renderKey(ctx, keyboardStartX, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, '.', '#5b8fd8');
    this.renderKey(ctx, keyboardStartX + rowHeight, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, '0', '#5b8fd8');
    this.renderKey(ctx, keyboardStartX + rowHeight * 2, this.keyboardY + rowHeight * 3, this.keySize, this.keySize, 'DEL', '#e74c3c'); // Red

    // Row 4: 确认 (long bar)
    const confirmWidth = this.keySize * 3 + this.keyGap * 2;
    const confirmX = keyboardStartX;

    // Draw confirm button with green gradient
    const btnX = confirmX;
    const btnY = this.keyboardY + rowHeight * 4;
    const btnWidth = confirmWidth;
    const btnHeight = this.keySize;

    // Button shadow
    drawPixelRect(ctx, btnX + 2, btnY + 2, btnWidth, btnHeight, 'rgba(0, 0, 0, 0.2)');

    // Button body with gradient
    const gradient = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnHeight);
    gradient.addColorStop(0, '#2ecc71'); // Lighter green
    gradient.addColorStop(1, '#27ae60'); // Darker green

    ctx.fillStyle = gradient;
    ctx.fillRect(Math.floor(btnX), Math.floor(btnY), Math.floor(btnWidth), Math.floor(btnHeight));

    // Border
    ctx.strokeStyle = '#1e8449';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.floor(btnX), Math.floor(btnY), Math.floor(btnWidth), Math.floor(btnHeight));

    // Label text
    ctx.fillStyle = '#FFFFFF';
    const fontSize = Math.min(20, btnHeight * 0.5);
    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('确认', btnX + btnWidth / 2, btnY + btnHeight / 2);
  }

  /**
   * Render a single key - Updated to match design with gradient
   */
  private renderKey(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    color: string = '#5b8fd8'
  ): void {
    const centerX = x + width / 2;
    const centerY = y + height / 2;

    // Key shadow
    drawPixelRect(ctx, x + 2, y + 2, width, height, 'rgba(0, 0, 0, 0.2)');

    // Key base with gradient
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, color); // Base color
    gradient.addColorStop(1, this.adjustColor(color, -20)); // Darker version

    ctx.fillStyle = gradient;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(width), Math.floor(height));

    // Border
    ctx.strokeStyle = this.adjustColor(color, -30);
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.floor(x), Math.floor(y), Math.floor(width), Math.floor(height));

    // Key label
    ctx.fillStyle = '#FFFFFF';
    let fontSize = Math.min(24, height * 0.5);

    // Adjust font size for longer labels
    if (label === 'DEL') {
      fontSize = Math.min(18, height * 0.4);
    }

    ctx.font = `bold ${fontSize}px "VT323", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, centerX, centerY);
  }

  /**
   * Adjust color brightness
   */
  private adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
  }

  /**
   * Render error message - Updated style
   */
  private renderError(ctx: CanvasRenderingContext2D): void {
    if (!this.errorMessage) return;

    const centerX = this.paperX + this.paperWidth / 2;
    const rowHeight = this.keySize + this.keyGap;
    const errorY = this.keyboardY + rowHeight * 5 + 10;

    // Error background
    ctx.fillStyle = 'rgba(231, 76, 60, 0.95)';
    const errorWidth = Math.min(this.paperWidth, 300);
    const errorHeight = Math.min(30, this.keySize * 0.6);
    ctx.fillRect(Math.floor(centerX - errorWidth / 2), Math.floor(errorY), Math.floor(errorWidth), Math.floor(errorHeight));

    // Error border
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.floor(centerX - errorWidth / 2), Math.floor(errorY), Math.floor(errorWidth), Math.floor(errorHeight));

    // Error text
    ctx.fillStyle = '#FFFFFF';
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
