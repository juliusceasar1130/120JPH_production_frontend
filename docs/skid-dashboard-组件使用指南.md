<!--
* 修改时间：2025年8月19日 20:19
* 主要内容：更新雪橇智能监控看板组件使用指南，移除KPI趋势显示，统一API响应格式
-->

# 雪橇智能监控看板组件使用指南

## 📋 概述

本指南详细介绍如何在SVW数字化平台中使用雪橇智能监控看板组件，包括组件的安装、配置、使用方法和最佳实践。

### ⚠️ 重要更新说明

**v2.0 版本变更：**
- **移除KPI趋势显示**：KPI卡片不再显示较昨日变化趋势（如"+2.3% 较昨日"）
- **统一API响应格式**：所有API接口响应格式已统一为 `{code, message, ok, data}`
- **类型定义更新**：`KpiItem` 接口仅包含 `value` 字段，移除 `change` 和 `trend` 字段

请确保在接入真实API时使用新的响应格式。

## 🏗️ 组件结构

### 目录结构
```
src/views/skid/dashboard/
├── index.vue                 # 主组件文件
├── components/               # 子组件目录（可选）
│   ├── KpiCards.vue         # KPI卡片组件
│   ├── ChartContainer.vue   # 图表容器组件
│   └── RecentTable.vue      # 最近记录表格组件
├── hooks/                   # 组合式函数（可选）
│   ├── useCharts.ts         # 图表相关逻辑
│   ├── useTimer.ts          # 定时器逻辑
│   └── useMockData.ts       # 模拟数据逻辑
└── types/                   # 类型定义（可选）
    └── dashboard.ts         # 看板相关类型
```

## 🚀 快速开始

### 1. 基本使用

```vue
<!-- 在父组件中使用 -->
<template>
  <div class="app-container">
    <SkidDashboard />
  </div>
</template>

<script setup lang="ts">
import SkidDashboard from '@/views/skid/dashboard/index.vue'
</script>
```

### 2. 路由配置

```typescript
// router/routes.ts
{
  path: '/skid/dashboard',
  component: () => import('@/views/skid/dashboard/index.vue'),
  name: 'skiddashboard',
  meta: {
    title: '监控看板',
    hidden: false,
    icon: "Monitor"
  }
}
```

---

## ⚙️ 组件配置

### 1. Props配置

```typescript
interface DashboardProps {
  // 是否自动刷新数据
  autoRefresh?: boolean
  // 自动刷新间隔（毫秒）
  refreshInterval?: number
  // 是否显示实时时钟
  showClock?: boolean
  // 默认趋势图时间范围
  defaultTimeRange?: 7 | 30
  // 是否启用动画效果
  enableAnimation?: boolean
}
```

使用示例：
```vue
<template>
  <SkidDashboard 
    :auto-refresh="true"
    :refresh-interval="30000"
    :show-clock="true"
    :default-time-range="30"
    :enable-animation="true"
  />
</template>
```

### 2. 事件监听

```typescript
// 组件发出的事件
interface DashboardEvents {
  // 数据刷新完成
  'data-refreshed': (data: DashboardData) => void
  // KPI卡片点击
  'kpi-click': (type: KpiType, value: number) => void
  // 图表点击
  'chart-click': (chartType: string, data: any) => void
  // 导航按钮点击
  'navigate': (path: string) => void
}
```

使用示例：
```vue
<template>
  <SkidDashboard 
    @data-refreshed="handleDataRefresh"
    @kpi-click="handleKpiClick"
    @chart-click="handleChartClick"
    @navigate="handleNavigate"
  />
</template>

<script setup lang="ts">
const handleDataRefresh = (data: DashboardData) => {
  console.log('数据已刷新:', data)
}

const handleKpiClick = (type: KpiType, value: number) => {
  console.log(`${type}卡片被点击，当前值：${value}`)
}
</script>
```

---

## 🎨 样式定制

### 1. CSS变量覆盖

```vue
<style>
/* 自定义颜色主题 */
.dashboard-container {
  --primary-blue: #1a365d;        /* 自定义主蓝色 */
  --secondary-blue: #2d3748;      /* 自定义辅助蓝色 */
  --accent-blue: #4299e1;         /* 自定义强调蓝色 */
  --success-green: #38a169;       /* 自定义成功绿 */
  --warning-yellow: #d69e2e;      /* 自定义警告黄 */
  --danger-red: #e53e3e;          /* 自定义危险红 */
}
</style>
```

