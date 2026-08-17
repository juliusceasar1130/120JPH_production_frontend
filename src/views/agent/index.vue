<template>
  <div ref="agentContainerRef" class="agent-view-container">
    <!-- 顶部控制条 -->
    <div class="agent-toolbar">
      <div class="toolbar-left">
        <div class="agent-badge">
          <el-icon class="badge-icon"><Cpu /></el-icon>
          <span class="badge-title">AI 智能体终端</span>
        </div>
        <el-tag size="small" type="success" effect="light" class="status-tag">
          <span class="status-dot"></span>
          运行中
        </el-tag>
        <span class="agent-endpoint">{{ targetUrl }}</span>
      </div>

      <div class="toolbar-right">
        <el-tooltip content="重新加载智能体" placement="bottom">
          <el-button
            size="small"
            :icon="Refresh"
            :loading="isLoading"
            circle
            @click="refreshIframe"
          />
        </el-tooltip>

        <el-tooltip
          :content="isFullscreen ? '退出全屏' : '全屏显示'"
          placement="bottom"
        >
          <el-button
            size="small"
            :icon="isFullscreen ? Aim : FullScreen"
            circle
            @click="toggleFullscreen"
          />
        </el-tooltip>

        <el-tooltip content="在新窗口中独立打开" placement="bottom">
          <el-button
            size="small"
            :icon="TopRight"
            type="primary"
            plain
            @click="openInNewTab"
          >
            独立打开
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Iframe 内容主展示区 -->
    <div class="agent-frame-wrapper">
      <!-- 加载遮罩与动画 -->
      <div v-if="isLoading" class="frame-loading-overlay">
        <div class="loading-spinner-box">
          <div class="spinner-ring"></div>
          <el-icon class="spinner-ai-icon"><Cpu /></el-icon>
          <div class="loading-tip-title">AI 智能体加载中...</div>
          <div class="loading-tip-sub">正在连接 120JPH 智能分析引擎</div>
        </div>
      </div>

      <!-- Iframe 实体 -->
      <iframe
        ref="iframeRef"
        :key="iframeKey"
        :src="targetUrl"
        class="agent-iframe"
        frameborder="0"
        allow="microphone; camera; clipboard-read; clipboard-write"
        @load="handleIframeLoaded"
      ></iframe>

      <!-- 悬浮提示与引导小窗 -->
      <AgentGuideCard />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Cpu,
  Refresh,
  FullScreen,
  Aim,
  TopRight,
} from '@element-plus/icons-vue'
import AgentGuideCard from './components/AgentGuideCard.vue'

// 智能体地址配置，优先读取环境变量，其次采用默认地址
const targetUrl = ref(
  import.meta.env.VITE_AI_AGENT_URL || 'http://172.22.44.99/rearch/',
)

const iframeRef = ref<HTMLIFrameElement | null>(null)
const agentContainerRef = ref<HTMLElement | null>(null)
const isLoading = ref(true)
const iframeKey = ref(0)
const isFullscreen = ref(false)

// 监听 iframe 加载完毕
const handleIframeLoaded = () => {
  isLoading.value = false
}

// 刷新 iframe
const refreshIframe = () => {
  isLoading.value = true
  iframeKey.value += 1
}

// 全屏切换
const toggleFullscreen = () => {
  if (!agentContainerRef.value) return
  if (!document.fullscreenElement) {
    agentContainerRef.value
      .requestFullscreen()
      .then(() => {
        isFullscreen.value = true
      })
      .catch((err) => {
        console.error('Failed to enter fullscreen', err)
      })
  } else {
    document.exitFullscreen().then(() => {
      isFullscreen.value = false
    })
  }
}

// 监听全屏状态变化（如按 ESC 退出）
document.addEventListener('fullscreenchange', () => {
  isFullscreen.value = !!document.fullscreenElement
})

// 在新窗口打开
const openInNewTab = () => {
  window.open(targetUrl.value, '_blank', 'noopener,noreferrer')
}

// 针对部分跨域场景的超时保护（若 load 事件迟迟未触发，3秒后自动隐藏 loading 遮罩）
onMounted(() => {
  setTimeout(() => {
    if (isLoading.value) {
      isLoading.value = false
    }
  }, 4000)
})
</script>

<style scoped lang="scss">
.agent-view-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - $base-tabbar-height - 40px);
  width: 100%;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  position: relative;

  &:fullscreen {
    height: 100vh;
    border-radius: 0;
  }
}

// 工具栏
.agent-toolbar {
  height: 48px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;

    .agent-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      color: #0f172a;
      font-size: 14px;

      .badge-icon {
        color: #0284c7;
        font-size: 18px;
      }
    }

    .status-tag {
      display: flex;
      align-items: center;
      gap: 4px;

      .status-dot {
        width: 6px;
        height: 6px;
        background-color: #22c55e;
        border-radius: 50%;
        display: inline-block;
        box-shadow: 0 0 6px #22c55e;
      }
    }

    .agent-endpoint {
      font-size: 12px;
      color: #94a3b8;
      font-family: monospace;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 4px;
      max-width: 320px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

// Iframe 容器
.agent-frame-wrapper {
  flex: 1;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f1f5f9;

  .agent-iframe {
    width: 100%;
    height: 100%;
    display: block;
    background: #ffffff;
  }

  // 加载遮罩
  .frame-loading-overlay {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;

    .loading-spinner-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;

      .spinner-ring {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        border: 3px solid rgba(2, 132, 199, 0.15);
        border-top-color: #0284c7;
        animation: spin 1s infinite linear;
      }

      .spinner-ai-icon {
        position: absolute;
        top: 20px;
        font-size: 24px;
        color: #0284c7;
      }

      .loading-tip-title {
        margin-top: 18px;
        font-size: 15px;
        font-weight: 600;
        color: #1e293b;
      }

      .loading-tip-sub {
        margin-top: 4px;
        font-size: 12px;
        color: #64748b;
      }
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
