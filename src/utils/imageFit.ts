/**
 * 计算图片自适应画布尺寸的缩放和居中位置（简化版，保留兼容）
 * @param imageWidth 图片宽度
 * @param imageHeight 图片高度
 * @param canvasWidth 画布宽度
 * @param canvasHeight 画布高度
 * @param padding 边距（默认 20px）
 * @returns 包含缩放比例和居中位置的变换参数
 */
export function calculateImageFitTransform(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  padding: number = 20
): { scale: number; translateX: number; translateY: number } {
  // 可用显示区域
  const availableWidth = Math.max(1, canvasWidth - padding * 2)
  const availableHeight = Math.max(1, canvasHeight - padding * 2)

  // 计算缩放比例，使图片完全显示在可用区域内
  const scaleX = availableWidth / imageWidth
  const scaleY = availableHeight / imageHeight
  const scale = Math.min(scaleX, scaleY, 1) // 限制最大缩放为1（不放大）

  // 计算居中位置（图片中心在画布中心）
  const translateX = canvasWidth / 2
  const translateY = canvasHeight / 2

  return { scale, translateX, translateY }
}

/**
 * 判断图片是否为长图
 * @param width 图片宽度
 * @param height 图片高度
 * @param sizeThreshold 尺寸阈值（默认1024）
 * @param ratioThreshold 比例阈值（默认0.4）
 * @returns 'vertical' | 'horizontal' | null
 */
export function detectLongImage(
  width: number,
  height: number,
  sizeThreshold: number = 1024,
  ratioThreshold: number = 0.4
): 'vertical' | 'horizontal' | null {
  // 垂直长图：高度 > 阈值 且 宽高比 ≤ 比例阈值
  if (height > sizeThreshold && width / height <= ratioThreshold) {
    return 'vertical'
  }
  // 水平长图：宽度 > 阈值 且 高宽比 ≤ 比例阈值
  if (width > sizeThreshold && height / width <= ratioThreshold) {
    return 'horizontal'
  }
  return null
}

/**
 * 根据key.md完整逻辑计算自适应变换参数
 * @param imageWidth 图片宽度
 * @param imageHeight 图片高度
 * @param canvasWidth 画布宽度
 * @param canvasHeight 画布高度
 * @param options 配置选项
 * @returns 包含缩放比例和居中位置的变换参数
 */
export function calculateAdaptiveTransform(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  options: {
    sizeThreshold?: number
    ratioThreshold?: number
    longImageDisplayRatio?: number
    longImageMarginRatio?: number
    boundaryBuffer?: number
    minScale?: number
    maxScale?: number
  } = {}
): { scale: number; translateX: number; translateY: number } {
  const {
    sizeThreshold = 1024,
    ratioThreshold = 0.4,
    longImageDisplayRatio = 0.6,
    longImageMarginRatio = 0.2,
    boundaryBuffer = 1,
    minScale = 0.01,
    maxScale = 50
  } = options

  const imageRatio = imageWidth / imageHeight
  const canvasRatio = canvasWidth / canvasHeight

  // 判断长图类型
  const longImageType = detectLongImage(imageWidth, imageHeight, sizeThreshold, ratioThreshold)

  let scale = 1
  let left = 0 // 图片左上角在画布中的x坐标
  let top = 0  // 图片左上角在画布中的y坐标

  if (longImageType === 'vertical') {
    // 垂直长图策略
    scale = (canvasWidth * longImageDisplayRatio) / imageWidth
    top = 0 // 顶部对齐
    left = canvasWidth * longImageMarginRatio // 水平居中，左右各留20%边距
  } else if (longImageType === 'horizontal') {
    // 水平长图策略
    scale = (canvasHeight * longImageDisplayRatio) / imageHeight
    left = 0 // 左侧对齐
    top = canvasHeight * longImageMarginRatio // 垂直居中，上下各留20%边距
  } else {
    // 普通图片自适应策略
    if (imageRatio >= canvasRatio) {
      // 图片宽高比 ≥ 画布宽高比（较宽的图片）
      if (imageWidth > canvasWidth) {
        scale = (canvasWidth - boundaryBuffer) / imageWidth
        left = 0 // 左对齐
        top = (canvasHeight - imageHeight * scale) / 2 // 垂直居中
      } else {
        // 图片不超过画布，居中显示
        left = (canvasWidth - imageWidth) / 2
        top = (canvasHeight - imageHeight) / 2
      }
    } else {
      // 图片宽高比 < 画布宽高比（较高的图片）
      if (imageHeight > canvasHeight) {
        scale = (canvasHeight - boundaryBuffer) / imageHeight
        left = (canvasWidth - imageWidth * scale) / 2 // 水平居中
        top = 0 // 顶部对齐
      } else {
        // 图片不超过画布，居中显示
        left = (canvasWidth - imageWidth) / 2
        top = (canvasHeight - imageHeight) / 2
      }
    }
  }

  // 限制缩放范围
  scale = Math.max(minScale, Math.min(maxScale, scale))

  // 将左上角坐标转换为图片中心坐标（CanvasDisplay使用中心坐标）
  const scaledWidth = imageWidth * scale
  const scaledHeight = imageHeight * scale
  const translateX = left + scaledWidth / 2
  const translateY = top + scaledHeight / 2

  return { scale, translateX, translateY }
}

/**
 * 另一种策略：使图片填充画布，但保持宽高比，图片可能超出边界
 * @param imageWidth 图片宽度
 * @param imageHeight 图片高度
 * @param canvasWidth 画布宽度
 * @param canvasHeight 画布高度
 * @param contain 是否完全包含在画布内（true：适应，false：填充）
 * @returns 包含缩放比例和居中位置的变换参数
 */
export function calculateImageTransform(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  contain: boolean = true
): { scale: number; translateX: number; translateY: number } {
  const scaleX = canvasWidth / imageWidth
  const scaleY = canvasHeight / imageHeight

  // contain: 图片完全在画布内（取较小比例）
  // cover: 图片覆盖画布（取较大比例）
  const scale = contain
    ? Math.min(scaleX, scaleY)
    : Math.max(scaleX, scaleY)

  // 居中位置
  const translateX = canvasWidth / 2
  const translateY = canvasHeight / 2

  return { scale, translateX, translateY }
}