### 2. 组件级样式定制

```vue
<style scoped>
/* 覆盖特定组件样式 */
:deep(.header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

:deep(.stat-card) {
  backdrop-filter: blur(15px);
  border-radius: 15px;
}

:deep(.chart-card) {
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.37);
}
</style>
```

### 3. 主题切换支持

```typescript
// 主题配置类型
interface ThemeConfig {
  name: string
  colors: {
    primary: string
    secondary: string
    accent: string
    success: string
    warning: string
    danger: string
  }
  effects: {
    blur: number
    borderRadius: number
    shadowIntensity: number
  }
}

// 预设主题
const themes: Record<string, ThemeConfig> = {
  blue: {
    name: '科技蓝',
    colors: {
      primary: '#1e3c72',
      secondary: '#2a5298',
      accent: '#3b82f6',
      success: '#4ade80',
      warning: '#fbbf24',
      danger: '#f87171'
    },
    effects: {
      blur: 20,
      borderRadius: 20,
      shadowIntensity: 0.3
    }
  },
  purple: {
    name: '神秘紫',
    colors: {
      primary: '#4c1d95',
      secondary: '#6b21a8',
      accent: '#8b5cf6',
      success: '#10b981',
      warning: '#f59e0b',
      danger: '#ef4444'
    },
    effects: {
      blur: 25,
      borderRadius: 16,
      shadowIntensity: 0.4
    }
  }
}
```

---

## 📊 数据管理

### 1. 模拟数据配置

```typescript
// 模拟数据配置接口
interface MockDataConfig {
  // KPI数据配置
  kpi: {
    totalRange: [number, number]      // 总数范围
    onlineRate: [number, number]      // 在线率范围
    cleaningRate: [number, number]    // 清洁中比例范围
  }
  // 趋势数据配置
  trend: {
    daysRange: number[]               // 支持的天数范围
    dataVariance: number              // 数据波动幅度
    smoothness: number                // 曲线平滑度
  }
  // 污染雪橇配置
  contamination: {
    topCount: number                  // TOP污染雪橇数量
    scoreRange: [number, number]      // 评分范围
    severityThreshold: number         // 严重污染阈值
  }
}
```

### 2. 真实数据接入

```typescript
// API接口配置
interface ApiConfig {
  baseUrl: string
  endpoints: {
    kpiStats: string
    cleanDistribution: string
    topContaminated: string
    severeList: string
    statusTrend: string
    recentInspections: string
  }
  timeout: number
  retryCount: number
}

// 数据获取服务
class DashboardDataService {
  constructor(private config: ApiConfig) {}
  
  async getKpiStats(): Promise<ApiResponse<KpiStats>> {
    // 实现KPI数据获取逻辑，返回标准格式
    const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.kpiStats}`)
    const result = await response.json()
    
    // 确保返回格式为 {code, message, ok, data}
    return result
  }
  
  async getCleanDistribution(): Promise<ApiResponse<CleanDistribution[]>> {
    // 实现清洁度分布数据获取逻辑
    const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.cleanDistribution}`)
    return response.json()
  }
  
  async getStatusTrend(timeRange: number): Promise<ApiResponse<StatusTrend>> {
    // 实现状态趋势数据获取逻辑
    const response = await fetch(`${this.config.baseUrl}${this.config.endpoints.statusTrend}?timeRange=${timeRange}`)
    return response.json()
  }
}
```

### 3. 数据缓存策略

```typescript
// 缓存管理器
class DataCacheManager {
  private cache = new Map<string, CacheItem>()
  
  // 设置缓存
  set(key: string, data: any, ttl: number = 30000) {
    this.cache.set(key, {
      data,
      expireTime: Date.now() + ttl
    })
  }
  
  // 获取缓存
  get(key: string): any | null {
    const item = this.cache.get(key)
    if (!item) return null
    
    if (Date.now() > item.expireTime) {
      this.cache.delete(key)
      return null
    }
    
    return item.data
  }
  
  // 清除过期缓存
  cleanup() {
    const now = Date.now()
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expireTime) {
        this.cache.delete(key)
      }
    }
  }
}
```

### 4. 数据定期刷新方案

#### 4.1 刷新策略配置

