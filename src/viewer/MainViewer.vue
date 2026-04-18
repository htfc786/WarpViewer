<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// Canvas 引用
const canvasRef = ref<HTMLCanvasElement | null>(null)

// 画布上下文
const ctx = ref<CanvasRenderingContext2D | null>(null)

// 鼠标状态
const isDragging = ref(false)
const lastMousePos = ref({ x: 0, y: 0 })

// 画布变换状态：平移和缩放
const transform = ref({
  translateX: 0,
  translateY: 0,
  scale: 1,
})

// 初始化画布上下文
const initCanvas = () => {
  if (!canvasRef.value) return
  const canvas = canvasRef.value
  ctx.value = canvas.getContext('2d')
  // 设置画布尺寸为容器尺寸（通过 CSS 保证撑满）
  canvas.width = canvas.clientWidth
  canvas.height = canvas.clientHeight
  // 绘制一个简单的占位背景，方便观察画布区域
  drawPlaceholder()
}

// 绘制占位背景（纯白色，无网格）
const drawPlaceholder = () => {
  if (!ctx.value || !canvasRef.value) return
  const ctx2d = ctx.value
  const { width, height } = canvasRef.value

  // 清除画布
  ctx2d.clearRect(0, 0, width, height)

  // 填充纯白色背景
  ctx2d.fillStyle = '#ffffff'
  ctx2d.fillRect(0, 0, width, height)

  // 绘制一个居中的提示文字（深灰色）
  ctx2d.fillStyle = '#555'
  ctx2d.font = '16px sans-serif'
  ctx2d.textAlign = 'center'
  ctx2d.textBaseline = 'middle'
  ctx2d.fillText('Canvas 查看器 (待加载图片)', width / 2, height / 2)
}

// 鼠标按下事件：开始拖拽
const onMouseDown = (e: MouseEvent) => {
  isDragging.value = true
  lastMousePos.value = { x: e.clientX, y: e.clientY }
  // 阻止默认行为，避免文本选择等
  e.preventDefault()
}

// 鼠标移动事件：更新拖拽平移
const onMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return
  const deltaX = e.clientX - lastMousePos.value.x
  const deltaY = e.clientY - lastMousePos.value.y
  lastMousePos.value = { x: e.clientX, y: e.clientY }

  // 更新平移
  transform.value.translateX += deltaX
  transform.value.translateY += deltaY

  // 这里可以触发重绘（后续实现图片渲染时使用）
  // 暂时只更新占位背景
  drawPlaceholder()
}

// 鼠标抬起事件：结束拖拽
const onMouseUp = () => {
  isDragging.value = false
}

// 滚轮事件：缩放
const onWheel = (e: WheelEvent) => {
  e.preventDefault()
  const delta = e.deltaY > 0 ? 0.9 : 1.1 // 向下滚缩小，向上滚放大
  const oldScale = transform.value.scale
  const newScale = Math.max(0.1, Math.min(10, oldScale * delta))

  // 以鼠标位置为缩放中心
  if (canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    // 计算缩放前后的坐标偏移
    const scaleFactor = newScale / oldScale
    transform.value.translateX = mouseX - (mouseX - transform.value.translateX) * scaleFactor
    transform.value.translateY = mouseY - (mouseY - transform.value.translateY) * scaleFactor
  }

  transform.value.scale = newScale

  // 暂时只更新占位背景
  drawPlaceholder()
}

// 窗口大小变化时重新调整画布尺寸
const onResize = () => {
  if (!canvasRef.value) return
  const canvas = canvasRef.value
  canvas.width = canvas.clientWidth
  canvas.height = canvas.clientHeight
  drawPlaceholder()
}

// 生命周期钩子
onMounted(() => {
  initCanvas()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div class="viewer-container">
    <!-- 工具栏 - 浅灰色背景 -->
    <div class="toolbar">
      <!-- 打开文件按钮（纯样式） -->
      <button class="open-file-btn">打开文件</button>
      <!-- 其他工具占位 -->
      <div class="toolbar-placeholder">
        <span>缩放</span>
        <span>旋转</span>
        <span>镜像</span>
      </div>
    </div>

    <!-- 主画布区域 - 白色背景 -->
    <div class="canvas-wrapper">
      <canvas
        ref="canvasRef"
        class="main-canvas"
        @mousedown="onMouseDown"
        @mousemove="onMouseMove"
        @mouseup="onMouseUp"
        @mouseleave="onMouseUp"
        @wheel="onWheel"
      />
    </div>

    <!-- 状态栏 - 浅灰色背景，图片信息占位 -->
    <div class="statusbar">
      <div class="statusbar-placeholder">
        <!-- 图片信息占位 -->
        <div class="image-info">
          <div class="info-item">
            <div class="info-label">文件名</div>
            <div class="info-value">未加载</div>
          </div>
          <div class="info-item">
            <div class="info-label">尺寸</div>
            <div class="info-value">- × -</div>
          </div>
          <div class="info-item">
            <div class="info-label">格式</div>
            <div class="info-value">-</div>
          </div>
          <div class="info-item">
            <div class="info-label">大小</div>
            <div class="info-value">- KB</div>
          </div>
        </div>
        <!-- 缩放和平移信息 -->
        <div class="transform-info">
          缩放: {{ transform.scale.toFixed(2) }}x | 平移: ({{ transform.translateX.toFixed(0) }}, {{ transform.translateY.toFixed(0) }})
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.viewer-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: #f5f5f5; /* 整体浅灰色背景 */
  font-family: sans-serif;
  overflow: hidden;
}

/* 工具栏 - 浅灰色背景 */
.toolbar {
  flex: 0 0 auto;
  background-color: #e8e8e8;
  border-bottom: 1px solid #d0d0d0;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 12px; /* 按钮间距 */
}

/* 打开文件按钮样式（纯样式） */
.open-file-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 16px;
  background-color: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.open-file-btn:hover {
  background-color: #3a7bc8;
}

/* 工具栏占位区域（其他按钮占位） */
.toolbar-placeholder {
  display: flex;
  gap: 8px;
  margin-left: auto; /* 靠右 */
}

.toolbar-placeholder span {
  padding: 4px 10px;
  background-color: #d8d8d8;
  border-radius: 3px;
  font-size: 13px;
  color: #666;
}

/* 画布区域 - 白色背景 */
.canvas-wrapper {
  flex: 1 1 auto;
  position: relative;
  overflow: hidden;
  min-height: 0; /* 确保 flex 子项可以收缩 */
  background-color: #ffffff; /* 白色背景 */
  border-left: 1px solid #d0d0d0;
  border-right: 1px solid #d0d0d0;
}

.main-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.main-canvas:active {
  cursor: grabbing;
}

/* 状态栏 - 浅灰色背景 */
.statusbar {
  flex: 0 0 auto;
  background-color: #e8e8e8;
  border-top: 1px solid #d0d0d0;
  padding: 8px 16px;
  font-size: 13px;
  color: #555;
}

.statusbar-placeholder {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 图片信息占位 */
.image-info {
  display: flex;
  gap: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 11px;
  color: #888;
  margin-bottom: 2px;
}

.info-value {
  font-size: 13px;
  color: #333;
  font-weight: 500;
}

/* 缩放平移信息 */
.transform-info {
  font-size: 13px;
  color: #666;
  white-space: nowrap;
}
</style>