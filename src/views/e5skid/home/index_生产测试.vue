<!--
  修改时间：2025年9月1日14点05分  
  修改内容：表格样式优化 - 移除连接状态动画，调整数据值列宽度，简化更新次数显示
-->
<template>
  <div class="app-container">
    <!-- 系统头部 -->
    <el-header class="system-header">
      <div class="header-content">
        <h1 class="system-title">
          <el-icon class="title-icon"><Connection /></el-icon>
          WebSocket工业数据采集演示系统
        </h1>
        <div class="connection-status">
          <el-tag
            :type="
              connectionStatus === 'connected'
                ? 'success'
                : connectionStatus === 'connecting'
                  ? 'warning'
                  : 'danger'
            "
            effect="dark"
          >
            <el-icon>
              <CircleCheck v-if="connectionStatus === 'connected'" />
              <Loading v-else-if="connectionStatus === 'connecting'" />
              <CircleClose v-else />
            </el-icon>
            {{ connectionStatusText }}
          </el-tag>
        </div>
      </div>
    </el-header>

    <!-- 主内容区域 -->
    <el-container class="main-container">
      <!-- 控制面板 -->
      <el-aside width="300px" class="control-panel">
        <el-card class="control-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><Setting /></el-icon>
              <span>连接控制</span>
            </div>
          </template>

          <!-- WebSocket连接配置 -->
          <div class="connection-config">
            <el-form label-position="top" size="small">
              <el-form-item label="WebSocket服务器地址">
                <el-input
                  v-model="wsUrl"
                  placeholder="ws://172.21.12.73/ws/emosweb"
                  :disabled="connectionStatus === 'connected'"
                >
                  <template #prepend>ws://</template>
                </el-input>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  @click="connectWebSocket"
                  :disabled="
                    connectionStatus === 'connected' ||
                    connectionStatus === 'connecting'
                  "
                  style="width: 100%"
                >
                  <el-icon><VideoPlay /></el-icon>
                  连接服务器
                </el-button>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="danger"
                  @click="disconnectWebSocket"
                  :disabled="connectionStatus === 'disconnected'"
                  style="width: 100%"
                >
                  <el-icon><VideoPause /></el-icon>
                  断开连接
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- 统计信息 -->
          <div class="statistics">
            <el-descriptions title="连接统计" :column="1" size="small" border>
              <el-descriptions-item label="心跳次数">
                {{ heartbeatCount }}
              </el-descriptions-item>
              <el-descriptions-item label="收到消息">
                {{ messageCount }}
              </el-descriptions-item>
              <el-descriptions-item label="监控点位">
                {{ deviceData.length }}
              </el-descriptions-item>
              <el-descriptions-item label="连接时长">
                {{ connectionDuration }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-aside>

      <!-- 数据展示区域 -->
      <el-main class="data-display">
        <el-card class="data-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><Monitor /></el-icon>
              <span>设备点位数据监控</span>
              <div class="header-actions">
                <el-button size="small" @click="clearData">
                  <el-icon><Delete /></el-icon>
                  清空数据
                </el-button>
                <el-button size="small" type="primary" @click="refreshData">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
              </div>
            </div>
          </template>

          <!-- 数据表格 -->
          <el-table
            :data="deviceData"
            stripe
            highlight-current-row
            style="width: 100%"
            height="600"
            size="small"
            v-loading="tableLoading"
            element-loading-text="正在接收数据..."
          >
            <el-table-column
              type="index"
              label="序号"
              width="60"
              align="center"
            />

            <el-table-column
              prop="connectionStatus"
              label="连接状态"
              width="60"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  size="small"
                  :type="getStatusType(scope.row.connectionStatus)"
                >
                  <el-icon>
                    <CircleCheck
                      v-if="scope.row.connectionStatus === 'online'"
                    />
                    <Loading
                      v-else-if="scope.row.connectionStatus === 'waiting'"
                    />
                    <CircleClose v-else />
                  </el-icon>
                  {{ getStatusText(scope.row.connectionStatus) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              prop="lastUpdateTime"
              label="最后更新"
              width="140"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  size="small"
                  :type="scope.row.lastUpdateTime ? 'success' : 'info'"
                >
                  {{
                    scope.row.lastUpdateTime
                      ? formatTime(scope.row.lastUpdateTime)
                      : '等待数据'
                  }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              prop="plc"
              label="PLC设备"
              width="100"
              align="center"
            >
              <template #default="scope">
                <el-tag size="small" type="primary">{{ scope.row.plc }}</el-tag>
              </template>
            </el-table-column>

            <el-table-column
              prop="tag"
              label="数据点位标签"
              min-width="300"
              show-overflow-tooltip
            />

            <el-table-column
              prop="value"
              label="数据值"
              width="300"
              align="center"
              show-overflow-tooltip
            >
              <template #default="scope">
                <el-tooltip
                  :content="`服务器时间: ${scope.row.serverTimestamp || '未知'}\n数据源: ${scope.row.source || '未知'}`"
                  placement="top"
                  :disabled="!scope.row.hasData"
                >
                  <el-tag
                    size="small"
                    :type="scope.row.hasData ? 'success' : 'info'"
                    :effect="scope.row.updateCount > 0 ? 'dark' : 'plain'"
                  >
                    {{ scope.row.value || '等待数据' }}
                  </el-tag>
                </el-tooltip>
              </template>
            </el-table-column>

            <el-table-column
              prop="quality"
              label="数据质量"
              width="80"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  size="small"
                  :type="getQualityType(scope.row.quality)"
                  v-if="scope.row.quality !== null"
                >
                  {{ scope.row.quality }}
                </el-tag>
                <span v-else class="text-gray-400">-</span>
              </template>
            </el-table-column>

            <el-table-column
              prop="updateCount"
              label="更新次数"
              width="80"
              align="center"
            >
              <template #default="scope">
                <el-tag size="small" type="info">
                  {{ scope.row.updateCount }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              prop="type"
              label="消息类型"
              width="100"
              align="center"
            >
              <template #default="scope">
                <el-tag size="small" type="warning">
                  {{ scope.row.type }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import {
  Connection,
  CircleCheck,
  Loading,
  CircleClose,
  Setting,
  VideoPlay,
  VideoPause,
  Monitor,
  Delete,
  Refresh,
} from '@element-plus/icons-vue'
import deviceConfig from '../config/deviceConfig.json'

// ==================== 响应式数据定义 ====================
const wsUrl = ref('172.21.12.73/ws/emosweb')
const socket = ref(null)
const connectionStatus = ref('disconnected') // 连接状态: disconnected, connecting, connected
const heartbeatCount = ref(0)
const messageCount = ref(0)
const connectionStartTime = ref(null)
const connectionDuration = ref('00:00:00')
const deviceData = ref([])
const tableLoading = ref(false)

// 设备行标识映射表 - 用于快速查找设备对应的表格行索引
const deviceRowMap = ref(new Map())

// 设备参数配置 - 从外部JSON配置文件加载，便于维护
const deviceParams = ref([
  // ... 表示“展开”操作符（spread operator），用于将 deviceConfig.config.L3FUB2 这个数组中的所有元素“展开”插入到 deviceParams 这个新数组中。
  // 这样 deviceParams 就会包含 deviceConfig.config.L3FUB2 里的所有设备参数对象，而不是把整个数组作为一个元素插进去。
  ...deviceConfig.config.L3F19,
])

// 计算属性
const connectionStatusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return '已连接'
    case 'connecting':
      return '连接中...'
    case 'disconnected':
    default:
      return '未连接'
  }
})

// ==================== 表格数据初始化方法 ====================

/**
 * 初始化设备数据表格
 * 根据配置文件创建固定的表格行结构，每个设备点位对应一行
 */
const initializeDeviceTable = () => {
  console.log('正在初始化设备数据表格...')

  // 清空现有数据
  deviceData.value = []
  deviceRowMap.value.clear()

  // 根据配置文件生成表格行
  deviceParams.value.forEach((param, index) => {
    // 创建设备行标识符 (plc + tag 的组合)
    const deviceKey = `${param.plc}_${param.tag}`

    // 创建设备数据行对象
    const deviceRow = {
      id: deviceKey,
      plc: param.plc,
      tag: param.tag,
      value: null, // 当前数据值
      type: param.type, // 消息类型
      connectionStatus: 'waiting', // 连接状态: waiting/online/offline
      lastUpdateTime: null, // 最后更新时间（客户端时间）
      hasData: false, // 是否已收到数据
      updateCount: 0, // 数据更新次数
      timestamp: null, // 首次接收时间
      quality: null, // 数据质量（来自服务器）
      source: null, // 数据源（来自服务器）
      serverTimestamp: null, // 服务器时间戳
    }

    // 添加到表格数据数组
    deviceData.value.push(deviceRow)

    // 建立设备标识与行索引的映射关系，便于快速查找
    deviceRowMap.value.set(deviceKey, index)
  })

  console.log(`表格初始化完成，共创建 ${deviceData.value.length} 个设备监控行`)
}

/**
 * 根据plc和tag查找对应的设备行
 */
const findDeviceRow = (plc, tag) => {
  const deviceKey = `${plc}_${tag}`
  const rowIndex = deviceRowMap.value.get(deviceKey)

  if (rowIndex !== undefined && rowIndex < deviceData.value.length) {
    return {
      row: deviceData.value[rowIndex],
      index: rowIndex,
    }
  }

  return null
}

// ==================== WebSocket相关方法 ====================

/**
 * 连接WebSocket服务器
 */
const connectWebSocket = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    ElMessage.warning('WebSocket已经连接')
    return
  }

  connectionStatus.value = 'connecting'
  tableLoading.value = true

  try {
    const wsUrl_full = `ws://${wsUrl.value}`
    console.log('正在连接WebSocket服务器:', wsUrl_full)

    socket.value = new WebSocket(wsUrl_full)

    // WebSocket事件处理
    socket.value.onopen = onSocketOpen
    socket.value.onmessage = onSocketMessage
    socket.value.onclose = onSocketClose
    socket.value.onerror = onSocketError
  } catch (error) {
    console.error('WebSocket连接失败:', error)
    ElMessage.error('WebSocket连接失败: ' + error.message)
    connectionStatus.value = 'disconnected'
    tableLoading.value = false
  }
}

/**
 * 断开WebSocket连接
 */
const disconnectWebSocket = () => {
  if (socket.value) {
    socket.value.close()
    socket.value = null
  }
  connectionStatus.value = 'disconnected'
  stopDurationTimer()
  ElMessage.info('已断开WebSocket连接')
}

/**
 * WebSocket连接成功处理
 */
const onSocketOpen = () => {
  console.log('WebSocket连接已建立')
  connectionStatus.value = 'connected'
  connectionStartTime.value = new Date()
  tableLoading.value = false
  startDurationTimer()

  ElNotification({
    title: '连接成功',
    message: 'WebSocket连接已建立，开始订阅设备数据',
    type: 'success',
  })

  // 发送设备点位订阅请求
  deviceParams.value.forEach((param, index) => {
    setTimeout(() => {
      // 这里需要先向WebSocket服务器发送订阅请求，只有订阅成功后，服务器才会推送对应设备的数据
      // 工作流程如下：
      // 1. 客户端连接WebSocket服务器
      // 2. 客户端遍历所有设备参数，逐个发送订阅请求（sendDeviceSubscription(param)）
      // 3. 服务器收到订阅请求后，将该客户端加入对应设备点位的数据推送列表
      // 4. 服务器有新数据时，主动推送给已订阅的客户端
      // 5. 客户端收到推送数据后进行处理和展示
      sendDeviceSubscription(param)
    }, index * 100) // 间隔100ms发送，避免一次性发送太多请求
  })

  // 启动心跳保活
  startHeartbeat()
}

/**
 * WebSocket消息接收处理
 * 根据服务器返回的数据格式解析并更新对应表格行
 */
const onSocketMessage = (event) => {
  messageCount.value++
  console.log('收到WebSocket数据:', event.data)

  try {
    // 服务器返回的实际数据格式：
    // {
    //   "type": "dataChange",
    //   "id": "",
    //   "tag": "L3FUB2.L3FUB2_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID",
    //   "ts": "2025-09-05T14:27:34.781+08:00",
    //   "value": "782025836495102N54Y2T2TMQB000-",
    //   "quality": 192,
    //   "source": "CNSVWSFVM131",
    //   "userRights": 0
    // }
    const data = JSON.parse(event.data)

    // 解析服务器返回的tag字段，提取PLC名称和标签路径
    if (data.tag && data.tag.includes('.')) {
      // 从 "L3FUB2.L3FUB2_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID" 中提取：
      // plc: "L3FUB2"
      // tagPath: ".L3FUB2_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID"
      const tagParts = data.tag.split('.')
      const extractedPlc = tagParts[0] // PLC名称是第一个点号前的部分
      const extractedTag = '.' + tagParts.slice(1).join('.') // 标签路径是第一个点号后的部分，前面加上点号

      console.log(`解析服务器数据 - PLC: ${extractedPlc}, Tag: ${extractedTag}`)

      // 查找对应的设备行
      const deviceResult = findDeviceRow(extractedPlc, extractedTag)

      if (deviceResult) {
        const { row } = deviceResult
        const currentTime = new Date()

        // 更新设备行数据
        row.value = data.value || 'N/A'
        row.lastUpdateTime = currentTime
        row.connectionStatus = 'online'
        row.updateCount++
        row.quality = data.quality || null
        row.source = data.source || null
        row.serverTimestamp = data.ts || null

        // 如果是首次收到数据，记录首次接收时间
        if (!row.hasData) {
          row.hasData = true
          row.timestamp = currentTime
        }

        console.log(`✅ 已更新设备 ${row.plc}${row.tag} 的数据: ${row.value}`)
      } else {
        // 如果找不到对应的设备行，输出警告（可能是配置文件中没有该设备）
        console.warn(
          `⚠️  收到未配置的设备数据 - PLC: ${extractedPlc}, Tag: ${extractedTag}`,
        )
        console.warn(`完整服务器tag: ${data.tag}`)
      }
    } else {
      console.error(
        '❌ 服务器返回的数据格式异常，缺少tag字段或格式不正确:',
        data,
      )
    }
  } catch (error) {
    console.error('❌ 数据解析失败:', error)
    console.error('原始数据:', event.data)
  }
}

/**
 * WebSocket连接关闭处理
 */
const onSocketClose = (event) => {
  console.log('WebSocket连接已关闭:', event)
  connectionStatus.value = 'disconnected'
  stopDurationTimer()
  tableLoading.value = false

  ElNotification({
    title: '连接断开',
    message: 'WebSocket连接已断开',
    type: 'warning',
  })
}

/**
 * WebSocket错误处理
 */
const onSocketError = (error) => {
  console.error('WebSocket发生错误:', error)
  connectionStatus.value = 'disconnected'
  tableLoading.value = false

  ElMessage.error('WebSocket连接发生错误')
}

/**
 * 发送设备订阅请求
 */
const sendDeviceSubscription = (param) => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    const message = JSON.stringify(param)
    socket.value.send(message)
    console.log('发送设备订阅:', message)
  }
}