```typescript
// 数据刷新配置接口
interface RefreshConfig {
  // 自动刷新配置
  auto: {
    enabled: boolean              // 是否启用自动刷新
    interval: number              // 刷新间隔（毫秒）
    onlyWhenVisible: boolean      // 仅在页面可见时刷新
    maxRetries: number            // 最大重试次数
  }
  // 手动刷新配置
  manual: {
    debounceDelay: number         // 防抖延迟（毫秒）
    showLoading: boolean          // 是否显示加载状态
    refreshButton: boolean        // 是否显示刷新按钮
  }
  // 分层刷新策略
  dataLayers: {
    kpi: {
      interval: number            // KPI数据刷新间隔
      priority: 'high' | 'medium' | 'low'
    }
    charts: {
      interval: number            // 图表数据刷新间隔
      priority: 'high' | 'medium' | 'low'
    }
    logs: {
      interval: number            // 日志数据刷新间隔
      priority: 'high' | 'medium' | 'low'
    }
  }
}

// 默认刷新配置
const defaultRefreshConfig: RefreshConfig = {
  auto: {
    enabled: true,
    interval: 30000,              // 30秒
    onlyWhenVisible: true,
    maxRetries: 3
  },
  manual: {
    debounceDelay: 1000,
    showLoading: true,
    refreshButton: true
  },
  dataLayers: {
    kpi: {
      interval: 30000,            // 30秒 - KPI数据高频更新
      priority: 'high'
    },
    charts: {
      interval: 60000,            // 1分钟 - 图表数据中频更新
      priority: 'medium'
    },
    logs: {
      interval: 120000,           // 2分钟 - 日志数据低频更新
      priority: 'low'
    }
  }
}
```

#### 4.2 刷新管理器实现

```typescript
// 数据刷新管理器
class DataRefreshManager {
  private timers = new Map<string, NodeJS.Timeout>()
  private cache: DataCacheManager
  private config: RefreshConfig
  private isVisible = true
  
  constructor(config: RefreshConfig, cache: DataCacheManager) {
    this.config = config
    this.cache = cache
    this.setupVisibilityListener()
  }
  
  // 启动自动刷新
  startAutoRefresh() {
    if (!this.config.auto.enabled) return
    
    // 启动分层刷新
    Object.entries(this.config.dataLayers).forEach(([layer, config]) => {
      this.startLayerRefresh(layer, config.interval, config.priority)
    })
  }
  
  // 启动特定层的刷新
  private startLayerRefresh(layer: string, interval: number, priority: string) {
    const timerId = setInterval(async () => {
      // 仅在页面可见时刷新
      if (this.config.auto.onlyWhenVisible && !this.isVisible) {
        return
      }
      
      try {
        await this.refreshLayer(layer)
        console.log(`✅ ${layer} 数据刷新成功`)
      } catch (error) {
        console.error(`❌ ${layer} 数据刷新失败:`, error)
        this.handleRefreshError(layer, error)
      }
    }, interval)
    
    this.timers.set(layer, timerId)
  }
  
  // 刷新特定数据层
  private async refreshLayer(layer: string) {
    const refreshFunctions = {
      kpi: () => this.refreshKpiData(),
      charts: () => this.refreshChartsData(), 
      logs: () => this.refreshLogsData()
    }
    
    const refreshFn = refreshFunctions[layer]
    if (refreshFn) {
      await refreshFn()
    }
  }
  
  // 刷新KPI数据
  private async refreshKpiData() {
    const newData = await api.getKpiStats()
    if (newData.ok) {
      this.cache.set('kpi', newData.data, this.config.dataLayers.kpi.interval)
      // 触发KPI更新事件
      this.emitRefreshEvent('kpi', newData.data)
    }
  }
  
  // 刷新图表数据
  private async refreshChartsData() {
    const [distribution, topContaminated, trend] = await Promise.all([
      api.getDistribution(),
      api.getTopContaminated(),
      api.getStatusTrend('30d')
    ])
    
    if (distribution.ok && topContaminated.ok && trend.ok) {
      this.cache.set('charts', {
        distribution: distribution.data,
        topContaminated: topContaminated.data,
        trend: trend.data
      }, this.config.dataLayers.charts.interval)
      
      this.emitRefreshEvent('charts', {
        distribution: distribution.data,
        topContaminated: topContaminated.data,
        trend: trend.data
      })
    }
  }
  
  // 刷新日志数据
  private async refreshLogsData() {
    const newData = await api.getRecentInspections()
    if (newData.ok) {
      this.cache.set('logs', newData.data, this.config.dataLayers.logs.interval)
      this.emitRefreshEvent('logs', newData.data)
    }
  }
  
  // 手动刷新所有数据
  async refreshAll(): Promise<void> {
    const refreshPromises = Object.keys(this.config.dataLayers).map(layer => 
      this.refreshLayer(layer)
    )
    
    try {
      await Promise.all(refreshPromises)
      console.log('🔄 全部数据刷新完成')
    } catch (error) {
      console.error('❌ 数据刷新失败:', error)
      throw error
    }
  }
  
  // 手动刷新特定数据
  async refreshSpecific(layers: string[]): Promise<void> {
    const refreshPromises = layers.map(layer => this.refreshLayer(layer))
    await Promise.all(refreshPromises)
  }
  
  // 处理刷新错误
  private handleRefreshError(layer: string, error: any) {
    // 实现重试逻辑
    const retryCount = this.getRetryCount(layer)
    if (retryCount < this.config.auto.maxRetries) {
      setTimeout(() => {
        this.refreshLayer(layer)
        this.incrementRetryCount(layer)
      }, 5000) // 5秒后重试
    } else {
      console.error(`💥 ${layer} 数据刷新达到最大重试次数，停止重试`)
      this.resetRetryCount(layer)
    }
  }
  
  // 页面可见性监听
  private setupVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden
      
      if (this.isVisible) {
        console.log('📱 页面变为可见，恢复数据刷新')
        // 页面重新可见时立即刷新一次
        this.refreshAll().catch(console.error)
      } else {
        console.log('💤 页面变为隐藏，暂停数据刷新')
      }
    })
  }
  
  // 发出刷新事件
  private emitRefreshEvent(layer: string, data: any) {
    const event = new CustomEvent('dashboard-data-refreshed', {
      detail: { layer, data, timestamp: Date.now() }
    })
    window.dispatchEvent(event)
  }
  
  // 停止所有定时器
  stopAllRefresh() {
    this.timers.forEach((timer, layer) => {
      clearInterval(timer)
      console.log(`⏹️ 停止 ${layer} 数据刷新`)
    })
    this.timers.clear()
  }
  
  // 重试计数管理
  private getRetryCount(layer: string): number {
    return parseInt(localStorage.getItem(`refresh_retry_${layer}`) || '0')
  }
  
  private incrementRetryCount(layer: string) {
    const count = this.getRetryCount(layer) + 1
    localStorage.setItem(`refresh_retry_${layer}`, count.toString())
  }
  
  private resetRetryCount(layer: string) {
    localStorage.removeItem(`refresh_retry_${layer}`)
  }
}
```

