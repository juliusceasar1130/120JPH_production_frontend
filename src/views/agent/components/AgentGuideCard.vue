<template>
  <div class="agent-guide-wrapper">
    <!-- 展开状态：精致引导卡片 -->
    <transition name="guide-card-fade">
      <div v-if="isVisible && !isMinimized" class="guide-card">
        <!-- 装饰光晕背景 -->
        <div class="card-glow"></div>

        <!-- 顶部标题与操作按钮 -->
        <div class="card-header">
          <div class="header-left">
            <div class="ai-avatar">
              <el-icon class="icon-robot"><Cpu /></el-icon>
            </div>
            <div class="header-text">
              <div class="title-row">
                <span class="main-title">AI 智能体助手</span>
                <span class="badge-online">在线</span>
              </div>
              <span class="sub-title">120JPH 数字化生产平台</span>
            </div>
          </div>
          <div class="header-actions">
            <el-tooltip
              content="最小化为悬浮球"
              placement="top"
              :show-after="300"
            >
              <button class="action-btn" @click="minimizeCard">
                <el-icon><Minus /></el-icon>
              </button>
            </el-tooltip>
            <el-tooltip content="关闭提醒" placement="top" :show-after="300">
              <button class="action-btn close-btn" @click="closeCard">
                <el-icon><Close /></el-icon>
              </button>
            </el-tooltip>
          </div>
        </div>

        <!-- 卡片主体：欢迎语与功能导引 -->
        <div class="card-body">
          <div class="welcome-banner">
            <el-icon class="sparkle-icon"><ChatDotRound /></el-icon>
            <span class="welcome-text">
              欢迎使用 AI 智能体！为您提供全方位生产数据智能问答与分析支持。
            </span>
          </div>

          <div class="feature-list">
            <div class="feature-item">
              <div class="feature-icon car-icon">
                <el-icon><Van /></el-icon>
              </div>
              <div class="feature-content">
                <div class="feature-name">智能查车</div>
                <div class="feature-desc">
                  支持车身号/VIN查询生产轨迹、过站记录与工位状态
                </div>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon defect-icon">
                <el-icon><WarningFilled /></el-icon>
              </div>
              <div class="feature-content">
                <div class="feature-name">查缺陷 & 诊断</div>
                <div class="feature-desc">
                  门槛二三线、面漆等质量缺陷智能统计、溯源与归因
                </div>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon qa-icon">
                <el-icon><HelpFilled /></el-icon>
              </div>
              <div class="feature-content">
                <div class="feature-name">自然语言交互</div>
                <div class="feature-desc">
                  直接在右侧智能体界面输入您的提问或排查指令
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部快捷提示栏 -->
        <div class="card-footer">
          <div class="footer-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>提示：随时点击右上方按钮刷新或全屏查看</span>
          </div>
        </div>
      </div>
    </transition>

    <!-- 收起状态：右下角常驻悬浮发光球 -->
    <transition name="guide-bubble-fade">
      <div
        v-if="isVisible && isMinimized"
        class="floating-ai-bubble"
        @click="expandCard"
      >
        <el-tooltip
          content="点击展开 AI 智能体助手引导"
          placement="left"
          :show-after="200"
        >
          <div class="bubble-content">
            <div class="bubble-ripple"></div>
            <el-icon class="bubble-icon"><Cpu /></el-icon>
            <span class="bubble-text">AI 助手</span>
          </div>
        </el-tooltip>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  Cpu,
  Close,
  Minus,
  ChatDotRound,
  Van,
  WarningFilled,
  HelpFilled,
  InfoFilled,
} from '@element-plus/icons-vue'

const isVisible = ref(true)
const isMinimized = ref(false)

const minimizeCard = () => {
  isMinimized.value = true
}

const expandCard = () => {
  isMinimized.value = false
}

const closeCard = () => {
  isVisible.value = false
}
</script>

<style scoped lang="scss">
.agent-guide-wrapper {
  position: absolute;
  right: 24px;
  bottom: 24px;
  z-index: 1000;
  pointer-events: none; // 允许未覆盖区域穿透点击

  .guide-card,
  .floating-ai-bubble {
    pointer-events: auto; // 卡片本身响应点击
  }
}