// ==================== 心跳保活机制 ====================
let heartbeatTimer = null

const startHeartbeat = () => {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
  }

  heartbeatTimer = setInterval(() => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      const heartbeatMsg = JSON.stringify({
        type: 'info',
        info: 'alive',
      })
      socket.value.send(heartbeatMsg)
      heartbeatCount.value++
      console.log('发送心跳保活信号:', heartbeatCount.value)
    } else {
      clearInterval(heartbeatTimer)
    }
  }, 2000) // 每2秒发送一次心跳
}

// ==================== 连接时长计时器 ====================
let durationTimer = null

const startDurationTimer = () => {
  if (durationTimer) {
    clearInterval(durationTimer)
  }

  durationTimer = setInterval(() => {
    if (connectionStartTime.value) {
      const duration = new Date() - connectionStartTime.value
      connectionDuration.value = formatDuration(duration)
    }
  }, 1000)
}

const stopDurationTimer = () => {
  if (durationTimer) {
    clearInterval(durationTimer)
    durationTimer = null
  }
  connectionDuration.value = '00:00:00'
}

// ==================== 工具方法 ====================

/**
 * 格式化时间显示
 */
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

/**
 * 获取连接状态对应的标签类型
 */
const getStatusType = (status) => {
  switch (status) {
    case 'online':
      return 'success'
    case 'waiting':
      return 'warning'
    case 'offline':
      return 'danger'
    default:
      return 'info'
  }
}