#### 4.3 组件中的刷新集成

```typescript
// 在Dashboard组件中使用刷新管理器
export default defineComponent({
  props: {
    autoRefresh: {
      type: Boolean,
      default: true
    },
    refreshInterval: {
      type: Number,
      default: 30000
    }
  },
  
  setup(props, { emit }) {
    const cache = new DataCacheManager()
    const refreshManager = ref<DataRefreshManager>()
    const isRefreshing = ref(false)
    
    // 初始化刷新管理器
    onMounted(() => {
      const config: RefreshConfig = {
        auto: {
          enabled: props.autoRefresh,
          interval: props.refreshInterval,
          onlyWhenVisible: true,
          maxRetries: 3
        },
        manual: {
          debounceDelay: 1000,
          showLoading: true,
          refreshButton: true
        },
        dataLayers: defaultRefreshConfig.dataLayers
      }
      
      refreshManager.value = new DataRefreshManager(config, cache)
      refreshManager.value.startAutoRefresh()
      
      // 监听刷新事件
      window.addEventListener('dashboard-data-refreshed', handleDataRefresh)
    })
    
    // 手动刷新方法
    const manualRefresh = debounce(async () => {
      if (!refreshManager.value || isRefreshing.value) return
      
      isRefreshing.value = true
      try {
        await refreshManager.value.refreshAll()
        ElMessage.success('数据刷新成功')
      } catch (error) {
        ElMessage.error('数据刷新失败，请稍后重试')
      } finally {
        isRefreshing.value = false
      }
    }, 1000)
    
    // 刷新特定数据
    const refreshSpecific = async (layers: string[]) => {
      if (!refreshManager.value) return
      
      try {
        await refreshManager.value.refreshSpecific(layers)
        ElMessage.success(`${layers.join(', ')} 数据刷新成功`)
      } catch (error) {
        ElMessage.error('数据刷新失败')
      }
    }
    
    // 处理数据刷新事件
    const handleDataRefresh = (event: CustomEvent) => {
      const { layer, data, timestamp } = event.detail
      
      // 根据数据层更新对应的响应式数据
      switch(layer) {
        case 'kpi':
          kpiStats.value = data
          break
        case 'charts':
          cleanDistribution.value = data.distribution
          topContaminated.value = data.topContaminated
          trendData.value = data.trend
          break
        case 'logs':
          recentInspections.value = data
          break
      }
      
      // 发出刷新完成事件
      emit('data-refreshed', { layer, data, timestamp })
    }
    
    // 组件卸载时清理
    onUnmounted(() => {
      refreshManager.value?.stopAllRefresh()
      window.removeEventListener('dashboard-data-refreshed', handleDataRefresh)
    })
    
    return {
      isRefreshing,
      manualRefresh,
      refreshSpecific
    }
  }
})
```

