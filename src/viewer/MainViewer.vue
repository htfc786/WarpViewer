<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted } from 'vue'
import { CanvasDisplay, type Transform } from './engine/CanvasDisplay'
import { EventHandler } from './engine/EventHandler'

// Canvas 引用
const canvasRef = ref<HTMLCanvasElement | null>(null)

// 引擎实例
const canvasDisplay = ref<CanvasDisplay | null>(null)
const eventHandler = ref<EventHandler | null>(null)

// 当前变换状态（用于状态栏显示）
const transform = ref<Transform>({ translateX: 0, translateY: 0, scale: 1 })

// 图片信息占位（未来可填充真实数据）
const imageInfo = ref({
  fileName: '未加载',
  dimensions: '- × -',
  format: '-',
  size: '- KB',
})

// 初始化引擎
const initEngine = () => {
  if (!canvasRef.value) return

  // 创建显示引擎
  canvasDisplay.value = new CanvasDisplay(canvasRef.value)

  // 创建事件处理器
  eventHandler.value = new EventHandler({
    canvas: canvasRef.value,
    initialTransform: transform.value,
    onTransformChange: (newTransform) => {
      transform.value = newTransform
      // 变换改变时重绘占位（后续可绘制图片）
      canvasDisplay.value?.drawPlaceholder()
    },
  })

  // 绘制初始占位
  canvasDisplay.value.drawPlaceholder()
}

// 窗口大小变化时重新调整画布
const onResize = () => {
  canvasDisplay.value?.resizeToContainer()
  canvasDisplay.value?.drawPlaceholder()
}

// 生命周期钩子
onMounted(() => {
  initEngine()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  eventHandler.value?.destroy()
  window.removeEventListener('resize', onResize)
})

// 向子组件提供引擎实例（未来可能需要）
provide('canvasDisplay', canvasDisplay)
provide('eventHandler', eventHandler)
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
      <canvas ref="canvasRef" class="main-canvas" />
    </div>

    <!-- 状态栏 - 浅灰色背景，图片信息占位 -->
    <div class="statusbar">
      <div class="statusbar-placeholder">
        <!-- 图片信息占位 -->
        <div class="image-info">
          <div class="info-item">
            <div class="info-label">文件名</div>
            <div class="info-value">{{ imageInfo.fileName }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">尺寸</div>
            <div class="info-value">{{ imageInfo.dimensions }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">格式</div>
            <div class="info-value">{{ imageInfo.format }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">大小</div>
            <div class="info-value">{{ imageInfo.size }}</div>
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