/**
 * 获取连接状态显示文本
 */
const getStatusText = (status) => {
  switch (status) {
    case 'online':
      return '在线'
    case 'waiting':
      return '等待'
    case 'offline':
      return '离线'
    default:
      return '未知'
  }
}

/**
 * 获取数据质量对应的标签类型
 */
const getQualityType = (quality) => {
  if (quality === null || quality === undefined) {
    return 'info'
  }

  // 根据OPC质量值判断：192通常表示好质量，其他值可能表示问题
  switch (quality) {
    case 192:
      return 'success' // 好质量
    case 0:
      return 'danger' // 坏质量
    default:
      if (quality >= 128) {
        return 'success' // 好质量范围
      } else if (quality >= 64) {
        return 'warning' // 不确定质量
      } else {
        return 'danger' // 坏质量
      }
  }
}

/**
 * 格式化连接时长
 */
const formatDuration = (milliseconds) => {
  const seconds = Math.floor(milliseconds / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * 清空数据表格
 * 重置所有设备行的数据状态，但保持表格结构
 */
const clearData = () => {
  deviceData.value.forEach((row) => {
    row.value = null
    row.connectionStatus = 'waiting'
    row.lastUpdateTime = null
    row.hasData = false
    row.updateCount = 0
    row.timestamp = null
    row.quality = null
    row.source = null
    row.serverTimestamp = null
  })
  messageCount.value = 0
  ElMessage.success('数据已清空，设备状态已重置')
}

/**
 * 刷新数据
 */
const refreshData = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    // 重新发送订阅请求
    deviceParams.value.forEach((param, index) => {
      setTimeout(() => {
        sendDeviceSubscription(param)
      }, index * 50)
    })
    ElMessage.success('已重新发送订阅请求')
  } else {
    ElMessage.warning('请先连接WebSocket服务器')
  }
}

