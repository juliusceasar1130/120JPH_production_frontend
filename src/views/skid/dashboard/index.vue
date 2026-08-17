<!--
* 修改时间：2025年8月19日 20:19  
* 主要内容：调整最近检测记录表格字体大小
* 修改内容：
*   1. 为最近检测记录表格添加专用样式类 recent-inspections-table
*   2. 将表格内所有文字字体大小从12px增加到16px（增大2号）
*   3. 包括表头、单元格内容、高亮值等所有文字内容
*   4. 之前修改：调整头部布局，雪橇一览表按钮和当前时间位置对换
-->
<template>
  <div class="dashboard-container">
    <!-- 头部 -->
    <div class="header">
      <el-button class="overview-btn" @click="goToOverview" type="primary">
        <el-icon><List /></el-icon>
        雪橇一览表
      </el-button>
      <h1>Skid 清洁度监控看板</h1>
      <div class="time" id="real-time-clock">{{ currentTime }}</div>
    </div>

    <!-- KPI指标卡片 -->
    <div class="stats-row">
      <div
        class="stat-card"
        :class="{ 'clickable-kpi': stat.title !== '总雪橇数' }"
        v-for="(stat, index) in kpiStats"
        :key="index"
        @click="
          stat.title !== '总雪橇数' ? handleKpiCardClick(stat, index) : null
        "
        :title="stat.title !== '总雪橇数' ? '点击查看详细列表' : ''"
      >
        <h3>{{ stat.title }}</h3>
        <div class="value">{{ stat.value }}</div>
        <div v-if="stat.title !== '总雪橇数'" class="click-indicator">
          点击查看详情
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-row">
      <!-- 清洁度状态分布饼图 -->
      <div class="chart-card">
        <div class="chart-title-container">
          <h3 class="chart-title">
            🧽 清洁度状态分布
            <span class="click-hint">点击查看详情</span>
          </h3>
        </div>
        <div
          ref="cleanStatusPieRef"
          class="chart-container"
          data-clickable="true"
          title="点击饼图查看对应清洁度的雪橇列表"
        ></div>
      </div>

      <!-- TOP 10 污染雪橇柱状图 -->
      <div class="chart-card">
        <div class="chart-title-container">
          <h3 class="chart-title">⚠️ TOP 10 污染（综合评分）</h3>
        </div>
        <div
          ref="topContaminatedBarRef"
          class="chart-container"
          data-clickable="true"
          title="点击柱子查看详细历史记录"
        ></div>
      </div>

      <!-- 严重污染雪橇列表 -->
      <div class="chart-card table-card">
        <div class="chart-title-container">
          <h3 class="chart-title">
            🚨 TOP 10 污染（严重等级）
            <span class="click-hint">点击查看详情</span>
          </h3>
        </div>
        <div class="chart-container">
          <el-table
            :data="severeSkids"
            style="width: 100%"
            :show-header="true"
            size="small"
            class="severe-pollution-table clickable-table"
            @row-click="handleSevereRowClick"
          >
            <el-table-column
              prop="skidId"
              label="雪橇编号"
              width="100"
              align="center"
            >
              <template #default="scope">
                <span class="highlight-value">{{ scope.row.skidId }}</span>
              </template>
            </el-table-column>
            <el-table-column
              prop="score"
              label="综合评分"
              width="100"
              align="center"
            >
              <template #default="scope">
                <span class="highlight-value">{{ scope.row.score }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="检测时间" align="center">
              <template #default="scope">
                <span style="font-size: 16px">{{ scope.row.time }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 趋势图 -->
    <div class="chart-card full-width-card">
      <div class="chart-title-container">
        <h3 class="chart-title">📈 每日检测统计趋势</h3>
        <div class="time-range-toggle">
          <el-button
            :type="trendTimeRange === 7 ? 'primary' : 'default'"
            size="small"
            @click="updateTrendChart(7)"
          >
            最近7天
          </el-button>
          <el-button
            :type="trendTimeRange === 30 ? 'primary' : 'default'"
            size="small"
            @click="updateTrendChart(30)"
          >
            最近30天
          </el-button>
        </div>
      </div>
      <div ref="inspectionTrendLineRef" class="chart-container"></div>
    </div>

    <!-- 最近检测记录表格 -->
    <div class="chart-card full-width-card table-card">
      <div class="chart-title-container">
        <h3 class="chart-title">
          🔍 最近检测记录
          <span class="click-hint">点击查看详情</span>
        </h3>
      </div>
      <div class="chart-container" style="max-height: 350px">
        <el-table
          :data="recentSkids"
          style="width: 100%"
          :show-header="true"
          size="small"
          class="recent-inspections-table clickable-table"
          @row-click="handleRecentRowClick"
        >
          <el-table-column
            prop="skidId"
            label="雪橇编号"
            width="120"
            align="center"
          >
            <template #default="scope">
              <span class="highlight-value">{{ scope.row.skidId }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="score"
            label="综合评分"
            width="120"
            align="center"
          >
            <template #default="scope">
              <span class="highlight-value">{{ scope.row.score }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="cleanStatus"
            label="清洁度状态"
            width="120"
            align="center"
          >
            <template #default="scope">
              <span
                class="status-badge"
                :class="{
                  'status-clean': scope.row.cleanStatus === 'C',
                  'status-medium': scope.row.cleanStatus === 'M',
                  'status-severe': scope.row.cleanStatus === 'S',
                }"
              >
                {{
                  scope.row.cleanStatus === 'C'
                    ? '干净 (C)'
                    : scope.row.cleanStatus === 'M'
                      ? '中度 (M)'
                      : scope.row.cleanStatus === 'S'
                        ? '严重 (S)'
                        : '未知'
                }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="检测时间" align="center">
            <template #default="scope">
              <span style="font-size: 16px">{{ scope.row.time }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { List } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import {
  getDashboardKpiStats,
  getDashboardStatusTrend,
  getDashboardAllData,
} from '@/api/skid_api'

// 定义类型接口
interface KpiStat {
  title: string
  value: number
}

interface SkidRecord {
  skidId: string
  score: string
  cleanStatus: 'C' | 'M' | 'S'
  time: string
}

interface CleanStatusData {
  value: number
  name: string
}

interface TopContaminatedData {
  skidId: string
  score: number
}

const router = useRouter()
const currentTime = ref('')
const trendTimeRange = ref(30)

// 加载状态
const loading = ref(false)
const dataLoaded = ref(false)

// 图表引用
const cleanStatusPieRef = ref<HTMLElement>()
const topContaminatedBarRef = ref<HTMLElement>()
const inspectionTrendLineRef = ref<HTMLElement>()

// 图表实例
let cleanStatusPie: echarts.ECharts | null = null
let topContaminatedBar: echarts.ECharts | null = null
let inspectionTrendLine: echarts.ECharts | null = null

// KPI数据
const kpiStats = reactive<KpiStat[]>([
  { title: '总雪橇数', value: 0 },
  { title: '在线数量', value: 0 },
  { title: '清洁中数量', value: 0 },
  { title: '离线数量', value: 0 },
])

// 响应式数据
const cleanStatusData = reactive<CleanStatusData[]>([])
const topContaminatedData = reactive<TopContaminatedData[]>([])
const severeSkids = reactive<SkidRecord[]>([])
const recentSkids = reactive<SkidRecord[]>([])
const trendData = reactive({
  dates: [] as string[],
  cleanData: [] as number[],
  mediumData: [] as number[],
  severeData: [] as number[],
})

// API调用函数
const loadDashboardData = async () => {
  try {
    loading.value = true

    // 获取所有数据
    const response = await getDashboardAllData({
      modules: [
        'kpi',
        'distribution',
        'topContaminated',
        'severeList',
        'trend',
        'recentInspections',
      ],
      trendTimeRange: trendTimeRange.value === 30 ? '30d' : '7d',
    })

    if (response.ok && response.data) {
      const data = response.data

      // 更新KPI数据
      if (data.kpi) {
        kpiStats[0].value = data.kpi.totalSkids.value
        kpiStats[1].value = data.kpi.onlineSkids.value
        kpiStats[2].value = data.kpi.cleaningSkids.value
        kpiStats[3].value = data.kpi.offlineSkids.value
      }

      // 更新清洁度分布数据
      if (data.distribution) {
        cleanStatusData.splice(
          0,
          cleanStatusData.length,
          ...data.distribution.distribution.map((item) => ({
            value: item.count,
            name: item.statusName,
          })),
        )
      }

      // 更新TOP污染雪橇数据
      if (data.topContaminated) {
        topContaminatedData.splice(
          0,
          topContaminatedData.length,
          ...data.topContaminated.topContaminated.map((item) => ({
            skidId: item.skidId,
            score: item.contaminationScore,
          })),
        )
      }

      // 更新严重污染雪橇数据
      if (data.severeList) {
        severeSkids.splice(
          0,
          severeSkids.length,
          ...data.severeList.severeList.map((item) => ({
            skidId: item.skidId,
            score: item.contaminationScore.toFixed(3),
            cleanStatus: item.cleanStatus,
            time: new Date(item.inspectionTime).toLocaleString('zh-CN', {
              hour12: false,
            }),
          })),
        )
      }

      // 更新趋势数据
      if (data.trend) {
        trendData.dates.splice(
          0,
          trendData.dates.length,
          ...data.trend.trendData.dates,
        )
        trendData.cleanData.splice(
          0,
          trendData.cleanData.length,
          ...data.trend.trendData.cleanData,
        )
        trendData.mediumData.splice(
          0,
          trendData.mediumData.length,
          ...data.trend.trendData.mediumData,
        )
        trendData.severeData.splice(
          0,
          trendData.severeData.length,
          ...data.trend.trendData.severeData,
        )
      }

      // 更新最近检测记录
      if (data.recentInspections) {
        recentSkids.splice(
          0,
          recentSkids.length,
          ...data.recentInspections.recentInspections.map((item) => ({
            skidId: item.skidId,
            score: item.contaminationScore.toFixed(3),
            cleanStatus: item.cleanStatus,
            time: new Date(item.inspectionTime).toLocaleString('zh-CN', {
              hour12: false,
            }),
          })),
        )
      }

      dataLoaded.value = true
    } else {
      ElMessage.error(response.message || '获取看板数据失败')
    }
  } catch (error) {
    console.error('加载看板数据失败:', error)
    ElMessage.error('加载看板数据失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 单独加载KPI数据
const loadKpiData = async () => {
  try {
    const response = await getDashboardKpiStats({ refresh: true })

    if (response.ok && response.data) {
      kpiStats[0].value = response.data.totalSkids.value
      kpiStats[1].value = response.data.onlineSkids.value
      kpiStats[2].value = response.data.cleaningSkids.value
      kpiStats[3].value = response.data.offlineSkids.value
    }
  } catch (error) {
    console.error('加载KPI数据失败:', error)
  }
}

// 加载趋势数据
const loadTrendData = async (days: number) => {
  try {
    const response = await getDashboardStatusTrend({
      timeRange: days === 30 ? '30d' : '7d',
      granularity: 'day',
    })

    if (response.ok && response.data) {
      const data = response.data.trendData
      trendData.dates.splice(0, trendData.dates.length, ...data.dates)
      trendData.cleanData.splice(
        0,
        trendData.cleanData.length,
        ...data.cleanData,
      )
      trendData.mediumData.splice(
        0,
        trendData.mediumData.length,
        ...data.mediumData,
      )
      trendData.severeData.splice(
        0,
        trendData.severeData.length,
        ...data.severeData,
      )
    }
  } catch (error) {
    console.error('加载趋势数据失败:', error)
  }
}

// 实时时钟更新
const updateClock = () => {
  currentTime.value = new Date().toLocaleString('zh-CN', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// 初始化图表
const initCharts = () => {
  if (
    cleanStatusPieRef.value &&
    topContaminatedBarRef.value &&
    inspectionTrendLineRef.value
  ) {
    cleanStatusPie = echarts.init(cleanStatusPieRef.value)
    topContaminatedBar = echarts.init(topContaminatedBarRef.value)
    inspectionTrendLine = echarts.init(inspectionTrendLineRef.value)

    // 初始化图表时检查数据是否已加载
    if (dataLoaded.value) {
      initPieChart()
      initBarChart()
      initTrendChart()
    }
  }
}

// 重新渲染所有图表
const refreshCharts = () => {
  if (dataLoaded.value) {
    initPieChart()
    initBarChart()
    initTrendChart()
  }
}

// 初始化饼图
const initPieChart = () => {
  if (!cleanStatusPie || cleanStatusData.length === 0) return

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: function (params: any) {
        return `${params.seriesName}<br/>${params.name}: ${params.value} (${params.percent}%)<br/><span style="color: #60a5fa;">点击查看详细列表</span>`
      },
      textStyle: { fontSize: 16 },
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      left: 'center',
      textStyle: { color: '#ffffff', fontSize: 16 },
      formatter: (name: string) => {
        const item = cleanStatusData.find((d) => d.name === name)
        return `${name} | ${item?.value || 0}`
      },
    },
    series: [
      {
        name: '清洁度状态',
        type: 'pie',
        radius: ['45%', '75%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 2,
        },
        label: { show: false },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold',
            color: '#ffffff',
          },
          scale: true,
          scaleSize: 5,
        },
        labelLine: { show: false },
        data: cleanStatusData.map((item, index) => ({
          ...item,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color:
                  index === 0 ? '#4ade80' : index === 1 ? '#fbbf24' : '#f87171',
              },
              {
                offset: 1,
                color:
                  index === 0 ? '#22c55e' : index === 1 ? '#f59e0b' : '#ef4444',
              },
            ]),
          },
        })),
      },
    ],
  }

  cleanStatusPie.setOption(option)

  // 添加饼图点击事件监听
  cleanStatusPie.off('click')
  cleanStatusPie.on('click', handlePieClick)
}

// 初始化柱状图
const initBarChart = () => {
  if (!topContaminatedBar || topContaminatedData.length === 0) return

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      textStyle: { fontSize: 16 },
      formatter: function (params: any) {
        const data = params[0]
        return `${data.name}<br/>污染度评分: ${data.value}<br/><span style="color: #60a5fa;">点击查看详细历史</span>`
      },
    },
    grid: {
      left: '5%',
      right: '8%',
      bottom: '8%',
      top: '5%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      boundaryGap: [0, 0.01],
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 14 },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
    yAxis: {
      type: 'category',
      data: topContaminatedData.map((d) => d.skidId).reverse(),
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.9)', fontSize: 14 },
    },
    series: [
      {
        name: '污染度评分',
        type: 'bar',
        data: topContaminatedData.map((d) => d.score).reverse(),
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: '#60a5fa' },
            { offset: 1, color: '#3b82f6' },
          ]),
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
              { offset: 0, color: '#93c5fd' },
              { offset: 1, color: '#60a5fa' },
            ]),
          },
        },
      },
    ],
  }

  topContaminatedBar.setOption(option)

  // 添加点击事件监听
  topContaminatedBar.off('click')
  topContaminatedBar.on('click', handleBarClick)
}

