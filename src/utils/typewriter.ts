// PixelWorld - Typewriter Animator Utility

/**
 * 打字机动画器类
 * 实现字符逐个显示的打字机效果，带有闪烁光标
 */
export class TypewriterAnimator {
  private text: string;
  private currentIndex: number;
  private typingSpeed: number;           // 每秒字符数
  private cursorBlinkSpeed: number;      // 每秒闪烁次数
  private cursorVisible: boolean;
  private cursorChar: string;
  private lastCharTime: number;
  private cursorBlinkTime: number;
  private isPaused: boolean;
  private onCompleteCallback?: (() => void) | null;

  /**
   * 构造函数
   * @param text - 要显示的文本
   * @param charsPerSecond - 每秒显示的字符数（默认 15）
   * @param cursorBlinkSpeed - 光标每秒闪烁次数（默认 5）
   * @param cursorChar - 光标字符（默认 '█'）
   */
  constructor(
    text: string,
    charsPerSecond: number = 15,
    cursorBlinkSpeed: number = 5,
    cursorChar: string = '█'
  ) {
    this.text = text;
    this.currentIndex = 0;
    this.typingSpeed = charsPerSecond;
    this.cursorBlinkSpeed = cursorBlinkSpeed;
    this.cursorChar = cursorChar;
    this.cursorVisible = true;
    this.lastCharTime = 0;
    this.cursorBlinkTime = 0;
    this.isPaused = false;
    this.onCompleteCallback = null;
  }

  /**
   * 更新动画状态
   * @param deltaTime - 自上次更新以来的时间（毫秒）
   */
  update(deltaTime: number): void {
    if (this.isPaused || this.isComplete()) {
      // 即使暂停或完成，仍然更新光标闪烁
      this.updateCursor(deltaTime);
      return;
    }

    // 更新打字机效果
    this.lastCharTime += deltaTime;
    const charInterval = 1000 / this.typingSpeed;

    if (this.lastCharTime >= charInterval) {
      this.currentIndex++;
      this.lastCharTime = 0;

      // 检查是否完成
      if (this.isComplete() && this.onCompleteCallback) {
        this.onCompleteCallback();
      }
    }

    // 更新光标闪烁
    this.updateCursor(deltaTime);
  }

  /**
   * 更新光标闪烁状态
   * @param deltaTime - 自上次更新以来的时间（毫秒）
   */
  private updateCursor(deltaTime: number): void {
    this.cursorBlinkTime += deltaTime;
    const blinkInterval = 1000 / this.cursorBlinkSpeed;

    if (this.cursorBlinkTime >= blinkInterval) {
      this.cursorVisible = !this.cursorVisible;
      this.cursorBlinkTime = 0;
    }
  }

  /**
   * 获取当前可见的文本（不包含光标）
   */
  getText(): string {
    return this.text.substring(0, this.currentIndex);
  }

  /**
   * 获取带光标的完整文本
   */
  getTextWithCursor(): string {
    return this.getText() + (this.cursorVisible ? this.cursorChar : '');
  }

  /**
   * 检查动画是否完成
   */
  isComplete(): boolean {
    return this.currentIndex >= this.text.length;
  }

  /**
   * 暂停动画
   */
  pause(): void {
    this.isPaused = true;
  }

  /**
   * 恢复动画
   */
  resume(): void {
    this.isPaused = false;
  }

  /**
   * 重置动画，可选择设置新文本
   * @param newText - 新的文本（可选）
   */
  reset(newText?: string): void {
    if (newText !== undefined) {
      this.text = newText;
    }
    this.currentIndex = 0;
    this.lastCharTime = 0;
    this.cursorBlinkTime = 0;
    this.cursorVisible = true;
    this.isPaused = false;
  }

  /**
   * 设置打字速度
   * @param charsPerSecond - 每秒字符数
   */
  setTypingSpeed(charsPerSecond: number): void {
    this.typingSpeed = Math.max(1, charsPerSecond);
  }

  /**
   * 设置光标字符
   * @param cursorChar - 光标字符
   */
  setCursorChar(cursorChar: string): void {
    this.cursorChar = cursorChar;
  }

  /**
   * 设置完成回调
   * @param callback - 完成时调用的函数
   */
  onComplete(callback: () => void): void {
    this.onCompleteCallback = callback;
  }

  /**
   * 获取进度百分比 (0-100)
   */
  getProgress(): number {
    return Math.min(100, (this.currentIndex / this.text.length) * 100);
  }

  /**
   * 立即完成动画
   */
  skipToEnd(): void {
    this.currentIndex = this.text.length;
    this.cursorVisible = true;
    if (this.onCompleteCallback) {
      this.onCompleteCallback();
    }
  }
}
