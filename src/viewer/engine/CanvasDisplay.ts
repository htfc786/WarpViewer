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
  private currentImage: HTMLImageElement | null = null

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
    this.draw()
  }

  /**
   * 获取当前变换参数
   */
  getTransform(): Transform {
    return { ...this.transform }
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
   * 设置当前图片并绘制
   */
  setImage(image: HTMLImageElement): void {
    this.currentImage = image
    this.draw()
  }

  /**
   * 清除当前图片
   */
  clearImage(): void {
    this.currentImage = null
    this.drawPlaceholder()
  }

  /**
   * 获取当前图片
   */
  getImage(): HTMLImageElement | null {
    return this.currentImage
  }

  /**
   * 绘制当前内容（图片或占位）
   */
  draw(): void {
    if (this.currentImage) {
      this.drawImage(this.currentImage)
    } else {
      this.drawPlaceholder()
    }
  }

  /**
   * 绘制图片（应用变换）
   */
  private drawImage(image: HTMLImageElement): void {
    const { width: canvasWidth, height: canvasHeight } = this.canvas
    console.log('[CanvasDisplay] drawImage:', {
      canvasWidth,
      canvasHeight,
      transform: this.transform,
      imageSize: { width: image.width, height: image.height }
    })
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight)
    this.ctx.save()
    this.ctx.translate(this.transform.translateX, this.transform.translateY)
    this.ctx.scale(this.transform.scale, this.transform.scale)

    // 计算图片居中位置（在变换后的坐标系中）
    const imgWidth = image.width
    const imgHeight = image.height

    // 图片绘制位置（居中）
    const x = -imgWidth / 2
    const y = -imgHeight / 2
    console.log('[CanvasDisplay] image position:', { x, y })

    this.ctx.drawImage(image, x, y, imgWidth, imgHeight)

    this.ctx.restore()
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