// 初始化/更新趋势图
const initTrendChart = () => {
  if (!inspectionTrendLine || trendData.dates.length === 0) return

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: ['干净', '中度', '严重'],
      bottom: 5,
      textStyle: { color: '#ffffff' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '12%',
      top: '8%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.dates,
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
    },
    yAxis: {
      type: 'value',
      name: '数量',
      nameTextStyle: { color: '#ffffff' },
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.3)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
    series: [
      {
        name: '干净',
        type: 'line',
        smooth: true,
        data: trendData.cleanData,
        lineStyle: { width: 3, color: '#4ade80' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(74, 222, 128, 0.3)' },
            { offset: 1, color: 'rgba(74, 222, 128, 0.1)' },
          ]),
        },
      },
      {
        name: '中度',
        type: 'line',
        smooth: true,
        data: trendData.mediumData,
        lineStyle: { width: 3, color: '#fbbf24' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(251, 191, 36, 0.3)' },
            { offset: 1, color: 'rgba(251, 191, 36, 0.1)' },
          ]),
        },
      },
      {
        name: '严重',
        type: 'line',
        smooth: true,
        data: trendData.severeData,
        lineStyle: { width: 3, color: '#f87171' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(248, 113, 113, 0.3)' },
            { offset: 1, color: 'rgba(248, 113, 113, 0.1)' },
          ]),
        },
      },
    ],
  }

  inspectionTrendLine.setOption(option, true)
}