// ==================== 生命周期钩子 ====================

onMounted(() => {
  console.log('WebSocket数据采集演示系统已加载')
  // 初始化设备数据表格
  initializeDeviceTable()
})

onUnmounted(() => {
  // 清理资源
  if (socket.value) {
    socket.value.close()
  }
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
  }
  if (durationTimer) {
    clearInterval(durationTimer)
  }
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.system-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  height: 80px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
}

.system-title {
  display: flex;
  align-items: center;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.title-icon {
  margin-right: 12px;
  font-size: 28px;
}

.connection-status {
  font-size: 14px;
}

.main-container {
  flex: 1;
  padding: 16px;
  gap: 16px;
}

.control-panel {
  background: transparent;
}

.control-card {
  height: fit-content;
}

.data-card {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.header-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

.connection-config {
  margin-bottom: 24px;
}

.statistics {
  margin-top: 16px;
}

.data-display {
  padding: 0;
}

/* 设备状态指示样式（已移除动画效果） */

/* 数据更新高亮效果 */
.data-updated {
  background-color: #f0f9ff;
  transition: background-color 0.3s ease;
}

.recently-updated {
  background-color: #e8f5e8;
  animation: highlight-fade 3s ease-out;
}

@keyframes highlight-fade {
  0% {
    background-color: #c8e6c9;
  }
  100% {
    background-color: transparent;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-container {
    flex-direction: column;
  }

  .control-panel {
    width: 100% !important;
  }

  .system-title {
    font-size: 18px;
  }

  .header-content {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