#### 4.4 刷新状态指示器

```vue
<template>
  <div class="dashboard-container">
    <!-- 刷新状态指示器 -->
    <div class="refresh-indicator" v-if="isRefreshing">
      <el-icon class="is-loading">
        <Loading />
      </el-icon>
      <span>数据更新中...</span>
    </div>
    
    <!-- 手动刷新按钮 -->
    <div class="refresh-controls">
      <el-button 
        :icon="Refresh"
        :loading="isRefreshing"
        @click="manualRefresh"
        type="primary"
        size="small"
      >
        刷新数据
      </el-button>
      
      <!-- 分层刷新按钮 -->
      <el-dropdown @command="refreshSpecific">
        <el-button size="small">
          分层刷新
          <el-icon><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="['kpi']">刷新KPI数据</el-dropdown-item>
            <el-dropdown-item command="['charts']">刷新图表数据</el-dropdown-item>
            <el-dropdown-item command="['logs']">刷新日志数据</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    
    <!-- 最后更新时间显示 -->
    <div class="last-update-time">
      最后更新：{{ formatTime(lastUpdateTime) }}
    </div>
  </div>
</template>

<style scoped>
.refresh-indicator {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 1000;
}

.refresh-controls {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
}

.last-update-time {
  position: absolute;
  bottom: 20px;
  right: 20px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}
</style>
```

#### 4.5 性能优化建议

```typescript
// 智能刷新策略
class SmartRefreshStrategy {
  // 根据数据变化频率调整刷新间隔
  static adjustRefreshInterval(layer: string, changeFrequency: number): number {
    const baseIntervals = {
      kpi: 30000,      // 30秒
      charts: 60000,   // 1分钟
      logs: 120000     // 2分钟
    }
    
    const baseInterval = baseIntervals[layer] || 60000
    
    // 变化频率高则缩短间隔，低则延长间隔
    if (changeFrequency > 0.8) {
      return Math.max(baseInterval * 0.5, 10000) // 最短10秒
    } else if (changeFrequency < 0.2) {
      return Math.min(baseInterval * 2, 300000)  // 最长5分钟
    }
    
    return baseInterval
  }
  
  // 网络状况自适应
  static adaptToNetworkCondition(navigator: any): RefreshConfig {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
    
    if (connection) {
      const { effectiveType, downlink } = connection
      
      // 根据网络状况调整刷新策略
      if (effectiveType === 'slow-2g' || downlink < 0.5) {
        return {
          auto: { enabled: true, interval: 120000, onlyWhenVisible: true, maxRetries: 2 },
          manual: { debounceDelay: 2000, showLoading: true, refreshButton: true },
          dataLayers: {
            kpi: { interval: 120000, priority: 'low' },
            charts: { interval: 180000, priority: 'low' },
            logs: { interval: 300000, priority: 'low' }
          }
        }
      } else if (effectiveType === '4g' && downlink > 2) {
        return {
          auto: { enabled: true, interval: 15000, onlyWhenVisible: true, maxRetries: 5 },
          manual: { debounceDelay: 500, showLoading: true, refreshButton: true },
          dataLayers: {
            kpi: { interval: 15000, priority: 'high' },
            charts: { interval: 30000, priority: 'high' },
            logs: { interval: 60000, priority: 'medium' }
          }
        }
      }
    }
    
    return defaultRefreshConfig
  }
}
```

---

## 🔧 高级配置

### 1. 图表配置