// 更新趋势图
const updateTrendChart = async (days: number) => {
  trendTimeRange.value = days
  await loadTrendData(days)
  initTrendChart()
}

// 跳转到雪橇一览表
const goToOverview = () => {
  router.push('/skid/home')
}

// 处理KPI卡片点击事件
const handleKpiCardClick = (stat: KpiStat, index: number) => {
  // 根据卡片标题和索引判断跳转的筛选条件
  let onlineStatus = ''

  switch (stat.title) {
    case '在线数量':
      onlineStatus = 'online'
      break
    case '清洁中数量':
      onlineStatus = 'cleaning'
      break
    case '离线数量':
      onlineStatus = 'offline'
      break
    case '总雪橇数':
      // 总雪橇数不设置状态筛选，显示全部
      onlineStatus = ''
      break
    default:
      onlineStatus = ''
  }

  // 跳转到雪橇一览表页面，并传递筛选参数
  router.push({
    path: '/skid/home',
    query: {
      onlineStatus: onlineStatus,
      autoFilter: 'true', // 标识这是自动筛选
    },
  })
}

// 跳转到雪橇检测历史页面
const goToHistoryPage = (skidId: string) => {
  router.push({
    path: '/skid/history-clean',
    query: { skidId },
  })
}

// 处理清洁度状态分布饼图点击事件
const handlePieClick = (params: any) => {
  if (params.componentType === 'series' && params.seriesType === 'pie') {
    const statusName = params.name
    let cleanStatus = ''

    // 根据statusName映射到对应的cleanStatus代码
    // 常见的映射关系：干净->C, 中度->M, 严重->S
    switch (statusName) {
      case '干净':
      case 'Clean':
      case 'C':
        cleanStatus = 'C'
        break
      case '中度':
      case 'Medium':
      case 'M':
        cleanStatus = 'M'
        break
      case '严重':
      case 'Severe':
      case 'S':
        cleanStatus = 'S'
        break
      default:
        // 如果匹配不到，尝试查找对应的数据项
        const dataItem = cleanStatusData.find(
          (item) => item.name === statusName,
        )
        if (dataItem) {
          // 假设API返回的数据中也有status字段，优先使用
          // 否则根据statusName进行更灵活的匹配
          cleanStatus = statusName.includes('C')
            ? 'C'
            : statusName.includes('M')
              ? 'M'
              : statusName.includes('S')
                ? 'S'
                : ''
        }
    }

    if (cleanStatus) {
      // 跳转到雪橇一览表页面，并传递清洁度状态筛选参数
      router.push({
        path: '/skid/home',
        query: {
          cleanStatus: cleanStatus,
          autoFilter: 'true', // 标识这是自动筛选
        },
      })
    }
  }
}

