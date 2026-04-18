/**
 * 事件处理器
 * 负责鼠标拖拽、滚轮缩放、触摸手势等交互事件的绑定与处理
 */
import type { Transform } from './CanvasDisplay'

export interface EventHandlerOptions {
  /** 画布元素 */
  canvas: HTMLCanvasElement
  /** 变换改变时的回调，返回新的变换参数 */
  onTransformChange: (transform: Transform) => void
  /** 初始变换参数 */
  initialTransform?: Transform
}

export class EventHandler {
  private canvas: HTMLCanvasElement
  private onTransformChange: (transform: Transform) => void
  private transform: Transform

  // 拖拽状态
  private isDragging = false
  private lastMouseX = 0
  private lastMouseY = 0

  constructor(options: EventHandlerOptions) {
    this.canvas = options.canvas
    this.onTransformChange = options.onTransformChange
    this.transform = options.initialTransform || { translateX: 0, translateY: 0, scale: 1 }

    this.bindEvents()
  }

  /**
   * 绑定所有事件监听器
   */
  private bindEvents(): void {
    // 鼠标事件
    this.canvas.addEventListener('mousedown', this.handleMouseDown)
    this.canvas.addEventListener('mousemove', this.handleMouseMove)
    this.canvas.addEventListener('mouseup', this.handleMouseUp)
    this.canvas.addEventListener('mouseleave', this.handleMouseUp)

    // 滚轮事件
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false })

    // 触摸事件（未来扩展）
    // this.canvas.addEventListener('touchstart', this.handleTouchStart)
    // this.canvas.addEventListener('touchmove', this.handleTouchMove)
    // this.canvas.addEventListener('touchend', this.handleTouchEnd)
  }

  /**
   * 解绑所有事件监听器
   */
  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.handleMouseDown)
    this.canvas.removeEventListener('mousemove', this.handleMouseMove)
    this.canvas.removeEventListener('mouseup', this.handleMouseUp)
    this.canvas.removeEventListener('mouseleave', this.handleMouseUp)
    this.canvas.removeEventListener('wheel', this.handleWheel)
  }

  /**
   * 鼠标按下：开始拖拽
   */
  private handleMouseDown = (e: MouseEvent): void => {
    this.isDragging = true
    this.lastMouseX = e.clientX
    this.lastMouseY = e.clientY
    // 阻止默认行为，避免文本选择等
    e.preventDefault()
  }

  /**
   * 鼠标移动：更新拖拽平移
   */
  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.isDragging) return
    const deltaX = e.clientX - this.lastMouseX
    const deltaY = e.clientY - this.lastMouseY
    this.lastMouseX = e.clientX
    this.lastMouseY = e.clientY

    this.transform.translateX += deltaX
    this.transform.translateY += deltaY

    this.onTransformChange({ ...this.transform })
  }

  /**
   * 鼠标释放：结束拖拽
   */
  private handleMouseUp = (): void => {
    this.isDragging = false
  }

  /**
   * 滚轮事件：缩放
   */
  private handleWheel = (e: WheelEvent): void => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1 // 向下滚缩小，向上滚放大
    const oldScale = this.transform.scale
    const newScale = Math.max(0.1, Math.min(10, oldScale * delta))

    // 以鼠标位置为缩放中心
    const rect = this.canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    // 计算缩放前后的坐标偏移
    const scaleFactor = newScale / oldScale
    this.transform.translateX = mouseX - (mouseX - this.transform.translateX) * scaleFactor
    this.transform.translateY = mouseY - (mouseY - this.transform.translateY) * scaleFactor
    this.transform.scale = newScale

    this.onTransformChange({ ...this.transform })
  }

  // 触摸事件处理（预留）
  // private handleTouchStart = (e: TouchEvent) => {}
  // private handleTouchMove = (e: TouchEvent) => {}
  // private handleTouchEnd = (e: TouchEvent) => {}

  /**
   * 手动设置变换（例如从外部重置）
   */
  setTransform(transform: Transform): void {
    this.transform = { ...transform }
    this.onTransformChange({ ...this.transform })
  }

  /**
   * 获取当前变换参数
   */
  getTransform(): Transform {
    return { ...this.transform }
  }
}