```typescript
// ECharts图表配置
interface ChartConfig {
  // 饼图配置
  pie: {
    radius: [string, string]         // 内外半径
    center: [string, string]         // 中心点位置
    colors: string[]                 // 颜色数组
    animation: boolean               // 是否启用动画
    animationDuration: number       // 动画持续时间
  }
  // 柱状图配置
  bar: {
    orientation: 'horizontal' | 'vertical'  // 方向
    borderRadius: number             // 圆角半径
    colors: string[]                 // 颜色配置
    grid: GridConfig                 // 网格配置
  }
  // 折线图配置
  line: {
    smooth: boolean                  // 是否平滑
    areaStyle: boolean               // 是否显示区域
    colors: string[]                 // 线条颜色
    symbol: string                   // 标记类型
    symbolSize: number               // 标记大小
  }
}

// 默认配置
const defaultChartConfig: ChartConfig = {
  pie: {
    radius: ['45%', '75%'],
    center: ['50%', '45%'],
    colors: ['#4ade80', '#fbbf24', '#f87171'],
    animation: true,
    animationDuration: 1000
  },
  bar: {
    orientation: 'horizontal',
    borderRadius: 8,
    colors: ['#60a5fa', '#3b82f6'],
    grid: {
      left: '5%',
      right: '8%',
      bottom: '8%',
      top: '5%',
      containLabel: true
    }
  },
  line: {
    smooth: true,
    areaStyle: true,
    colors: ['#4ade80', '#fbbf24', '#f87171'],
    symbol: 'circle',
    symbolSize: 8
  }
}
```

### 2. 动画配置

```typescript
// 动画配置接口
interface AnimationConfig {
  // 入场动画
  entrance: {
    enabled: boolean
    type: 'fadeInUp' | 'fadeInDown' | 'slideInLeft' | 'slideInRight'
    duration: number
    delay: number
    stagger: number                  // 错位延迟
  }
  // 数据更新动画
  dataUpdate: {
    enabled: boolean
    duration: number
    easing: string
  }
  // 交互动画
  interaction: {
    hover: {
      scale: number
      duration: number
    }
    click: {
      enabled: boolean
      feedback: 'pulse' | 'scale' | 'rotate'
    }
  }
}

// 应用动画配置
const applyAnimationConfig = (config: AnimationConfig) => {
  // 设置CSS动画变量
  document.documentElement.style.setProperty(
    '--animation-duration', 
    `${config.entrance.duration}ms`
  )
  document.documentElement.style.setProperty(
    '--animation-delay', 
    `${config.entrance.delay}ms`
  )
  document.documentElement.style.setProperty(
    '--stagger-delay', 
    `${config.entrance.stagger}ms`
  )
}
```

### 3. 响应式配置

```typescript
// 响应式断点配置
interface ResponsiveConfig {
  breakpoints: {
    xs: number      // 超小屏
    sm: number      // 小屏
    md: number      // 中屏
    lg: number      // 大屏
    xl: number      // 超大屏
  }
  layouts: {
    xs: LayoutConfig
    sm: LayoutConfig
    md: LayoutConfig
    lg: LayoutConfig
    xl: LayoutConfig
  }
}

interface LayoutConfig {
  grid: {
    statsColumns: number        // KPI卡片列数
    chartsColumns: number       // 图表列数
    gap: string                 // 间距
  }
  components: {
    header: {
      fontSize: string
      padding: string
    }
    cards: {
      minHeight: string
      padding: string
    }
  }
}
```

---

## 🔍 调试与测试

### 1. 开发模式调试

```typescript
// 开发模式配置
const isDevelopment = import.meta.env.DEV

if (isDevelopment) {
  // 启用调试日志
  window.dashboardDebug = {
    logDataUpdates: true,
    logChartEvents: true,
    logPerformance: true
  }
  
  // 添加调试面板
  const debugPanel = document.createElement('div')
  debugPanel.id = 'dashboard-debug-panel'
  debugPanel.innerHTML = `
    <h3>Dashboard Debug</h3>
    <button onclick="window.dashboardDebug.refreshData()">刷新数据</button>
    <button onclick="window.dashboardDebug.toggleAnimation()">切换动画</button>
    <button onclick="window.dashboardDebug.exportData()">导出数据</button>
  `
  document.body.appendChild(debugPanel)
}
```

### 2. 性能监控

