/**
 * 计算图片自适应画布尺寸的缩放和居中位置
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

  // 计算居中位置
  // const scaledWidth = imageWidth * scale
  // const scaledHeight = imageHeight * scale
  const translateX = canvasWidth / 2
  const translateY = canvasHeight / 2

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