<template>
  <transition name="float-fade">
    <div
      v-if="!isAgentRoute"
      ref="ballRef"
      class="agent-floating-ball"
      :class="{ dragging: isDragging }"
      :style="{ left: `${position.x}px`, top: `${position.y}px` }"
      @mousedown="handleMouseDown"
      @touchstart.passive="handleTouchStart"
      @click="handleClick"
    >
      <!-- 呼吸发光外圈 -->
      <div class="pulse-ring"></div>
      <div class="pulse-ring delay"></div>

      <!-- 核心球体 -->
      <div class="ball-core">
        <el-icon class="ball-icon"><Cpu /></el-icon>
        <span class="ball-badge">AI</span>
      </div>

      <!-- 悬停/气泡提示 -->
      <div class="ball-tooltip">
        <div class="tooltip-content">
          <span class="tooltip-title">AI 智能体</span>
          <span class="tooltip-sub">点击直达智能问答</span>
        </div>
        <div class="tooltip-arrow"></div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Cpu } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// 是否在智能体自身页面（智能体页面内自动隐藏悬浮球）
const isAgentRoute = computed(() => route.path.startsWith('/agent'))

const ballRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const hasMoved = ref(false)

// 悬浮球尺寸（含外圈基准约 56px）
const BALL_SIZE = 56
const MARGIN = 20

// 悬浮球坐标（相对于视口左上角）
const position = ref({ x: 0, y: 0 })

// 拖拽起点记录
let startClientX = 0
let startClientY = 0
let startPosX = 0
let startPosY = 0

// 初始化默认位置到右下角
const initPosition = () => {
  const maxX = window.innerWidth - BALL_SIZE - MARGIN
  const maxY = window.innerHeight - BALL_SIZE - MARGIN
  position.value = {
    x: Math.max(MARGIN, maxX),
    y: Math.max(MARGIN, maxY),
  }
}

// 约束在窗口边界内
const clampPosition = (x: number, y: number) => {
  const minX = MARGIN
  const maxX = window.innerWidth - BALL_SIZE - MARGIN
  const minY = MARGIN
  const maxY = window.innerHeight - BALL_SIZE - MARGIN

  return {
    x: Math.min(Math.max(x, minX), Math.max(minX, maxX)),
    y: Math.min(Math.max(y, minY), Math.max(minY, maxY)),
  }
}

// 窗口大小变动时保持在视口内
const handleResize = () => {
  const clamped = clampPosition(position.value.x, position.value.y)
  position.value = clamped
}

// 鼠标按下
const handleMouseDown = (e: MouseEvent) => {
  if (e.button !== 0) return // 仅支持左键拖拽
  isDragging.value = true
  hasMoved.value = false

  startClientX = e.clientX
  startClientY = e.clientY
  startPosX = position.value.x
  startPosY = position.value.y

  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
}

// 鼠标移动
const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return
  const dx = e.clientX - startClientX
  const dy = e.clientY - startClientY

  // 超过 4px 位移判定为移动，避免误判点击
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
    hasMoved.value = true
  }

  position.value = clampPosition(startPosX + dx, startPosY + dy)
}

// 鼠标释放
const handleMouseUp = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
}

// 移动端 Touch 支持
const handleTouchStart = (e: TouchEvent) => {
  if (e.touches.length !== 1) return
  isDragging.value = true
  hasMoved.value = false

  const touch = e.touches[0]
  startClientX = touch.clientX
  startClientY = touch.clientY
  startPosX = position.value.x
  startPosY = position.value.y

  window.addEventListener('touchmove', handleTouchMove, { passive: false })
  window.addEventListener('touchend', handleTouchEnd)
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value || e.touches.length !== 1) return
  e.preventDefault()

  const touch = e.touches[0]
  const dx = touch.clientX - startClientX
  const dy = touch.clientY - startClientY

  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
    hasMoved.value = true
  }

  position.value = clampPosition(startPosX + dx, startPosY + dy)
}

const handleTouchEnd = () => {
  isDragging.value = false
  window.removeEventListener('touchmove', handleTouchMove)
  window.removeEventListener('touchend', handleTouchEnd)
}

// 点击直达跳转
const handleClick = () => {
  if (hasMoved.value) return // 拖拽移动结束后不触发点击
  router.push('/agent/chat')
}

onMounted(() => {
  initPosition()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
  window.removeEventListener('touchmove', handleTouchMove)
  window.removeEventListener('touchend', handleTouchEnd)
})
</script>

<script lang="ts">
export default {
  name: 'AgentFloatingBall',
}
</script>

<style scoped lang="scss">
.agent-floating-ball {
  position: fixed;
  width: 56px;
  height: 56px;
  z-index: 2100;
  cursor: grab;
  user-select: none;
  touch-action: none;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);

  &.dragging {
    cursor: grabbing;
    transition: none;
    transform: scale(1.08);

    .ball-tooltip {
      opacity: 0 !important;
      visibility: hidden !important;
    }
  }

  &:hover:not(.dragging) {
    transform: translateY(-3px) scale(1.06);

    .ball-tooltip {
      opacity: 1;
      visibility: visible;
      transform: translateX(-10px) translateY(-50%);
    }
  }
}

// 核心球体
.ball-core {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #075985 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow:
    0 10px 25px -4px rgba(2, 132, 199, 0.55),
    0 0 16px rgba(56, 189, 248, 0.4),
    inset 0 1px 2px rgba(255, 255, 255, 0.4);
  border: 2px solid rgba(255, 255, 255, 0.85);

  .ball-icon {
    font-size: 26px;
    color: #ffffff;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
    animation: icon-float 3s ease-in-out infinite;
  }

  .ball-badge {
    position: absolute;
    top: -2px;
    right: -2px;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    padding: 2px 5px;
    border-radius: 8px;
    border: 1.5px solid #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  }
}

// 脉冲呼吸光环
.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px solid rgba(56, 189, 248, 0.6);
  animation: pulse-wave 3s cubic-bezier(0.25, 0.8, 0.25, 1) infinite;
  pointer-events: none;

  &.delay {
    animation-delay: 1.5s;
  }
}

// 悬浮气泡提示（显示在悬浮球左侧）
.ball-tooltip {
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateX(0px) translateY(-50%);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  align-items: center;
  margin-right: 8px;
  white-space: nowrap;

  .tooltip-content {
    background: rgba(15, 23, 42, 0.88);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(56, 189, 248, 0.35);
    border-radius: 8px;
    padding: 6px 12px;
    box-shadow:
      0 10px 25px -5px rgba(0, 0, 0, 0.4),
      0 0 12px rgba(56, 189, 248, 0.15);
    display: flex;
    flex-direction: column;
    gap: 2px;

    .tooltip-title {
      font-size: 13px;
      font-weight: 600;
      color: #38bdf8;
    }

    .tooltip-sub {
      font-size: 11px;
      color: #cbd5e1;
    }
  }

  .tooltip-arrow {
    width: 0;
    height: 0;
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
    border-left: 6px solid rgba(15, 23, 42, 0.88);
  }
}

// 动画
@keyframes pulse-wave {
  0% {
    width: 100%;
    height: 100%;
    opacity: 0.8;
  }
  100% {
    width: 170%;
    height: 170%;
    opacity: 0;
  }
}

@keyframes icon-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}

// 淡入淡出
.float-fade-enter-active,
.float-fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.float-fade-enter-from,
.float-fade-leave-to {
  opacity: 0;
  transform: scale(0.6);
}
</style>