```typescript
// 性能监控工具
class PerformanceMonitor {
  private metrics = new Map<string, number>()
  
  // 开始计时
  startTiming(key: string) {
    this.metrics.set(key, performance.now())
  }
  
  // 结束计时
  endTiming(key: string): number {
    const startTime = this.metrics.get(key)
    if (!startTime) return 0
    
    const duration = performance.now() - startTime
    console.log(`⏱️ ${key}: ${duration.toFixed(2)}ms`)
    return duration
  }
  
  // 内存使用情况
  getMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory
      return {
        used: Math.round(memory.usedJSHeapSize / 1048576),
        total: Math.round(memory.totalJSHeapSize / 1048576),
        limit: Math.round(memory.jsHeapSizeLimit / 1048576)
      }
    }
    return null
  }
}

// 使用示例
const monitor = new PerformanceMonitor()

// 监控数据加载时间
monitor.startTiming('data-load')
await loadDashboardData()
monitor.endTiming('data-load')

// 监控图表渲染时间
monitor.startTiming('chart-render')
initCharts()
monitor.endTiming('chart-render')
```

### 3. 单元测试

```typescript
// 测试工具配置
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SkidDashboard from '@/views/skid/dashboard/index.vue'

describe('SkidDashboard', () => {
  let wrapper: any
  
  beforeEach(() => {
    // 模拟ECharts
    vi.mock('echarts', () => ({
      init: vi.fn(() => ({
        setOption: vi.fn(),
        resize: vi.fn(),
        dispose: vi.fn()
      }))
    }))
    
    wrapper = mount(SkidDashboard)
  })
  
  it('应该正确渲染组件', () => {
    expect(wrapper.find('.dashboard-container').exists()).toBe(true)
    expect(wrapper.find('.header').exists()).toBe(true)
    expect(wrapper.find('.stats-row').exists()).toBe(true)
  })
  
  it('应该正确显示KPI数据', async () => {
    await wrapper.vm.$nextTick()
    
    const statCards = wrapper.findAll('.stat-card')
    expect(statCards).toHaveLength(4)
    
    const titles = statCards.map(card => 
      card.find('h3').text()
    )
    expect(titles).toContain('总雪橇数')
    expect(titles).toContain('在线数量')
  })
  
  it('应该正确处理时间范围切换', async () => {
    const button = wrapper.find('[data-testid="time-range-7d"]')
    await button.trigger('click')
    
    expect(wrapper.vm.trendTimeRange).toBe(7)
  })
})
```

---

## 🚨 错误处理

### 1. 通用错误处理

```typescript
// 错误处理类
class DashboardErrorHandler {
  // 处理API错误
  static handleApiError(error: any, context: string) {
    console.error(`🚨 API错误 [${context}]:`, error)
    
    // 根据错误类型显示不同提示
    if (error.code === 'NETWORK_ERROR') {
      ElMessage.error('网络连接失败，请检查网络设置')
    } else if (error.code === 'TIMEOUT') {
      ElMessage.error('请求超时，请稍后重试')
    } else {
      ElMessage.error('数据获取失败，请联系管理员')
    }
  }
  
  // 处理图表渲染错误
  static handleChartError(error: any, chartType: string) {
    console.error(`📊 图表错误 [${chartType}]:`, error)
    
    // 显示图表错误占位符
    const errorElement = document.createElement('div')
    errorElement.className = 'chart-error'
    errorElement.innerHTML = `
      <i class="el-icon-warning"></i>
      <span>图表加载失败</span>
    `
    
    return errorElement
  }
  
  // 处理数据格式错误
  static handleDataError(data: any, expectedFormat: string) {
    console.warn(`📋 数据格式警告 [期望: ${expectedFormat}]:`, data)
    
    // 返回默认数据结构
    return this.getDefaultData(expectedFormat)
  }
  
  // 获取默认数据
  private static getDefaultData(type: string) {
    const defaults = {
      kpi: {
        totalSkids: { value: 0 },
        onlineSkids: { value: 0 },
        cleaningSkids: { value: 0 },
        offlineSkids: { value: 0 }
      },
      distribution: [],
      trend: { dates: [], cleanData: [], mediumData: [], severeData: [] }
    }
    
    return defaults[type] || null
  }
}
```

### 2. 容错机制

```typescript
// 容错装饰器
function withErrorHandling(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value
  
  descriptor.value = async function (...args: any[]) {
    try {
      return await originalMethod.apply(this, args)
    } catch (error) {
      DashboardErrorHandler.handleApiError(error, propertyKey)
      return null
    }
  }
  
  return descriptor
}

// 使用示例
class DashboardService {
  @withErrorHandling
  async loadKpiData() {
    const response = await fetch('/api/kpi')
    return response.json()
  }
  
  @withErrorHandling
  async loadChartData(chartType: string) {
    const response = await fetch(`/api/charts/${chartType}`)
    return response.json()
  }
}
```

