<!--
 * 修改时间：2025年8月19日 20:19
 * 主要内容：新增返回数据看板快捷按钮，优化代码结构，移除多余的filterStore依赖，简化返回逻辑
 * 修改详情：在页面头部新增返回数据看板按钮，与返回雪橇一览表按钮并列显示
 * 最后修改时间->2025-07-26 16:30
 * 作者：chenliang
 * 修改者: chenliang；修改时间：2025年8月18日；主要修改内容：添加双模型检测支持，实现清洁度历史页面双Y轴趋势图，新增像素面积列和分割检测照片显示
-->
<template>
  <div class="history-clean-container">
    <div class="header-container">
      <h2 class="skid-title">雪橇编号：{{ skidId }}</h2>
      <div class="header-buttons">
        <el-button @click="goToDashboard" type="success" plain>
          <el-icon><DataBoard /></el-icon>
          返回数据看板
        </el-button>
        <el-button @click="backToHome" type="primary" plain>
          返回雪橇一览表
        </el-button>
      </div>
    </div>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <div class="filter-container">
        <el-input
          placeholder="雪橇编号"
          v-model="filters.skidId"
          class="filter-item"
          clearable
        ></el-input>

        <el-select
          placeholder="清洁度状态"
          v-model="filters.cleanStatus"
          class="filter-item"
          clearable
        >
          <el-option label="清洁 (C)" value="C"></el-option>
          <el-option label="中度 (M)" value="M"></el-option>
          <el-option label="严重 (S)" value="S"></el-option>
        </el-select>

        <el-date-picker
          v-model="filters.inspectionTimeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="检测开始时间"
          end-placeholder="检测结束时间"
          class="date-picker-item"
          clearable
        ></el-date-picker>
      </div>
      <div class="button-container">
        <el-button type="primary" @click="searchData">搜索</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </el-card>

    <!-- 趋势图 -->
    <el-card class="stats-card">
      <template #header>
        <div class="chart-header-absolute">
          <span></span>
          <!-- 占位元素 -->
          <div class="chart-title-absolute">清洁度变化趋势</div>
          <el-radio-group
            v-model="chartTimeRange"
            size="small"
            @change="updateChart"
          >
            <el-radio-button label="week">最近一周</el-radio-button>
            <el-radio-button label="month">最近一个月</el-radio-button>
            <el-radio-button label="year">最近一年</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div class="chart-container" ref="chartContainer"></div>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table
        :data="historyList"
        border
        stripe
        style="width: 100%"
        :default-sort="{ prop: 'inspectionTime', order: 'descending' }"
        :loading="loading"
      >
        <el-table-column
          prop="inspectionTime"
          label="检测时间"
          sortable
          width="180"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="cleanStatus"
          label="清洁度状态"
          sortable
          width="120"
          align="center"
        >
          <template #default="scope">
            <el-tag
              :type="
                scope.row.cleanStatus === 'C'
                  ? 'success'
                  : scope.row.cleanStatus === 'M'
                    ? 'warning'
                    : 'danger'
              "
              size="small"
            >
              {{
                scope.row.cleanStatus === 'C'
                  ? '清洁 (C)'
                  : scope.row.cleanStatus === 'M'
                    ? '中度 (M)'
                    : scope.row.cleanStatus === 'S'
                      ? '严重 (S)'
                      : '未知'
              }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="检测照片" width="200" align="center">
          <template #default="scope">
            <div class="photo-container-horizontal">
              <!-- 分类检测照片 -->
              <div
                v-if="scope.row.photos && scope.row.photos.length > 0"
                class="photo-item-horizontal"
              >
                <!-- <div class="photo-label">分类检测</div> -->
                <el-image
                  style="width: 80px; height: 60px"
                  :src="scope.row.photos[0]"
                  :preview-src-list="scope.row.photos"
                  preview-teleported
                  fit="cover"
                  :initial-index="0"
                >
                  <template #error>
                    <div class="image-error">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
              </div>

              <!-- 分割检测照片 -->
              <div v-if="scope.row.segPhotoUrl" class="photo-item-horizontal">
                <!-- <div class="photo-label">分割检测</div> -->
                <el-image
                  style="width: 80px; height: 60px"
                  :src="scope.row.segPhotoUrl"
                  :preview-src-list="[scope.row.segPhotoUrl]"
                  preview-teleported
                  fit="cover"
                  :initial-index="0"
                >
                  <template #error>
                    <div class="image-error">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
              </div>

              <span
                v-if="!scope.row.photos?.length && !scope.row.segPhotoUrl"
                class="el-text--info"
              >
                无照片
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="pixelArea"
          label="污染面积"
          width="120"
          align="center"
        >
          <template #default="scope">
            <span
              v-if="
                scope.row.pixelArea !== undefined &&
                scope.row.pixelArea !== null
              "
            >
              {{ scope.row.pixelArea }}
            </span>
            <span v-else class="el-text--info">-</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="inspector"
          label="检测人员"
          width="120"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="inspectionMethod"
          label="检测方式"
          width="120"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="remarks"
          label="备注"
          min-width="120"
          align="center"
        ></el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </div>
    </el-card>

    <!-- 检测详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="检测详情"
      width="800px"
      destroy-on-close
    >
      <div v-if="currentInspection">
        <div class="mb-4">
          <div style="display: flex">
            <div style="width: 33%">
              <div class="mb-2">
                <span style="color: var(--el-text-color-secondary)">
                  检测时间：
                </span>
                {{ currentInspection.inspectionTime }}
              </div>
              <div class="mb-2">
                <span style="color: var(--el-text-color-secondary)">
                  检测人员：
                </span>
                {{ currentInspection.inspector }}
              </div>
              <div class="mb-2">
                <span style="color: var(--el-text-color-secondary)">
                  检测方式：
                </span>
                {{ currentInspection.inspectionMethod }}
              </div>
              <div class="mb-2">
                <span style="color: var(--el-text-color-secondary)">
                  清洁度状态：
                </span>
                <span
                  :class="{
                    'el-text--success': currentInspection.cleanStatus === 'C',
                    'el-text--warning': currentInspection.cleanStatus === 'M',
                    'el-text--danger': currentInspection.cleanStatus === 'S',
                  }"
                >
                  {{
                    currentInspection.cleanStatus === 'C'
                      ? '清洁 (C)'
                      : currentInspection.cleanStatus === 'M'
                        ? '中度 (M)'
                        : currentInspection.cleanStatus === 'S'
                          ? '严重 (S)'
                          : '未知'
                  }}
                </span>
              </div>
            </div>
            <div style="width: 67%">
              <div class="mb-2">
                <span style="color: var(--el-text-color-secondary)">
                  备注：
                </span>
              </div>
              <div
                style="
                  padding: 8px;
                  background-color: #f5f7fa;
                  border-radius: 4px;
                  min-height: 80px;
                "
              >
                {{ currentInspection.remarks || '无' }}
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 16px">
          <div
            style="color: var(--el-text-color-secondary); margin-bottom: 8px"
          >
            检测照片：
          </div>
          <div
            style="
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 16px;
            "
          >
            <div
              v-for="(photo, index) in currentInspection.photos"
              :key="index"
              class="inspection-photo"
            >
              <el-image
                style="width: 100%; height: 180px"
                :src="photo"
                :preview-src-list="currentInspection.photos"
                :initial-index="index"
                fit="cover"
              >
                <template #error>
                  <div class="image-error">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <div
                style="
                  margin-top: 4px;
                  font-size: 12px;
                  text-align: center;
                  color: var(--el-text-color-secondary);
                "
              >
                照片 {{ index + 1 }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { Picture, DataBoard } from '@element-plus/icons-vue'
import {
  getSkidCleanHistory,
  getSkidCleanTrend,
  getSkidCleanTrendWithPixelArea,
} from '@/api/skid_api'
import type {
  CleanHistoryResponse,
  CleanHistoryQueryParams,
  CleanTrendWithPixelAreaResponse,
} from '@/api/skid_api/types'

// 定义检测记录类型接口
interface InspectionRecord {
  id: number
  inspectionTime: string
  cleanStatus: 'C' | 'M' | 'S'
  inspector: string
  inspectionMethod: string
  remarks: string
  photos: string[]
  pixelArea?: number // 像素面积（来自分割检测）
  segPhotoUrl?: string // 分割检测照片URL
}

const router = useRouter()
const route = useRoute()
const currentPage = ref(1)
const pageSize = ref(10)
const skidId = ref('')
const filters = reactive({
  skidId: '',
  cleanStatus: '' as 'C' | 'M' | 'S' | '',
  inspectionTimeRange: [] as Date[],
})
const chartTimeRange = ref<'week' | 'month' | 'year'>('month')
const chartContainer = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null
const dialogVisible = ref(false)
const currentInspection = ref<InspectionRecord | null>(null)
const historyList = ref<InspectionRecord[]>([])
const total = ref(0)
const loading = ref(false)

// 解析URL参数
onMounted(() => {
  const id = route.query.skidId as string
  if (id) {
    skidId.value = id
    // 加载数据
    loadHistoryData()
  }

  // 初始化图表
  nextTick(() => {
    initChart()
  })
})

// 初始化趋势图
const initChart = () => {
  if (chartContainer.value) {
    chart = echarts.init(chartContainer.value)
    updateChart()

    // 监听窗口大小变化，重置图表大小
    window.addEventListener('resize', () => {
      chart?.resize()
    })
  }
}

// 更新趋势图数据
const updateChart = async () => {
  if (!chart) return

  try {
    // 调用新的双Y轴API获取趋势数据
    const res = await getSkidCleanTrendWithPixelArea(
      skidId.value,
      chartTimeRange.value,
    )

    if (res.ok && res.data) {
      const { dates, statusValues, pixelAreaValues, statusMap } = res.data

      const option: any = {
        tooltip: {
          trigger: 'axis',
          formatter: function (params: any) {
            let result = ''
            const date = new Date(params[0].value[0])
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            const hours = String(date.getHours()).padStart(2, '0')
            const minutes = String(date.getMinutes()).padStart(2, '0')
            const seconds = String(date.getSeconds()).padStart(2, '0')
            const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
            result += `检测时间: ${formattedDate}<br/>`

            // 显示清洁度状态
            if (params[0] && params[0].value[1] !== null) {
              const statusValue = params[0].value[1]
              const statusText = statusMap[statusValue]
              result += `清洁度状态: ${statusText}<br/>`
            }

            // 显示像素面积
            if (params[1] && params[1].value[1] !== null) {
              result += `污染面积: ${params[1].value[1]}`
            }

            return result
          },
        },
        legend: {
          data: ['清洁度状态', '污染面积'],
          top: 10,
        },
        xAxis: {
          type: 'time',
          axisLabel: {
            rotate: 45,
            margin: 15, // 增加margin使标签与轴线保持距离
            formatter: function (value: number) {
              const date = new Date(value)
              const month = String(date.getMonth() + 1).padStart(2, '0')
              const day = String(date.getDate()).padStart(2, '0')
              const hours = String(date.getHours()).padStart(2, '0')
              const minutes = String(date.getMinutes()).padStart(2, '0')
              return `${month}-${day}\n${hours}:${minutes}` // 使用换行符分为两行显示
            },
          },
          splitLine: {
            show: false, // 隐藏X轴网格线
          },
        },
        yAxis: [
          {
            type: 'value',
            name: '清洁度状态',
            position: 'left',
            min: 0,
            max: 4,
            interval: 1,
            axisLabel: {
              formatter: function (value: number) {
                const labels = ['', '清洁 (C)', '中度 (M)', '严重 (S)', '']
                return labels[value] || ''
              },
            },
            splitLine: {
              show: false, // 隐藏Y轴网格线
            },
          },
          {
            type: 'value',
            name: '污染面积',
            position: 'right',
            axisLabel: {
              formatter: '{value}',
            },
            splitLine: {
              show: false, // 隐藏Y轴网格线
            },
          },
        ],
        series: [
          {
            name: '清洁度状态',
            type: 'line',
            yAxisIndex: 0, // 使用左Y轴
            data: dates.map((date, index) => {
              // 确保日期是Date对象
              const dateObj = new Date(date)
              return [dateObj, statusValues[index]]
            }),
            smooth: true,
            lineStyle: {
              width: 3,
              color: '#409EFF',
            },
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: {
              color: function (params: any) {
                const value = params.value[1]
                if (value <= 1.5) return '#67C23A' // 清洁
                if (value <= 2.5) return '#E6A23C' // 中度
                return '#F56C6C' // 严重
              },
            },
          },
          {
            name: '污染面积',
            type: 'line',
            yAxisIndex: 1, // 使用右Y轴
            data: dates.map((date, index) => {
              // 确保日期是Date对象
              const dateObj = new Date(date)
              return [dateObj, pixelAreaValues[index]]
            }),
            smooth: true,
            lineStyle: {
              width: 2,
              color: '#67C23A',
            },
            symbol: 'diamond',
            symbolSize: 6,
          },
        ],
      }

      // 设置图表的grid布局，优化边距使图表更紧凑
      option.grid = {
        left: 60, // 增加左侧边距，为左Y轴标签留出空间
        top: 50, // 增加顶部边距，为图例留出空间
        right: 80, // 增加右侧边距，为右Y轴标签留出空间
        bottom: 60, // 增加底部边距，为X轴标签留出空间
        containLabel: true,
      }

      chart.setOption(option)
    } else {
      console.error('获取趋势数据失败:', res.message)
    }
  } catch (error) {
    console.error('获取趋势数据出错:', error)
    // 如果新API失败，回退到原来的单Y轴API
    try {
      const fallbackRes = await getSkidCleanTrend(
        skidId.value,
        chartTimeRange.value,
      )
      if (fallbackRes.ok && fallbackRes.data) {
        // 使用原来的单Y轴配置作为回退方案
        const { dates, statusValues, statusMap } = fallbackRes.data
        const fallbackOption: any = {
          tooltip: {
            trigger: 'axis',
            formatter: function (params: any) {
              const statusValue = params[0].value[1]
              const statusText = statusMap[statusValue]
              const date = new Date(params[0].value[0])
              const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
              return `检测时间: ${formattedDate}<br/>清洁度状态: ${statusText}`
            },
          },
          xAxis: {
            type: 'time',
            axisLabel: {
              rotate: 45,
              margin: 15,
              formatter: function (value: number) {
                const date = new Date(value)
                const month = String(date.getMonth() + 1).padStart(2, '0')
                const day = String(date.getDate()).padStart(2, '0')
                const hours = String(date.getHours()).padStart(2, '0')
                const minutes = String(date.getMinutes()).padStart(2, '0')
                return `${month}-${day}\n${hours}:${minutes}`
              },
            },
            splitLine: { show: false },
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: 4,
            interval: 1,
            axisLabel: {
              formatter: function (value: number) {
                const labels = ['', '清洁 (C)', '中度 (M)', '严重 (S)', '']
                return labels[value] || ''
              },
            },
            splitLine: { show: false },
          },
          series: [
            {
              data: dates.map((date, index) => [
                new Date(date),
                statusValues[index],
              ]),
              type: 'line',
              smooth: true,
              lineStyle: { width: 3 },
              symbol: 'circle',
              symbolSize: 8,
            },
          ],
          grid: {
            left: 10,
            top: 10,
            right: 10,
            bottom: 30,
            containLabel: true,
          },
        }
        chart.setOption(fallbackOption)
      }
    } catch (fallbackError) {
      console.error('回退API也失败:', fallbackError)
    }
  }
}

// 格式化日期
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 加载历史数据
const loadHistoryData = async () => {
  loading.value = true
  try {
    const params: any = {
      skidId: filters.skidId || skidId.value,
      page: currentPage.value,
      size: pageSize.value,
      cleanStatus: filters.cleanStatus || undefined,
      startTime:
        filters.inspectionTimeRange && filters.inspectionTimeRange[0]
          ? formatDate(filters.inspectionTimeRange[0])
          : undefined,
      endTime:
        filters.inspectionTimeRange && filters.inspectionTimeRange[1]
          ? formatDate(filters.inspectionTimeRange[1])
          : undefined,
    }

    const res = await getSkidCleanHistory(params)

    if (res.ok && res.data) {
      historyList.value = res.data.records.map((item) => ({
        id: item.id,
        inspectionTime: item.inspectionTime,
        cleanStatus: item.cleanStatus,
        inspector: item.inspector,
        inspectionMethod: item.inspectionMethod,
        remarks: item.remarks || '',
        photos: item.photos || [],
        pixelArea: item.pixelArea, // 添加像素面积字段
        segPhotoUrl: item.segPhotoUrl, // 添加分割检测照片URL字段
      }))
      total.value = res.data.total
    } else {
      console.error('获取历史数据失败:', res.message)
      historyList.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('获取历史数据出错:', error)
    // 移除使用模拟数据的代码，只保留错误处理
    historyList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 查看检测详情
const viewInspectionDetail = (record: InspectionRecord) => {
  currentInspection.value = record
  dialogVisible.value = true
}

// 查询数据
const searchData = () => {
  currentPage.value = 1
  // 如果搜索框有雪橇编号，则更新顶部显示的雪橇编号
  if (filters.skidId) {
    skidId.value = filters.skidId
  }
  loadHistoryData().then(() => {
    // 加载历史数据成功后，更新趋势图
    updateChart()
  })
}

// 重置筛选条件
const resetFilters = () => {
  filters.skidId = ''
  filters.cleanStatus = ''
  filters.inspectionTimeRange = []
  currentPage.value = 1
  // 重新获取路由参数中的雪橇编号
  const id = route.query.skidId as string
  if (id) {
    skidId.value = id
  }
  // 重置后更新趋势图
  loadHistoryData().then(() => {
    // 重置后更新趋势图
    updateChart()
  })
}

// 返回雪橇一览表
const backToHome = () => {
  // 通过query参数标识需要恢复筛选条件
  router.push({
    path: '/skid/home',
    query: { restore: 'true' },
  })
}

// 跳转到数据看板
const goToDashboard = () => {
  router.push('/skid/dashboard')
}

// 分页相关方法
const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadHistoryData()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadHistoryData()
}
</script>

<style scoped>
.history-clean-container {
  padding: 20px;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 16px;
}

.header-buttons {
  display: flex;
  gap: 12px;
  align-items: center;
}

.skid-title {
  background-color: #f0f2f5;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 16px;
  color: #303133;
  margin: 0;
}

.filter-card {
  margin-bottom: 5px;
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-item {
  width: 200px;
}

.date-picker-item {
  width: 380px;
}

.button-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.stats-card {
  margin-bottom: 5px;
}

.chart-container {
  width: 100%;
  height: 300px;
  margin-top: 5px;
  margin-bottom: 5px;
}

.table-card {
  margin-bottom: 5px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 方案三：使用绝对定位 */
.chart-header-absolute {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  height: 32px; /* 固定高度，确保标题垂直居中 */
}

.chart-title-absolute {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-weight: 500;
  font-size: 16px;
  white-space: nowrap; /* 防止标题换行 */
  z-index: 1; /* 确保标题在上层 */
}

.image-error {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  color: #909399;
}

.photo-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.photo-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.photo-container-horizontal {
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
  justify-content: flex-start;
}

.photo-item-horizontal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.photo-label {
  font-size: 12px;
  color: #606266;
  text-align: center;
}

/* 使用Element Plus颜色系统 */
.el-text--success {
  color: var(--el-color-success);
}

.el-text--warning {
  color: var(--el-color-warning);
}

.el-text--danger {
  color: var(--el-color-danger);
}

.el-text--info {
  color: var(--el-color-info);
}

.mb-2 {
  margin-bottom: 8px;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