// 处理柱状图点击事件
const handleBarClick = (params: any) => {
  if (params.componentType === 'series' && params.seriesType === 'bar') {
    const skidId =
      topContaminatedData[topContaminatedData.length - 1 - params.dataIndex]
        ?.skidId
    if (skidId) {
      goToHistoryPage(skidId)
    }
  }
}

// 处理严重污染表格行点击
const handleSevereRowClick = (row: SkidRecord) => {
  goToHistoryPage(row.skidId)
}

// 处理最近检测记录表格行点击
const handleRecentRowClick = (row: SkidRecord) => {
  goToHistoryPage(row.skidId)
}

// 窗口大小变化处理
const handleResize = () => {
  cleanStatusPie?.resize()
  topContaminatedBar?.resize()
  inspectionTrendLine?.resize()
}

// 数据自动刷新
const startDataRefresh = () => {
  // KPI数据每30秒刷新
  setInterval(async () => {
    await loadKpiData()
  }, 30000)

  // 趋势数据每5分钟刷新
  setInterval(async () => {
    await loadTrendData(trendTimeRange.value)
    initTrendChart()
  }, 300000)

  // 其他数据每2分钟刷新
  setInterval(async () => {
    await loadDashboardData()
    refreshCharts()
  }, 120000)
}

// 组件挂载
onMounted(async () => {
  updateClock()
  setInterval(updateClock, 1000)

  // 加载初始数据
  await loadDashboardData()

  nextTick(() => {
    initCharts()
    window.addEventListener('resize', handleResize)
    startDataRefresh()
  })
})

