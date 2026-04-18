/**
 * Canvas 显示引擎
 * 负责画布绘制、变换矩阵应用
 */
export interface Transform {
  translateX: number
  translateY: number
  scale: number
}

export class CanvasDisplay {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private transform: Transform = { translateX: 0, translateY: 0, scale: 1 }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2d context not available')
    this.ctx = ctx
    this.resizeToContainer()
  }

  /**
   * 将画布尺寸调整为容器的 CSS 尺寸
   */
  resizeToContainer(): void {
    this.canvas.width = this.canvas.clientWidth
    this.canvas.height = this.canvas.clientHeight
  }

  /**
   * 设置变换参数并重绘
   */
  setTransform(transform: Partial<Transform>): void {
    if (transform.translateX !== undefined) this.transform.translateX = transform.translateX
    if (transform.translateY !== undefined) this.transform.translateY = transform.translateY
    if (transform.scale !== undefined) this.transform.scale = Math.max(0.1, Math.min(10, transform.scale))
  }

  /**
   * 获取当前变换参数
   */
  getTransform(): Transform {
    return { ...this.transform }
  }

  /**
   * 清除画布并应用当前变换矩阵
   */
  private applyTransform(): void {
    const { width, height } = this.canvas
    this.ctx.clearRect(0, 0, width, height)
    this.ctx.save()
    this.ctx.translate(this.transform.translateX, this.transform.translateY)
    this.ctx.scale(this.transform.scale, this.transform.scale)
  }

  /**
   * 恢复变换矩阵
   */
  private restoreTransform(): void {
    this.ctx.restore()
  }

  /**
   * 绘制占位背景（白色背景 + 提示文字） - 不受变换影响
   */
  drawPlaceholder(): void {
    const { width, height } = this.canvas
    this.ctx.clearRect(0, 0, width, height)

    // 填充白色背景
    this.ctx.fillStyle = '#ffffff'
    this.ctx.fillRect(0, 0, width, height)

    // 绘制提示文字
    this.ctx.fillStyle = '#555'
    this.ctx.font = '16px sans-serif'
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    this.ctx.fillText('Canvas 查看器 (待加载图片)', width / 2, height / 2)
  }

  /**
   * 绘制图片（未来实现）
   */
  drawImage(image: HTMLImageElement): void {
    this.applyTransform()
    // 绘制图片逻辑（后续实现）
    this.restoreTransform()
  }

  /**
   * 清除画布（恢复到默认状态）
   */
  clear(): void {
    const { width, height } = this.canvas
    this.ctx.clearRect(0, 0, width, height)
    this.transform = { translateX: 0, translateY: 0, scale: 1 }
  }
}