---

## 📚 最佳实践

### 1. 性能优化

```typescript
// 1. 使用计算属性缓存复杂计算
const formattedKpiData = computed(() => {
  return kpiStats.value.map(stat => ({
    ...stat,
    formattedValue: stat.value.toLocaleString()
  }))
})

// 2. 防抖处理窗口大小变化
const debouncedResize = debounce(() => {
  charts.forEach(chart => chart?.resize())
}, 300)

window.addEventListener('resize', debouncedResize)

// 3. 使用requestAnimationFrame优化动画
const smoothUpdateValue = (target: Ref<number>, newValue: number) => {
  const startValue = target.value
  const duration = 1000
  const startTime = performance.now()
  
  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    target.value = startValue + (newValue - startValue) * progress
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  
  requestAnimationFrame(animate)
}
```

### 2. 代码组织

```typescript
// 使用组合式函数拆分逻辑
// composables/useDashboardData.ts
export function useDashboardData() {
  const kpiData = ref<KpiStats>()
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  const fetchData = async () => {
    loading.value = true
    error.value = null
    
    try {
      kpiData.value = await api.getKpiStats()
    } catch (err) {
      error.value = '数据获取失败'
    } finally {
      loading.value = false
    }
  }
  
  return {
    kpiData: readonly(kpiData),
    loading: readonly(loading),
    error: readonly(error),
    fetchData
  }
}

// composables/useDashboardCharts.ts
export function useDashboardCharts() {
  const chartRefs = ref<Record<string, HTMLElement>>({})
  const chartInstances = ref<Record<string, echarts.ECharts>>({})
  
  const initChart = (key: string, options: any) => {
    const element = chartRefs.value[key]
    if (!element) return
    
    const chart = echarts.init(element)
    chart.setOption(options)
    chartInstances.value[key] = chart
  }
  
  const updateChart = (key: string, options: any) => {
    const chart = chartInstances.value[key]
    chart?.setOption(options, true)
  }
  
  return {
    chartRefs,
    initChart,
    updateChart
  }
}
```

### 3. 类型安全

```typescript
// 完整的类型定义
export interface DashboardData {
  kpi: KpiStats
  distribution: CleanDistribution[]
  topContaminated: ContaminatedSkid[]
  trend: TrendData
  recentInspections: InspectionRecord[]
}

export interface KpiStats {
  totalSkids: KpiItem
  onlineSkids: KpiItem
  cleaningSkids: KpiItem
  offlineSkids: KpiItem
}

export interface KpiItem {
  value: number
}

// 使用泛型提高复用性
export interface ApiResponse<T> {
  code: number
  message: string
  ok: boolean
  data: T
}

// API函数类型安全
export const api = {
  getKpiStats(): Promise<ApiResponse<KpiStats>> {
    return fetch('/api/skid/dashboard/kpi-stats').then(res => res.json())
  },
  
  getDistribution(): Promise<ApiResponse<CleanDistribution[]>> {
    return fetch('/api/skid/dashboard/clean-status-distribution').then(res => res.json())
  },
  
  getTopContaminated(): Promise<ApiResponse<ContaminatedSkid[]>> {
    return fetch('/api/skid/dashboard/top-contaminated').then(res => res.json())
  },
  
  getStatusTrend(timeRange: string): Promise<ApiResponse<TrendData>> {
    return fetch(`/api/skid/dashboard/status-trend?timeRange=${timeRange}`).then(res => res.json())
  }
}
```

---

## 📞 技术支持

### 常见问题解答

**Q: 图表不显示怎么办？**  
A: 检查ECharts是否正确导入，确保DOM元素已渲染完成再初始化图表。

**Q: 数据更新不及时？**  
A: 检查定时器设置和网络连接，可以手动调用刷新方法测试。

**Q: 移动端显示异常？**  
A: 检查CSS媒体查询断点，确保响应式布局配置正确。

**Q: 内存占用过高？**  
A: 检查定时器和事件监听器是否正确清理，避免内存泄漏。

### 联系方式

- **技术支持**: development@svw.com
- **Bug反馈**: bugs@svw.com  
- **功能建议**: features@svw.com
- **文档反馈**: docs@svw.com

---

*本指南最后更新时间：2025年8月19日 20:19（已移除KPI趋势显示，统一API响应格式）*