// 组件卸载
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  cleanStatusPie?.dispose()
  topContaminatedBar?.dispose()
  inspectionTrendLine?.dispose()
})
</script>

<style>
/* 全局样式，确保蓝色科技风格正确显示 */
body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* 确保容器占满整个视口 */
.app-main {
  background: transparent !important;
  padding: 0 !important;
}

.layout-container .main {
  background: transparent !important;
  padding: 0 !important;
}

/* 覆盖Element Plus默认样式 */
.el-main {
  background: transparent !important;
  padding: 0 !important;
}

/* 确保页面容器样式 */
.main-container {
  background: transparent !important;
  padding: 0 !important;
}
</style>

<style scoped>
/* CSS变量定义 */
.dashboard-container {
  --primary-blue: #1e3c72;
  --secondary-blue: #2a5298;
  --accent-blue: #3b82f6;
  --light-blue: #60a5fa;
  --success-green: #4ade80;
  --warning-yellow: #fbbf24;
  --danger-red: #f87171;
  --text-white: #ffffff;
  --text-light: rgba(255, 255, 255, 0.9);
  --text-muted: rgba(255, 255, 255, 0.7);
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);

  /* 主容器样式 */
  background: linear-gradient(
    135deg,
    var(--primary-blue) 0%,
    var(--secondary-blue) 100%
  ) !important;
  min-height: 100vh !important;
  width: calc(100% + 40px) !important;
  margin: -20px -20px -20px -20px !important;
  padding: 20px !important;
  color: var(--text-white) !important;
  position: relative;
  overflow-x: hidden;
}