// 悬浮引导卡片
.guide-card {
  position: relative;
  width: 360px;
  background: rgba(15, 23, 42, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(56, 189, 248, 0.28);
  border-radius: 16px;
  box-shadow:
    0 20px 40px -15px rgba(0, 0, 0, 0.6),
    0 0 25px rgba(56, 189, 248, 0.15);
  padding: 18px 20px;
  overflow: hidden;
  color: #f8fafc;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, sans-serif;

  // 顶部发光微光
  .card-glow {
    position: absolute;
    top: -50px;
    right: -50px;
    width: 140px;
    height: 140px;
    background: radial-gradient(
      circle,
      rgba(56, 189, 248, 0.35) 0%,
      rgba(56, 189, 248, 0) 70%
    );
    border-radius: 50%;
    pointer-events: none;
  }

  // 头部
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    position: relative;
    z-index: 1;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .ai-avatar {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: linear-gradient(135deg, #0284c7 0%, #38bdf8 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);

        .icon-robot {
          font-size: 20px;
          color: #ffffff;
        }
      }

      .header-text {
        display: flex;
        flex-direction: column;

        .title-row {
          display: flex;
          align-items: center;
          gap: 6px;

          .main-title {
            font-size: 15px;
            font-weight: 600;
            color: #ffffff;
            letter-spacing: 0.3px;
          }

          .badge-online {
            font-size: 10px;
            padding: 1px 6px;
            border-radius: 10px;
            background: rgba(34, 197, 94, 0.18);
            color: #4ade80;
            border: 1px solid rgba(34, 197, 94, 0.35);
          }
        }

        .sub-title {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 1px;
        }
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 6px;

      .action-btn {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        width: 26px;
        height: 26px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #94a3b8;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.18);
          color: #ffffff;
        }

        &.close-btn:hover {
          background: rgba(239, 68, 68, 0.3);
          color: #f87171;
          border-color: rgba(239, 68, 68, 0.4);
        }
      }
    }
  }

  // 主体
  .card-body {
    position: relative;
    z-index: 1;

    .welcome-banner {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.2);
      margin-bottom: 12px;

      .sparkle-icon {
        font-size: 15px;
        color: #38bdf8;
        margin-top: 2px;
        flex-shrink: 0;
      }

      .welcome-text {
        font-size: 12px;
        line-height: 1.5;
        color: #e0f2fe;
      }
    }

    .feature-list {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .feature-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        transition: all 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(56, 189, 248, 0.3);
          transform: translateX(2px);
        }

        .feature-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;

          &.car-icon {
            background: rgba(59, 130, 246, 0.18);
            color: #60a5fa;
            border: 1px solid rgba(59, 130, 246, 0.3);
          }

          &.defect-icon {
            background: rgba(245, 158, 11, 0.18);
            color: #fbbf24;
            border: 1px solid rgba(245, 158, 11, 0.3);
          }

          &.qa-icon {
            background: rgba(168, 85, 247, 0.18);
            color: #c084fc;
            border: 1px solid rgba(168, 85, 247, 0.3);
          }
        }

        .feature-content {
          display: flex;
          flex-direction: column;

          .feature-name {
            font-size: 13px;
            font-weight: 600;
            color: #f1f5f9;
          }

          .feature-desc {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 2px;
            line-height: 1.35;
          }
        }
      }
    }
  }

  // 底部小贴士
  .card-footer {
    margin-top: 14px;
    padding-top: 10px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);

    .footer-tip {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #64748b;

      .el-icon {
        font-size: 13px;
        color: #38bdf8;
      }
    }
  }
}

// 悬浮气泡球
.floating-ai-bubble {
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  .bubble-content {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
    border: 1px solid rgba(56, 189, 248, 0.5);
    border-radius: 30px;
    box-shadow:
      0 10px 25px -5px rgba(2, 132, 199, 0.5),
      0 0 15px rgba(56, 189, 248, 0.3);
    color: #ffffff;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      transform: translateY(-2px) scale(1.04);
      box-shadow:
        0 14px 30px -5px rgba(2, 132, 199, 0.6),
        0 0 20px rgba(56, 189, 248, 0.5);
    }

    .bubble-icon {
      font-size: 18px;
      animation: pulse-icon 2s infinite ease-in-out;
    }

    .bubble-text {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
  }

  .bubble-ripple {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100%;
    height: 100%;
    border-radius: 30px;
    border: 2px solid rgba(56, 189, 248, 0.6);
    animation: ripple 2.5s infinite ease-out;
    pointer-events: none;
  }
}

// 动画定义
@keyframes pulse-icon {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.15);
  }
}

@keyframes ripple {
  0% {
    width: 100%;
    height: 100%;
    opacity: 0.8;
  }
  100% {
    width: 130%;
    height: 140%;
    opacity: 0;
  }
}

// 过渡动效
.guide-card-fade-enter-active,
.guide-card-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.guide-card-fade-enter-from,
.guide-card-fade-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.guide-bubble-fade-enter-active,
.guide-bubble-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.guide-bubble-fade-enter-from,
.guide-bubble-fade-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