/* 静态背景网格效果 */
.dashboard-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="0.5"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
  pointer-events: none;
  z-index: 0;
}

/* 头部样式 */
.header {
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  padding: 25px 35px;
  text-align: center;
  margin-bottom: 30px;
  position: relative;
  overflow: hidden;
  z-index: 10;
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(
    90deg,
    var(--light-blue),
    var(--accent-blue),
    #1d4ed8
  );
}

.header h1 {
  font-size: 2.8rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--text-white), var(--light-blue));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

.header h1::before {
  content: '⚡';
  font-size: 36px;
  color: var(--warning-yellow);
  -webkit-text-fill-color: var(--warning-yellow);
}

.header .time {
  position: absolute;
  top: 30px;
  left: 35px;
  font-size: 1.2rem;
  color: var(--text-muted);
  background: var(--glass-bg);
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid var(--glass-border);
}

.header .overview-btn {
  position: absolute !important;
  top: 30px;
  right: 35px;
  background: var(--accent-blue) !important;
  color: var(--text-white) !important;
  border: none !important;
  padding: 10px 20px !important;
  border-radius: 12px !important;
  font-size: 1rem !important;
  font-weight: 500 !important;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3) !important;
}

.header .overview-btn:hover {
  background: var(--light-blue) !important;
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4) !important;
}

/* KPI卡片网格 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 30px;
}

.stat-card {
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  padding: 30px;
  text-align: center;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  animation: fadeInUp 0.6s ease forwards;
  z-index: 10;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, var(--success-green), var(--accent-blue));
}

.stat-card h3 {
  margin: 0 0 15px 0;
  font-size: 1.1rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 500;
}

.stat-card .value {
  font-size: 3.2rem;
  font-weight: 700;
  color: var(--text-white);
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* 可点击KPI卡片样式 */
.clickable-kpi {
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  position: relative;
}

.clickable-kpi:hover {
  transform: translateY(-3px) scale(1.02) !important;
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4) !important;
  background: rgba(255, 255, 255, 0.15) !important;
}

.clickable-kpi:hover::before {
  background: linear-gradient(
    90deg,
    var(--accent-blue),
    var(--light-blue)
  ) !important;
}

.clickable-kpi:active {
  transform: translateY(-1px) scale(1.01) !important;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3) !important;
}

/* 点击指示器样式 */
.click-indicator {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.75rem;
  color: var(--light-blue);
  opacity: 0;
  transition: opacity 0.3s ease;
  background: rgba(96, 165, 250, 0.2);
  padding: 2px 8px;
  border-radius: 10px;
  border: 1px solid rgba(96, 165, 250, 0.4);
  white-space: nowrap;
}

.clickable-kpi:hover .click-indicator {
  opacity: 1;
}

/* 图表区域 */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 1.2fr 1.3fr;
  gap: 24px;
  margin-bottom: 30px;
}

.chart-card {
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  padding: 25px;
  animation: fadeInUp 0.6s ease forwards;
  z-index: 10;
  position: relative;
}

.chart-title-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid var(--glass-border);
}

.chart-title {
  font-size: 1.3rem;
  color: var(--text-white);
  font-weight: 600;
  margin: 0;
}

.chart-container {
  width: 100%;
  height: 320px;
}

/* 时间范围切换按钮 */
.time-range-toggle {
  display: flex;
  gap: 8px;
}

/* 全宽卡片 */
.full-width-card {
  grid-column: 1 / -1;
  margin-bottom: 30px;
}

.full-width-card .chart-container {
  height: 380px;
}

/* 表格样式 */
.table-card .chart-container {
  height: auto;
  max-height: 300px;
  overflow-y: auto;
}

/* 状态徽章 */
.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-align: center;
  display: inline-block;
  min-width: 70px;
  border: 1px solid transparent;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-clean {
  background: linear-gradient(135deg, var(--success-green), #22c55e);
  color: white;
  border-color: rgba(74, 222, 128, 0.3);
  box-shadow: 0 2px 8px rgba(74, 222, 128, 0.3);
}

.status-medium {
  background: linear-gradient(135deg, var(--warning-yellow), #f59e0b);
  color: #1f2937;
  border-color: rgba(251, 191, 36, 0.3);
  box-shadow: 0 2px 8px rgba(251, 191, 36, 0.3);
}

.status-severe {
  background: linear-gradient(135deg, var(--danger-red), #ef4444);
  color: white;
  border-color: rgba(248, 113, 113, 0.3);
  box-shadow: 0 2px 8px rgba(248, 113, 113, 0.3);
}

/* 数据高亮 */
.highlight-value {
  color: var(--light-blue);
  font-weight: 600;
}

/* 严重污染表格字体大小 */
.severe-pollution-table .highlight-value {
  font-size: 16px;
}

:deep(.severe-pollution-table .el-table th.el-table__cell) {
  font-size: 16px !important;
}

:deep(.severe-pollution-table .el-table td.el-table__cell) {
  font-size: 16px !important;
}

/* 最近检测记录表格字体大小 */
.recent-inspections-table .highlight-value {
  font-size: 16px;
}

:deep(.recent-inspections-table .el-table th.el-table__cell) {
  font-size: 16px !important;
}

:deep(.recent-inspections-table .el-table td.el-table__cell) {
  font-size: 16px !important;
}

/* 响应式设计 */
@media (max-width: 1400px) {
  .charts-row {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 15px;
  }

  .header h1 {
    font-size: 2.2rem;
  }

  .header .time {
    position: static;
    margin-top: 15px;
    display: inline-block;
  }

  .stats-row {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .charts-row {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .stat-card .value {
    font-size: 2.5rem;
  }
}

/* 加载动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 为不同的卡片添加延迟动画 */
.stat-card:nth-child(1) {
  animation-delay: 0.1s;
}
.stat-card:nth-child(2) {
  animation-delay: 0.2s;
}
.stat-card:nth-child(3) {
  animation-delay: 0.3s;
}
.stat-card:nth-child(4) {
  animation-delay: 0.4s;
}

.chart-card:nth-child(1) {
  animation-delay: 0.5s;
}
.chart-card:nth-child(2) {
  animation-delay: 0.6s;
}
.chart-card:nth-child(3) {
  animation-delay: 0.7s;
}

/* Element Plus 表格样式覆盖 */
:deep(.el-table) {
  background: transparent !important;
  color: var(--text-light) !important;
}

:deep(.el-table th.el-table__cell) {
  background: rgba(255, 255, 255, 0.1) !important;
  color: var(--text-white) !important;
  border-bottom: 1px solid var(--glass-border) !important;
}

:deep(.el-table td.el-table__cell) {
  background: transparent !important;
  color: var(--text-light) !important;
  border-bottom: 1px solid var(--glass-border) !important;
}

:deep(.el-table tr) {
  background: transparent !important;
}

:deep(.el-table tr:hover > td) {
  background: rgba(255, 255, 255, 0.05) !important;
}

/* 可点击表格样式 */
:deep(.clickable-table .el-table__row) {
  cursor: pointer !important;
  transition: all 0.3s ease !important;
}

:deep(.clickable-table .el-table__row:hover) {
  background: rgba(59, 130, 246, 0.2) !important;
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3) !important;
}

:deep(.clickable-table .el-table__row:hover > td) {
  background: transparent !important;
  color: var(--text-white) !important;
}

/* 为可点击的柱状图添加指针样式提示 */
.chart-container[data-clickable='true'] {
  cursor: pointer;
}

/* 点击提示样式 */
.click-hint {
  font-size: 0.75rem;
  color: var(--light-blue);
  font-weight: 400;
  opacity: 0.8;
  margin-left: 8px;
  background: rgba(96, 165, 250, 0.15);
  padding: 2px 8px;
  border-radius: 12px;
  border: 1px solid rgba(96, 165, 250, 0.3);
  display: inline-block;
  transition: all 0.3s ease;
}

.click-hint:hover {
  opacity: 1;
  background: rgba(96, 165, 250, 0.25);
  transform: scale(1.05);
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
