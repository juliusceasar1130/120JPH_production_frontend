<template>
  <div class="app-container" v-if="!hasError">
    <!-- 系统头部 -->
    <el-header class="system-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="system-title">
            <el-icon class="title-icon"><Connection /></el-icon>
            面漆一线分色线计数
          </h1>
          <!-- 页面切换按钮 -->
          <div class="page-switch">
            <el-button
              size="small"
              :type="currentPage === 'dashboard' ? 'primary' : 'default'"
              @click="switchPage('dashboard')"
              plain
            >
              <el-icon><TrendCharts /></el-icon>
              数据看板
            </el-button>
            <el-button
              size="small"
              :type="currentPage === 'area0' ? 'primary' : 'default'"
              @click="switchPage('area0')"
              plain
            >
              <el-icon><DataAnalysis /></el-icon>
              滚床详细数据
            </el-button>
          </div>
          <div class="total-stat-label">
            （打磨升降机出口1G250RB~喷房进口1A005RB）51个位置
          </div>
          <div class="total-stat-label">现有：</div>
          <div class="total-stat-value">{{ skidBasedTotalCount }}台</div>

          <div class="red-skid-count" style="color: red; font-weight: bold">
            包含异常车辆: {{ redSkidNoCount }}台
          </div>
        </div>
        <!-- 右侧区域 -->
        <div class="header-right-stats">
          <div class="device-stats-tags">
            <el-tag size="default" type="success" effect="plain">
              <el-icon><Monitor /></el-icon>
              在线: {{ statsCalculator.stats.online }}
            </el-tag>
            <el-tag size="default" type="info" effect="plain">
              <el-icon><DataAnalysis /></el-icon>
              总: {{ deviceData?.length || 0 }}
            </el-tag>
          </div>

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
      </div>
    </el-header>

    <!-- 主内容区域 -->
    <el-container class="main-container">
      <el-main class="data-display">
        <!-- 数据看板页面 -->
        <div v-if="currentPage === 'dashboard'" class="dashboard-page">
          <el-card class="data-card" shadow="hover">
            <div class="detailed-dashboard">
              <!-- 三厂详细统计 -->
              <el-card class="detailed-card factory3-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>三厂车型详细统计</span>
                    <div class="header-tips">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="addFactory3Model"
                      >
                        <el-icon><Plus /></el-icon>
                        添加车型
                      </el-button>
                    </div>
                  </div>
                </template>
                <div class="detailed-stats-container">
                  <div
                    v-for="(model, idx) in factory3ModelsList"
                    :key="model.key"
                    class="model-stats-section"
                  >
                    <div class="model-title">
                      <span
                        class="editable-model-name"
                        @click="editFactory3Model(idx)"
                        :title="'单击修改名称，编辑代码映射'"
                      >
                        {{ model.displayName }}车型
                      </span>
                      <el-button
                        size="small"
                        type="danger"
                        link
                        @click="deleteFactory3Model(idx)"
                        class="model-delete-btn"
                      >
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </div>
                    <div class="model-stats-grid">
                      <div
                        class="model-stat-item"
                        @click="showModelDetail('三厂', model.key)"
                      >
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">
                          {{ factory3Detail[model.key]?.total || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item rework"
                        @click="showModelDetail('三厂', model.key, 'rework')"
                      >
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">
                          {{ factory3Detail[model.key]?.rework || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item black-roof"
                        @click="
                          showModelDetail('三厂', model.key, 'doubleBlackRoof')
                        "
                      >
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">
                          {{ factory3Detail[model.key]?.doubleBlackRoof || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item other"
                        @click="showModelDetail('三厂', model.key, 'other')"
                      >
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">
                          {{ factory3Detail[model.key]?.other || 0 }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="factory3ModelsList.length === 0" class="empty-tip">
                    <el-empty
                      description="暂无车型，点击上方添加"
                      :image-size="60"
                    />
                  </div>
                </div>
              </el-card>

              <!-- 二厂详细统计 -->
              <el-card class="detailed-card factory2-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>二厂车型详细统计</span>
                    <div class="header-tips">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="addFactory2Model"
                      >
                        <el-icon><Plus /></el-icon>
                        添加车型
                      </el-button>
                    </div>
                  </div>
                </template>
                <div class="detailed-stats-container">
                  <div
                    v-for="(model, idx) in factory2ModelsList"
                    :key="model.key"
                    class="model-stats-section"
                  >
                    <div class="model-title">
                      <span
                        class="editable-model-name"
                        @click="editFactory2Model(idx)"
                        :title="'单击修改名称，编辑代码映射'"
                      >
                        {{ model.displayName }}车型
                      </span>
                      <el-button
                        size="small"
                        type="danger"
                        link
                        @click="deleteFactory2Model(idx)"
                        class="model-delete-btn"
                      >
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </div>
                    <div class="model-stats-grid">
                      <div
                        class="model-stat-item"
                        @click="showModelDetail('二厂', model.key)"
                      >
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">
                          {{ factory2Detail[model.key]?.total || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item rework"
                        @click="showModelDetail('二厂', model.key, 'rework')"
                      >
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">
                          {{ factory2Detail[model.key]?.rework || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item black-roof"
                        @click="
                          showModelDetail('二厂', model.key, 'doubleBlackRoof')
                        "
                      >
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">
                          {{ factory2Detail[model.key]?.doubleBlackRoof || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item other"
                        @click="showModelDetail('二厂', model.key, 'other')"
                      >
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">
                          {{ factory2Detail[model.key]?.other || 0 }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="factory2ModelsList.length === 0" class="empty-tip">
                    <el-empty
                      description="暂无车型，点击上方添加"
                      :image-size="60"
                    />
                  </div>
                </div>
              </el-card>

              <!-- MEB详细统计 -->
              <el-card class="detailed-card meb-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>MEB车型详细统计</span>
                    <div class="header-tips">
                      <el-button
                        size="small"
                        type="primary"
                        link
                        @click="addMebModel"
                      >
                        <el-icon><Plus /></el-icon>
                        添加车型
                      </el-button>
                    </div>
                  </div>
                </template>
                <div class="detailed-stats-container">
                  <div
                    v-for="(model, idx) in mebModelsList"
                    :key="model.key"
                    class="model-stats-section"
                  >
                    <div class="model-title">
                      <span
                        class="editable-model-name"
                        @click="editMebModel(idx)"
                        :title="'单击修改名称，编辑代码映射'"
                      >
                        {{ model.displayName }}车型
                      </span>
                      <el-button
                        size="small"
                        type="danger"
                        link
                        @click="deleteMebModel(idx)"
                        class="model-delete-btn"
                      >
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </div>
                    <div class="model-stats-grid">
                      <div
                        class="model-stat-item"
                        @click="showModelDetail('MEB', model.key)"
                      >
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">
                          {{ mebDetail[model.key]?.total || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item rework"
                        @click="showModelDetail('MEB', model.key, 'rework')"
                      >
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">
                          {{ mebDetail[model.key]?.rework || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item black-roof"
                        @click="
                          showModelDetail('MEB', model.key, 'doubleBlackRoof')
                        "
                      >
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">
                          {{ mebDetail[model.key]?.doubleBlackRoof || 0 }}
                        </div>
                      </div>
                      <div
                        class="model-stat-item other"
                        @click="showModelDetail('MEB', model.key, 'other')"
                      >
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">
                          {{ mebDetail[model.key]?.other || 0 }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="mebModelsList.length === 0" class="empty-tip">
                    <el-empty
                      description="暂无车型，点击上方添加"
                      :image-size="60"
                    />
                  </div>
                </div>
              </el-card>
            </div>
          </el-card>
        </div>

        <!-- Area0监控页面 -->
        <div v-if="currentPage === 'area0'" class="area0-page">
          <el-card class="data-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <div class="header-actions">
                  <el-button
                    size="small"
                    type="primary"
                    @click="switchPage('dashboard')"
                  >
                    <el-icon><ArrowLeft /></el-icon>
                    返回数据看板
                  </el-button>
                  <el-button size="small" @click="refreshData">
                    <el-icon><Refresh /></el-icon>
                    刷新数据
                  </el-button>
                  <el-button size="small" @click="exportData">
                    <el-icon><Download /></el-icon>
                    导出数据
                  </el-button>
                </div>
              </div>
            </template>

            <div class="area-table-wrapper">
              <div class="area-table-header">
                <h3 class="area-table-title">
                  <el-icon><Monitor /></el-icon>
                  面漆一线分色线设备数据监控表
                </h3>
                <div class="area-table-stats">
                  <el-tag size="small" type="success">
                    在线设备: {{ getAreaSkidStats(0).online }}
                  </el-tag>
                  <el-tag size="small" type="info">
                    总设备: {{ getAreaSkidStats(0).deviceCount }}
                  </el-tag>
                </div>
              </div>

              <div class="area-table-scroll">
                <el-table
                  :data="tableData"
                  size="small"
                  stripe
                  border
                  height="100%"
                  style="width: 100%"
                  v-loading="tableLoading"
                  :row-class-name="tableRowClassName"
                >
                  <el-table-column
                    prop="plc"
                    label="PLC设备"
                    align="center"
                    width="100"
                    fixed="left"
                  >
                    <template #default="scope">
                      <el-tag size="small" type="primary">
                        {{ scope.row.plc }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="RBindex"
                    label="滚床编号"
                    align="center"
                    width="120"
                    fixed="left"
                  >
                    <template #default="scope">
                      <span v-if="scope.row.RBindex">
                        {{ scope.row.RBindex }}
                      </span>
                      <span v-else class="text-gray-400">-</span>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="FIS"
                    label="FIS"
                    align="center"
                    min-width="150"
                  >
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getFisTagType(scope.row.FIS)"
                        effect="plain"
                      >
                        {{ scope.row.FIS || '0' }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="carType"
                    label="车型"
                    align="center"
                    width="100"
                  >
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="
                          scope.row.carType === '无效' ? 'danger' : 'success'
                        "
                        effect="plain"
                      >
                        {{ scope.row.carType || '未知' }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="isRework"
                    label="返工"
                    align="center"
                    width="80"
                  >
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="scope.row.isRework === '1' ? 'danger' : 'info'"
                        effect="plain"
                      >
                        {{ scope.row.isRework === '1' ? '1' : '0' }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="isDoubleBlackRoof"
                    label="二次黑顶"
                    align="center"
                    width="100"
                  >
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="
                          scope.row.isDoubleBlackRoof === '1'
                            ? 'warning'
                            : 'info'
                        "
                        effect="plain"
                      >
                        {{ scope.row.isDoubleBlackRoof === '1' ? '1' : '0' }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <!-- 滑撬号码列 - 异常车辆标红 -->
                  <el-table-column
                    prop="skidNo"
                    label="滑撬号码"
                    align="center"
                    width="110"
                  >
                    <template #default="scope">
                      <span
                        :style="{
                          color: scope.row.isAbnormal
                            ? '#f56c6c'
                            : scope.row.skidNo !== '0000'
                              ? '#67c23a'
                              : '#909399',
                          fontWeight: scope.row.isAbnormal ? 'bold' : 'normal',
                          fontSize: '14px',
                        }"
                      >
                        {{ scope.row.skidNo }}
                      </span>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="lastUpdateTime"
                    label="更新时间"
                    align="center"
                    width="160"
                  >
                    <template #default="scope">
                      <span v-if="scope.row.lastUpdateTime">
                        {{ formatTime(scope.row.lastUpdateTime) }}
                      </span>
                      <span v-else class="text-gray-400">未更新</span>
                    </template>
                  </el-table-column>

                  <el-table-column
                    prop="connectionStatus"
                    label="状态"
                    align="center"
                    width="80"
                    fixed="right"
                  >
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getStatusType(scope.row.connectionStatus)"
                        effect="plain"
                      >
                        {{ getStatusText(scope.row.connectionStatus) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
        </div>
      </el-main>
    </el-container>

    <!-- 车型详细数据对话框 -->
    <el-dialog
      v-model="showModelDetailDialog"
      :title="modelDetailTitle"
      width="700px"
      destroy-on-close
    >
      <div class="model-detail-container" v-if="currentModelDetail">
        <div class="model-detail-header">
          <h3>
            {{ currentModelDetail.factory
            }}{{ currentModelDetail.modelName }}车型
          </h3>
          <div class="detail-total">
            总计:
            <strong>{{ currentModelDetail.total }}</strong>
          </div>
        </div>
        <div class="detail-stats">
          <div class="detail-stat-item rework">
            <div class="stat-label">返工车辆</div>
            <div class="stat-value">{{ currentModelDetail.rework }}</div>
          </div>
          <div class="detail-stat-item black-roof">
            <div class="stat-label">二次黑顶车辆</div>
            <div class="stat-value">
              {{ currentModelDetail.doubleBlackRoof }}
            </div>
          </div>
          <div class="detail-stat-item other">
            <div class="stat-label">其它车辆</div>
            <div class="stat-value">{{ currentModelDetail.other }}</div>
          </div>
        </div>
        <div class="device-list" v-if="currentModelDetail.devices?.length">
          <h4>车辆清单 ({{ currentModelDetail.devices.length }})</h4>
          <el-table
            :data="currentModelDetail.devices"
            size="small"
            stripe
            border
            max-height="400"
          >
            <el-table-column
              prop="RBindex"
              label="滚床编号"
              width="120"
            ></el-table-column>
            <el-table-column
              prop="value"
              label="FIS数据"
              min-width="150"
            ></el-table-column>
            <el-table-column prop="type" label="类型" width="100">
              <template #default="scope">
                <el-tag :type="getTypeTagType(scope.row.type)" size="small">
                  {{ getTypeText(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="timestamp" label="时间" width="180">
              <template #default="scope">
                {{ formatTime(scope.row.timestamp) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>

    <!-- 车型代码管理对话框 -->
    <el-dialog
      v-model="showCodeMappingDialog"
      :title="`编辑车型 - ${currentEditingModelName}`"
      width="700px"
      destroy-on-close
    >
      <div class="code-mapping-container">
        <div class="mapping-info">
          <el-alert
            title="说明"
            type="info"
            :closable="false"
            description="一个车型可以关联多个PLC原始代码（2位字符）。输入'无效'表示该代码不参与统计。"
            show-icon
          />
        </div>
        <div class="code-list-section">
          <div class="section-header">
            <h4>关联代码列表</h4>
            <el-button
              size="small"
              type="primary"
              @click="addCodeToCurrentModel"
            >
              <el-icon><Plus /></el-icon>
              添加代码
            </el-button>
          </div>
          <el-table :data="currentModelCodes" size="small" stripe border>
            <el-table-column
              prop="code"
              label="PLC原始代码"
              align="center"
              width="200"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.code"
                  size="small"
                  placeholder="2位字符或'无效'"
                  maxlength="4"
                  @input="(val) => handleCodeInput(scope.row, val)"
                  style="width: 140px"
                />
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" width="150">
              <template #default="scope">
                <el-tag
                  size="small"
                  :type="
                    scope.row.code === '无效'
                      ? 'danger'
                      : scope.row.code
                        ? 'success'
                        : 'info'
                  "
                >
                  {{
                    scope.row.code === '无效'
                      ? '不参与统计'
                      : scope.row.code
                        ? '有效'
                        : '未设置'
                  }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="120">
              <template #default="scope">
                <el-button
                  size="small"
                  type="danger"
                  link
                  @click="removeCodeFromCurrentModel(scope.$index)"
                  :disabled="currentModelCodes.length <= 1"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <template #footer>
        <el-button @click="showCodeMappingDialog = false">取消</el-button>
        <el-button type="primary" @click="saveModelCodes">保存</el-button>
      </template>
    </el-dialog>

    <!-- 延时判断详情对话框 -->
    <el-dialog
      v-model="showDelayCheckDialog"
      title="延时判断详情"
      width="800px"
    >
      <el-table
        :data="delayCheckDetails"
        size="small"
        stripe
        border
        max-height="400"
      >
        <el-table-column
          prop="deviceKey"
          label="设备标识"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="originalSkidNo"
          label="原始滑撬号"
          width="120"
        ></el-table-column>
        <el-table-column
          prop="currentSkidNo"
          label="当前滑撬号"
          width="120"
        ></el-table-column>
        <el-table-column prop="skidNoChanged" label="是否变化" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.skidNoChanged ? 'warning' : 'success'"
              size="small"
            >
              {{ scope.row.skidNoChanged ? '已变化' : '未变化' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="shouldBeRed" label="应显示红色" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.shouldBeRed ? 'danger' : 'success'"
              size="small"
            >
              {{ scope.row.shouldBeRed ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="reason"
          label="原因"
          min-width="200"
        ></el-table-column>
        <el-table-column prop="checkTime" label="检查时间" width="180">
          <template #default="scope">
            {{ formatTime(scope.row.checkTime) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
  <div v-else class="error-container">
    <el-result icon="error" title="页面加载错误" :sub-title="errorMessage">
      <template #extra>
        <el-button type="primary" @click="reloadPage">重新加载</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import { ElMessage, ElNotification, ElMessageBox } from 'element-plus'
import {
  ref,
  reactive,
  onMounted,
  onUnmounted,
  computed,
  onErrorCaptured,
} from 'vue'
import {
  Connection,
  CircleCheck,
  Loading,
  CircleClose,
  Refresh,
  TrendCharts,
  DataAnalysis,
  ArrowLeft,
  Download,
  Monitor,
  Timer,
  Delete,
  Plus,
} from '@element-plus/icons-vue'
import deviceConfig from '../config/deviceConfig.json'

// ==================== 错误处理 ====================
const hasError = ref(false)
const errorMessage = ref('')
const reloadPage = () => window.location.reload()
onErrorCaptured((err, instance, info) => {
  console.error('组件错误:', err, info)
  hasError.value = true
  errorMessage.value = err.message || '未知错误'
  return false
})

// ==================== 页面状态 ====================
const currentPage = ref('dashboard')
const showModelDetailDialog = ref(false)
const currentModelDetail = ref(null)
const modelDetailTitle = ref('')
const showDelayCheckDialog = ref(false)

// ==================== 用户数据存储 ====================
const factory3ModelsList = ref([])
const factory2ModelsList = ref([])
const mebModelsList = ref([])

let codeToModelMap = reactive({})

const showCodeMappingDialog = ref(false)
const currentEditingModelFactory = ref('')
const currentEditingModelKey = ref('')
const currentEditingModelName = ref('')
const currentEditingModelIndex = ref(-1)
const currentModelCodes = ref([])

// ==================== 初始化用户数据 ====================
const initUserData = () => {
  const savedFactory3 = localStorage.getItem('factory3Models')
  if (savedFactory3) {
    try {
      factory3ModelsList.value = JSON.parse(savedFactory3)
    } catch (e) {
      setDefaultFactory3Models()
    }
  } else {
    setDefaultFactory3Models()
  }

  const savedFactory2 = localStorage.getItem('factory2Models')
  if (savedFactory2) {
    try {
      factory2ModelsList.value = JSON.parse(savedFactory2)
    } catch (e) {
      setDefaultFactory2Models()
    }
  } else {
    setDefaultFactory2Models()
  }

  const savedMeb = localStorage.getItem('mebModels')
  if (savedMeb) {
    try {
      mebModelsList.value = JSON.parse(savedMeb)
    } catch (e) {
      setDefaultMebModels()
    }
  } else {
    setDefaultMebModels()
  }

  initCodeMapping()
}

const setDefaultFactory3Models = () => {
  factory3ModelsList.value = [
    { key: 'PA', displayName: 'PA', codes: ['2M', '2N', '2E'] },
    { key: 'NF', displayName: 'NF', codes: ['IM', 'IE'] },
    { key: 'A5', displayName: 'A5', codes: ['VS', 'VH'] },
    { key: 'A7', displayName: 'A7', codes: ['SS'] },
  ]
}

const setDefaultFactory2Models = () => {
  factory2ModelsList.value = [
    { key: 'E5', displayName: 'E5', codes: ['XV'] },
    { key: 'E7', displayName: 'E7', codes: ['YM'] },
  ]
}

const setDefaultMebModels = () => {
  mebModelsList.value = [
    { key: 'ID3', displayName: 'ID3', codes: ['HM', 'HC'] },
    { key: 'ID4', displayName: 'ID4', codes: ['3M'] },
    { key: 'MP21', displayName: 'MP21', codes: ['DM'] },
  ]
}

const saveFactory3Models = () => {
  localStorage.setItem(
    'factory3Models',
    JSON.stringify(factory3ModelsList.value),
  )
}

const saveFactory2Models = () => {
  localStorage.setItem(
    'factory2Models',
    JSON.stringify(factory2ModelsList.value),
  )
}

const saveMebModels = () => {
  localStorage.setItem('mebModels', JSON.stringify(mebModelsList.value))
}

const initCodeMapping = () => {
  const saved = localStorage.getItem('carTypeMappingV3')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      Object.keys(codeToModelMap).forEach((k) => delete codeToModelMap[k])
      Object.assign(codeToModelMap, parsed)
    } catch (e) {
      rebuildCodeMapping()
    }
  } else {
    rebuildCodeMapping()
  }
}

const rebuildCodeMapping = () => {
  Object.keys(codeToModelMap).forEach((k) => delete codeToModelMap[k])

  factory3ModelsList.value.forEach((model) => {
    model.codes.forEach((code) => {
      if (code && code !== '无效') {
        codeToModelMap[code] = model.key
      }
    })
  })

  factory2ModelsList.value.forEach((model) => {
    model.codes.forEach((code) => {
      if (code && code !== '无效') {
        codeToModelMap[code] = model.key
      }
    })
  })

  mebModelsList.value.forEach((model) => {
    model.codes.forEach((code) => {
      if (code && code !== '无效') {
        codeToModelMap[code] = model.key
      }
    })
  })
}

const saveCodeMapping = () => {
  localStorage.setItem('carTypeMappingV3', JSON.stringify(codeToModelMap))
}

const convertCarType = (typeCode) => {
  if (!typeCode || typeCode.length !== 2) return null
  const modelKey = codeToModelMap[typeCode]
  if (!modelKey) return null

  const factory3Model = factory3ModelsList.value.find((m) => m.key === modelKey)
  if (factory3Model) return factory3Model.displayName

  const factory2Model = factory2ModelsList.value.find((m) => m.key === modelKey)
  if (factory2Model) return factory2Model.displayName

  const mebModel = mebModelsList.value.find((m) => m.key === modelKey)
  if (mebModel) return mebModel.displayName

  return modelKey
}

// ==================== 车型管理 ====================
const addFactory3Model = async () => {
  const newKey = `F3${Date.now()}`
  factory3ModelsList.value.push({
    key: newKey,
    displayName: '新车',
    codes: [],
  })
  saveFactory3Models()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已添加新车，单击可编辑代码映射')
}

const editFactory3Model = async (idx) => {
  const model = factory3ModelsList.value[idx]

  try {
    const { value: newName } = await ElMessageBox.prompt(
      '请输入车型名称',
      '重命名车型',
      {
        confirmButtonText: '下一步',
        cancelButtonText: '取消',
        inputValue: model.displayName,
        inputValidator: (val) => {
          if (!val || !val.trim()) return '名称不能为空'
          const exists = factory3ModelsList.value.some(
            (m, i) => i !== idx && m.displayName === val.trim(),
          )
          if (exists) return '该名称已存在'
          return true
        },
      },
    )

    if (newName && newName.trim() !== model.displayName) {
      model.displayName = newName.trim()
      saveFactory3Models()
      statsCalculator.forceCalculation()
      ElMessage.success(`已重命名为: ${newName.trim()}`)
    }

    currentEditingModelFactory.value = '三厂'
    currentEditingModelKey.value = model.key
    currentEditingModelName.value = model.displayName
    currentEditingModelIndex.value = idx
    currentModelCodes.value = (model.codes || []).map((c) => ({ code: c }))
    if (currentModelCodes.value.length === 0)
      currentModelCodes.value = [{ code: '' }]
    showCodeMappingDialog.value = true
  } catch (error) {
    if (error !== 'cancel') console.error('编辑取消:', error)
  }
}

const deleteFactory3Model = async (idx) => {
  const model = factory3ModelsList.value[idx]
  await ElMessageBox.confirm(
    `确定要删除车型"${model.displayName}"吗？`,
    '确认删除',
    { type: 'warning' },
  )
  factory3ModelsList.value.splice(idx, 1)
  saveFactory3Models()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已删除')
}

const addFactory2Model = async () => {
  const newKey = `F2${Date.now()}`
  factory2ModelsList.value.push({
    key: newKey,
    displayName: '新车',
    codes: [],
  })
  saveFactory2Models()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已添加新车，单击可编辑代码映射')
}

const editFactory2Model = async (idx) => {
  const model = factory2ModelsList.value[idx]

  try {
    const { value: newName } = await ElMessageBox.prompt(
      '请输入车型名称',
      '重命名车型',
      {
        confirmButtonText: '下一步',
        cancelButtonText: '取消',
        inputValue: model.displayName,
        inputValidator: (val) => {
          if (!val || !val.trim()) return '名称不能为空'
          const exists = factory2ModelsList.value.some(
            (m, i) => i !== idx && m.displayName === val.trim(),
          )
          if (exists) return '该名称已存在'
          return true
        },
      },
    )

    if (newName && newName.trim() !== model.displayName) {
      model.displayName = newName.trim()
      saveFactory2Models()
      statsCalculator.forceCalculation()
      ElMessage.success(`已重命名为: ${newName.trim()}`)
    }

    currentEditingModelFactory.value = '二厂'
    currentEditingModelKey.value = model.key
    currentEditingModelName.value = model.displayName
    currentEditingModelIndex.value = idx
    currentModelCodes.value = (model.codes || []).map((c) => ({ code: c }))
    if (currentModelCodes.value.length === 0)
      currentModelCodes.value = [{ code: '' }]
    showCodeMappingDialog.value = true
  } catch (error) {
    if (error !== 'cancel') console.error('编辑取消:', error)
  }
}

const deleteFactory2Model = async (idx) => {
  const model = factory2ModelsList.value[idx]
  await ElMessageBox.confirm(
    `确定要删除车型"${model.displayName}"吗？`,
    '确认删除',
    { type: 'warning' },
  )
  factory2ModelsList.value.splice(idx, 1)
  saveFactory2Models()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已删除')
}

const addMebModel = async () => {
  const newKey = `MEB${Date.now()}`
  mebModelsList.value.push({
    key: newKey,
    displayName: '新车',
    codes: [],
  })
  saveMebModels()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已添加新车，单击可编辑代码映射')
}

const editMebModel = async (idx) => {
  const model = mebModelsList.value[idx]

  try {
    const { value: newName } = await ElMessageBox.prompt(
      '请输入车型名称',
      '重命名车型',
      {
        confirmButtonText: '下一步',
        cancelButtonText: '取消',
        inputValue: model.displayName,
        inputValidator: (val) => {
          if (!val || !val.trim()) return '名称不能为空'
          const exists = mebModelsList.value.some(
            (m, i) => i !== idx && m.displayName === val.trim(),
          )
          if (exists) return '该名称已存在'
          return true
        },
      },
    )

    if (newName && newName.trim() !== model.displayName) {
      model.displayName = newName.trim()
      saveMebModels()
      statsCalculator.forceCalculation()
      ElMessage.success(`已重命名为: ${newName.trim()}`)
    }

    currentEditingModelFactory.value = 'MEB'
    currentEditingModelKey.value = model.key
    currentEditingModelName.value = model.displayName
    currentEditingModelIndex.value = idx
    currentModelCodes.value = (model.codes || []).map((c) => ({ code: c }))
    if (currentModelCodes.value.length === 0)
      currentModelCodes.value = [{ code: '' }]
    showCodeMappingDialog.value = true
  } catch (error) {
    if (error !== 'cancel') console.error('编辑取消:', error)
  }
}

const deleteMebModel = async (idx) => {
  const model = mebModelsList.value[idx]
  await ElMessageBox.confirm(
    `确定要删除车型"${model.displayName}"吗？`,
    '确认删除',
    { type: 'warning' },
  )
  mebModelsList.value.splice(idx, 1)
  saveMebModels()
  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()
  ElMessage.success('已删除')
}

const addCodeToCurrentModel = () => {
  currentModelCodes.value.push({ code: '' })
}

const removeCodeFromCurrentModel = (index) => {
  if (currentModelCodes.value.length > 1) {
    currentModelCodes.value.splice(index, 1)
  } else {
    ElMessage.warning('至少需要保留一个代码映射')
  }
}

const handleCodeInput = (row, val) => {
  if (val === '无效') {
    row.code = '无效'
  } else if (val && val.length > 2) {
    row.code = val.toUpperCase().substring(0, 2)
  } else {
    row.code = val ? val.toUpperCase() : ''
  }
}

const saveModelCodes = () => {
  const validCodes = currentModelCodes.value
    .map((item) => item.code.trim())
    .filter((code) => code !== '')

  if (currentEditingModelFactory.value === '三厂') {
    const model = factory3ModelsList.value[currentEditingModelIndex.value]
    if (model) {
      model.codes = validCodes
      saveFactory3Models()
    }
  } else if (currentEditingModelFactory.value === '二厂') {
    const model = factory2ModelsList.value[currentEditingModelIndex.value]
    if (model) {
      model.codes = validCodes
      saveFactory2Models()
    }
  } else if (currentEditingModelFactory.value === 'MEB') {
    const model = mebModelsList.value[currentEditingModelIndex.value]
    if (model) {
      model.codes = validCodes
      saveMebModels()
    }
  }

  rebuildCodeMapping()
  saveCodeMapping()
  statsCalculator.forceCalculation()

  ElMessage.success(`已保存 ${validCodes.length} 个代码映射`)
  showCodeMappingDialog.value = false
}

// ==================== 统计计算器类 ====================
class OptimizedFullStatsCalculator {
  constructor() {
    this.stats = reactive({
      factory2: 0,
      factory2Detail: {},
      factory3: 0,
      factory3Detail: {},
      meb: 0,
      mebDetail: {},
      total: 0,
      online: 0,
      areas: new Map(),
    })
    this.config = {
      debounceDelay: 500,
      cacheTimeout: 2000,
      batchUpdateThreshold: 5,
    }
    this.calculationState = {
      isCalculating: false,
      lastCalculation: 0,
      pendingUpdates: new Set(),
      debounceTimer: null,
    }
    this.initializeAreaStats()
  }

  initializeAreaStats() {
    for (let i = 0; i <= 7; i++) {
      this.stats.areas.set(i, {
        factory2: 0,
        factory3: 0,
        meb: 0,
        total: 0,
        online: 0,
        deviceCount: 0,
        factory2Detail: {},
        factory3Detail: {},
        mebDetail: {},
      })
    }
  }

  onDeviceDataChange(deviceKey) {
    this.calculationState.pendingUpdates.add(deviceKey)
    if (
      this.calculationState.pendingUpdates.size >=
      this.config.batchUpdateThreshold
    ) {
      this.triggerImmediateCalculation()
      return
    }
    this.scheduleCalculation()
  }

  scheduleCalculation() {
    if (this.calculationState.debounceTimer)
      clearTimeout(this.calculationState.debounceTimer)
    this.calculationState.debounceTimer = setTimeout(
      () => this.executeCalculation(),
      this.config.debounceDelay,
    )
  }

  triggerImmediateCalculation() {
    if (this.calculationState.debounceTimer) {
      clearTimeout(this.calculationState.debounceTimer)
      this.calculationState.debounceTimer = null
    }
    this.executeCalculation()
  }

  async executeCalculation() {
    if (this.calculationState.isCalculating) return
    this.calculationState.isCalculating = true
    try {
      const results = this.calculateAllStatsInOnePass()
      this.updateReactiveStats(results)
      this.calculationState.pendingUpdates.clear()
    } catch (error) {
      console.error('❌ 统计计算失败:', error)
    } finally {
      this.calculationState.isCalculating = false
      this.calculationState.debounceTimer = null
    }
  }

  calculateAllStatsInOnePass() {
    const results = {
      factory2: 0,
      factory2Detail: {},
      factory3: 0,
      factory3Detail: {},
      meb: 0,
      mebDetail: {},
      total: 0,
      online: 0,
      areas: new Map(),
    }

    factory3ModelsList.value.forEach((model) => {
      results.factory3Detail[model.key] = {
        total: 0,
        rework: 0,
        doubleBlackRoof: 0,
        other: 0,
        devices: [],
      }
    })

    factory2ModelsList.value.forEach((model) => {
      results.factory2Detail[model.key] = {
        total: 0,
        rework: 0,
        doubleBlackRoof: 0,
        other: 0,
        devices: [],
      }
    })

    mebModelsList.value.forEach((model) => {
      results.mebDetail[model.key] = {
        total: 0,
        rework: 0,
        doubleBlackRoof: 0,
        other: 0,
        devices: [],
      }
    })

    for (let areaNum = 0; areaNum <= 7; areaNum++) {
      const areaStats = {
        factory2: 0,
        factory3: 0,
        meb: 0,
        total: 0,
        online: 0,
        deviceCount: 0,
        factory2Detail: {},
        factory3Detail: {},
        mebDetail: {},
      }
      factory3ModelsList.value.forEach((model) => {
        areaStats.factory3Detail[model.key] = {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: [],
        }
      })
      factory2ModelsList.value.forEach((model) => {
        areaStats.factory2Detail[model.key] = {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: [],
        }
      })
      mebModelsList.value.forEach((model) => {
        areaStats.mebDetail[model.key] = {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: [],
        }
      })
      results.areas.set(areaNum, areaStats)
    }

    if (deviceData.value) {
      deviceData.value.forEach((device, index) => {
        if (!device || !deviceParams.value[index]) return
        const param = deviceParams.value[index]
        const area = param.area !== undefined ? param.area : 0
        const areaStats = results.areas.get(area)
        if (areaStats) areaStats.deviceCount++
        if (device.connectionStatus === 'online') {
          results.online++
          if (areaStats) areaStats.online++
        }

        const hasValue = device.value && parseFloat(device.value) > 0
        if (hasValue && device.value && param.factor) {
          const numValue = parseFloat(device.value)
          if (!isNaN(numValue) && numValue > 0) {
            const typeCode =
              device.value.length >= 16 ? device.value.substring(14, 16) : ''
            const carTypeKey = codeToModelMap[typeCode]
            if (!carTypeKey) return

            const workType = this.getWorkType(device.value)
            const type = workType.type
            const skidCount = this.calculateSkidCount(
              param.factor,
              device.value,
              param.weight,
            )
            if (skidCount <= 0) return

            const deviceInfo = {
              plc: param.plc,
              RBindex: param.RBindex || '-',
              value: device.value,
              skidNo: device.skidNo,
              type: type,
              skidCount: skidCount,
              timestamp: device.lastUpdateTime,
              area: area,
            }

            if (factory3ModelsList.value.some((m) => m.key === carTypeKey)) {
              results.factory3 += skidCount
              if (areaStats) areaStats.factory3 += skidCount
              const modelStat = results.factory3Detail[carTypeKey]
              if (modelStat) {
                modelStat.total += skidCount
                if (type === 'rework') modelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  modelStat.doubleBlackRoof += skidCount
                else modelStat.other += skidCount
                modelStat.devices.push(deviceInfo)
              }
              if (areaStats && areaStats.factory3Detail[carTypeKey]) {
                const areaModelStat = areaStats.factory3Detail[carTypeKey]
                areaModelStat.total += skidCount
                if (type === 'rework') areaModelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  areaModelStat.doubleBlackRoof += skidCount
                else areaModelStat.other += skidCount
              }
              results.total += skidCount
              if (areaStats) areaStats.total += skidCount
            } else if (
              factory2ModelsList.value.some((m) => m.key === carTypeKey)
            ) {
              results.factory2 += skidCount
              if (areaStats) areaStats.factory2 += skidCount
              const modelStat = results.factory2Detail[carTypeKey]
              if (modelStat) {
                modelStat.total += skidCount
                if (type === 'rework') modelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  modelStat.doubleBlackRoof += skidCount
                else modelStat.other += skidCount
                modelStat.devices.push(deviceInfo)
              }
              if (areaStats && areaStats.factory2Detail[carTypeKey]) {
                const areaModelStat = areaStats.factory2Detail[carTypeKey]
                areaModelStat.total += skidCount
                if (type === 'rework') areaModelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  areaModelStat.doubleBlackRoof += skidCount
                else areaModelStat.other += skidCount
              }
              results.total += skidCount
              if (areaStats) areaStats.total += skidCount
            } else if (mebModelsList.value.some((m) => m.key === carTypeKey)) {
              results.meb += skidCount
              if (areaStats) areaStats.meb += skidCount
              const modelStat = results.mebDetail[carTypeKey]
              if (modelStat) {
                modelStat.total += skidCount
                if (type === 'rework') modelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  modelStat.doubleBlackRoof += skidCount
                else modelStat.other += skidCount
                modelStat.devices.push(deviceInfo)
              }
              if (areaStats && areaStats.mebDetail[carTypeKey]) {
                const areaModelStat = areaStats.mebDetail[carTypeKey]
                areaModelStat.total += skidCount
                if (type === 'rework') areaModelStat.rework += skidCount
                else if (type === 'doubleBlackRoof')
                  areaModelStat.doubleBlackRoof += skidCount
                else areaModelStat.other += skidCount
              }
              results.total += skidCount
              if (areaStats) areaStats.total += skidCount
            }
          }
        }
      })
    }

    this.roundResults(results)
    return results
  }

  getWorkType(value) {
    if (!value || value.length < 28) return { type: 'other', code: '0' }
    const typeCode = value.charAt(27)
    if (typeCode === '1') return { type: 'rework', code: '1' }
    if (typeCode === '2') return { type: 'doubleBlackRoof', code: '2' }
    return { type: 'other', code: '0' }
  }

  calculateSkidCount(factor, value, weight) {
    const numValue = parseFloat(value)
    const weightNum = parseFloat(weight || 0)
    if (isNaN(numValue) || numValue <= 0) return 0
    if (weightNum === 2) return 1
    if (numValue < 5999 && weightNum === 1) return 1
    if (factor && typeof factor === 'object') {
      if (numValue > 5999) return parseFloat(factor.e5 || 0) || 0
      else return parseFloat(factor.norm || 0) || 0
    }
    return parseFloat(factor) || 0
  }

  roundResults(results) {
    results.factory2 = Math.round(results.factory2)
    results.factory3 = Math.round(results.factory3)
    results.meb = Math.round(results.meb)
    results.total = Math.round(results.total)

    Object.keys(results.factory2Detail).forEach((key) => {
      results.factory2Detail[key].total = Math.round(
        results.factory2Detail[key].total,
      )
      results.factory2Detail[key].rework = Math.round(
        results.factory2Detail[key].rework,
      )
      results.factory2Detail[key].doubleBlackRoof = Math.round(
        results.factory2Detail[key].doubleBlackRoof,
      )
      results.factory2Detail[key].other = Math.round(
        results.factory2Detail[key].other,
      )
    })
    Object.keys(results.factory3Detail).forEach((key) => {
      results.factory3Detail[key].total = Math.round(
        results.factory3Detail[key].total,
      )
      results.factory3Detail[key].rework = Math.round(
        results.factory3Detail[key].rework,
      )
      results.factory3Detail[key].doubleBlackRoof = Math.round(
        results.factory3Detail[key].doubleBlackRoof,
      )
      results.factory3Detail[key].other = Math.round(
        results.factory3Detail[key].other,
      )
    })
    Object.keys(results.mebDetail).forEach((key) => {
      results.mebDetail[key].total = Math.round(results.mebDetail[key].total)
      results.mebDetail[key].rework = Math.round(results.mebDetail[key].rework)
      results.mebDetail[key].doubleBlackRoof = Math.round(
        results.mebDetail[key].doubleBlackRoof,
      )
      results.mebDetail[key].other = Math.round(results.mebDetail[key].other)
    })
  }

  updateReactiveStats(newResults) {
    this.stats.factory2 = newResults.factory2
    this.stats.factory2Detail = newResults.factory2Detail
    this.stats.factory3 = newResults.factory3
    this.stats.factory3Detail = newResults.factory3Detail
    this.stats.meb = newResults.meb
    this.stats.mebDetail = newResults.mebDetail
    this.stats.total = newResults.total
    this.stats.online = newResults.online
    newResults.areas.forEach((areaStats, areaNum) => {
      this.stats.areas.set(areaNum, areaStats)
    })
  }

  forceCalculation() {
    return this.executeCalculation()
  }

  getAreaStats(areaNumber) {
    return (
      this.stats.areas.get(areaNumber) || {
        total: 0,
        online: 0,
        deviceCount: 0,
      }
    )
  }

  getModelDetail(factory, modelKey) {
    let detail = null
    if (factory === '三厂') {
      const data = this.stats.factory3Detail[modelKey]
      const model = factory3ModelsList.value.find((m) => m.key === modelKey)
      if (data) {
        detail = {
          factory: '三厂',
          modelKey: modelKey,
          modelName: model?.displayName || modelKey,
          total: data.total,
          rework: data.rework,
          doubleBlackRoof: data.doubleBlackRoof,
          other: data.other,
          devices: [...(data.devices || [])],
        }
      }
    } else if (factory === '二厂') {
      const data = this.stats.factory2Detail[modelKey]
      const model = factory2ModelsList.value.find((m) => m.key === modelKey)
      if (data) {
        detail = {
          factory: '二厂',
          modelKey: modelKey,
          modelName: model?.displayName || modelKey,
          total: data.total,
          rework: data.rework,
          doubleBlackRoof: data.doubleBlackRoof,
          other: data.other,
          devices: [...(data.devices || [])],
        }
      }
    } else if (factory === 'MEB') {
      const data = this.stats.mebDetail[modelKey]
      const model = mebModelsList.value.find((m) => m.key === modelKey)
      if (data) {
        detail = {
          factory: 'MEB',
          modelKey: modelKey,
          modelName: model?.displayName || modelKey,
          total: data.total,
          rework: data.rework,
          doubleBlackRoof: data.doubleBlackRoof,
          other: data.other,
          devices: [...(data.devices || [])],
        }
      }
    }
    return detail
  }
}

// ==================== 延时判断系统 ====================
const delayCheckTimers = ref(new Map())
const delayCheckResults = ref(new Map())
const deviceDelayStatus = ref(new Map())

const checkNeedsDelayCheck = (deviceRow) => {
  if (!deviceRow || !deviceRow.skidNoUpdateTime) return false
  return Date.now() - new Date(deviceRow.skidNoUpdateTime).getTime() < 500
}

const shouldShowSkidNoRedImmediate = (deviceRow) => {
  if (!deviceRow) return false
  const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)
  if (skidNoValue === 0) return false
  const fisDisplay = deviceRow.value
    ? deviceRow.value.length > 14
      ? deviceRow.value.substring(0, 14)
      : deviceRow.value
    : '0'
  const typeCode =
    deviceRow.value && deviceRow.value.length >= 16
      ? deviceRow.value.substring(14, 16)
      : ''
  const carType = convertCarType(typeCode)
  const isFISEmpty = fisDisplay === '--------------'
  const isUnmappedType =
    typeCode && typeCode.length === 2 && !carType && typeCode !== '无效'
  return isFISEmpty || isUnmappedType
}

const setupDelayCheck = (deviceKey, deviceRow) => {
  clearDelayCheckTimer(deviceKey)
  const timer = setTimeout(() => performDelayCheck(deviceKey, deviceRow), 500)
  delayCheckTimers.value.set(deviceKey, timer)
}

const clearDelayCheckTimer = (deviceKey) => {
  if (delayCheckTimers.value.has(deviceKey)) {
    clearTimeout(delayCheckTimers.value.get(deviceKey))
    delayCheckTimers.value.delete(deviceKey)
  }
}

const performDelayCheck = (deviceKey, originalDeviceRow) => {
  const currentDeviceRow = findDeviceByKey(deviceKey)
  if (!currentDeviceRow) return
  delayCheckResults.value.set(deviceKey, {
    deviceKey,
    originalSkidNo: originalDeviceRow.skidNo,
    currentSkidNo: currentDeviceRow.row.skidNo,
    skidNoChanged: originalDeviceRow.skidNo !== currentDeviceRow.row.skidNo,
    shouldBeRed: shouldShowSkidNoRedImmediate(currentDeviceRow.row),
    checkTime: new Date(),
    reason: getRedReason(currentDeviceRow.row),
  })
  delayCheckTimers.value.delete(deviceKey)
  deviceDelayStatus.value.delete(deviceKey)
}

const findDeviceByKey = (deviceKey) => {
  const [plc, tag] = deviceKey.split('_')
  return findDeviceRow(plc, tag)
}

const getRedReason = (deviceRow) => {
  const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)
  if (skidNoValue === 0) return '滑撬号码为0'
  const fisDisplay = deviceRow.value
    ? deviceRow.value.length > 14
      ? deviceRow.value.substring(0, 14)
      : deviceRow.value
    : '0'
  const typeCode =
    deviceRow.value && deviceRow.value.length >= 16
      ? deviceRow.value.substring(14, 16)
      : ''
  const carType = convertCarType(typeCode)
  const reasons = []
  if (fisDisplay === '--------------') reasons.push('FIS数据为空')
  if (typeCode && typeCode.length === 2 && !carType && typeCode !== '无效')
    reasons.push('车型代码未映射')
  return reasons.length > 0 ? reasons.join('，') : '正常'
}

const delayCheckDetails = computed(() => {
  return Array.from(delayCheckResults.value.values())
    .filter((item) => item.checkTime)
    .sort((a, b) => new Date(b.checkTime) - new Date(a.checkTime))
})

// ==================== 响应式数据 ====================
const wsUrl = ref('172.21.12.73/ws/emosweb')
const socket = ref(null)
const connectionStatus = ref('disconnected')
const deviceData = ref([])
const tableLoading = ref(false)

let reconnectAttempts = 0
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_DELAY = 3000

const deviceRowMap = ref(new Map())
const deviceParams = ref([...Object.values(deviceConfig.config).flat()])
const areaGroupedData = ref({})

const statsCalculator = new OptimizedFullStatsCalculator()

const factory2Detail = computed(() => statsCalculator.stats.factory2Detail)
const factory3Detail = computed(() => statsCalculator.stats.factory3Detail)
const mebDetail = computed(() => statsCalculator.stats.mebDetail)

// 表格数据（包含异常判断）
const tableData = computed(() => {
  if (!deviceData.value || deviceData.value.length === 0) return []

  const devices = getAreaDevices(0)
  return devices.map((device) => {
    const deviceRow = findDeviceRow(device.plc, device.tag)
    const value = deviceRow?.row.value || ''
    const typeCode = value.length >= 16 ? value.substring(14, 16) : ''
    const carType =
      convertCarType(typeCode) || (typeCode === '无效' ? '无效' : '未知')
    const isRework = value.length >= 28 && value.charAt(27) === '1' ? '1' : '0'
    const isDoubleBlackRoof =
      value.length >= 28 && value.charAt(27) === '2' ? '1' : '0'
    const skidNo = deviceRow?.row.skidNo || '0000'
    const cleanSkidNo = skidNo
      .toString()
      .replace(/\D/g, '')
      .padStart(4, '0')
      .slice(-4)
    const connectionStatus = deviceRow?.row.connectionStatus || 'waiting'
    const lastUpdateTime = deviceRow?.row.lastUpdateTime

    // 判断是否为异常车辆（滑撬号码不为0且满足异常条件）
    const skidNoValue = parseSkidNoToNumber(cleanSkidNo)
    let isAbnormal = false
    if (skidNoValue !== 0) {
      const fisDisplay = value.length > 14 ? value.substring(0, 14) : value
      const isFISEmpty = fisDisplay === '--------------'
      const isUnmappedType =
        typeCode &&
        typeCode.length === 2 &&
        !convertCarType(typeCode) &&
        typeCode !== '无效'
      isAbnormal = isFISEmpty || isUnmappedType
    }

    return {
      plc: device.plc,
      RBindex: device.RBindex,
      FIS: value.length > 14 ? value.substring(0, 14) : value || '0',
      carType: carType,
      isRework: isRework,
      isDoubleBlackRoof: isDoubleBlackRoof,
      skidNo: cleanSkidNo,
      isAbnormal: isAbnormal,
      lastUpdateTime: lastUpdateTime,
      connectionStatus: connectionStatus,
    }
  })
})

const tableRowClassName = ({ row }) => {
  return `status-${row.connectionStatus}`
}

const getFisTagType = (fis) => {
  if (!fis || fis === '0' || fis === '--------------') return 'info'
  return 'success'
}

const skidBasedTotalCount = computed(() => {
  let total = 0
  deviceData.value?.forEach((device) => {
    if (device.skidNo && parseSkidNoToNumber(device.skidNo) > 1) total += 1
  })
  return total
})

const redSkidNoCount = computed(() => {
  let redCount = 0
  deviceData.value?.forEach((device) => {
    const skidNoValue = parseSkidNoToNumber(device.skidNo)
    if (skidNoValue !== 0) {
      const needsDelay = checkNeedsDelayCheck(device)
      if (!needsDelay && shouldShowSkidNoRedImmediate(device)) redCount += 1
      else {
        const deviceKey = `${device.plc}_${device.tag}`
        const delayResult = delayCheckResults.value.get(deviceKey)
        if (delayResult && delayResult.shouldBeRed) redCount += 1
      }
    }
  })
  return redCount
})

const connectionStatusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return '已连接'
    case 'connecting':
      return '连接中...'
    default:
      return '未连接'
  }
})

// ==================== 页面控制 ====================
const switchPage = (page) => {
  currentPage.value = page
  ElMessage.success(
    `已切换到${page === 'area0' ? 'Area0监控页面' : '数据看板页面'}`,
  )
}

const showModelDetail = (factory, modelKey, type = null) => {
  const detail = statsCalculator.getModelDetail(factory, modelKey)
  if (detail) {
    currentModelDetail.value = detail
    modelDetailTitle.value = `${factory}${detail.modelName}车型详细数据`
    showModelDetailDialog.value = true
  } else {
    ElMessage.warning(`未找到数据`)
  }
}

const getTypeTagType = (type) => {
  switch (type) {
    case 'rework':
      return 'danger'
    case 'doubleBlackRoof':
      return 'warning'
    case 'other':
      return 'success'
    default:
      return 'info'
  }
}

const getTypeText = (type) => {
  switch (type) {
    case 'rework':
      return '返工'
    case 'doubleBlackRoof':
      return '二次黑顶'
    case 'other':
      return '其它'
    default:
      return type
  }
}

const exportData = () => {
  const data = tableData.value
  if (data.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  const csvContent = [
    Object.keys(data[0]).join(','),
    ...data.map((row) => Object.values(row).join(',')),
  ].join('\n')
  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `Area0_设备数据_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  ElMessage.success('数据已导出')
}

// ==================== 表格数据初始化 ====================
const initializeDeviceTable = () => {
  deviceData.value = []
  deviceRowMap.value.clear()
  deviceParams.value.forEach((param, index) => {
    const deviceKey = `${param.plc}_${param.tag}`
    const deviceRow = {
      id: deviceKey,
      plc: param.plc,
      tag: param.tag,
      value: null,
      type: param.type,
      connectionStatus: 'waiting',
      lastUpdateTime: null,
      hasData: false,
      updateCount: 0,
      timestamp: null,
      quality: null,
      source: null,
      serverTimestamp: null,
      RBindex: param.RBindex || null,
      factor: param.factor || null,
      weight: param.weight || null,
      area: param.area || null,
      sequence: param.sequence || null,
      DataSkidNo: param.DataSkidNo || null,
      skidNo: '0000',
      skidNoUpdateTime: null,
    }
    deviceData.value.push(deviceRow)
    deviceRowMap.value.set(deviceKey, index)
  })
}

const findDeviceRow = (plc, tag) => {
  const deviceKey = `${plc}_${tag}`
  const rowIndex = deviceRowMap.value.get(deviceKey)
  if (rowIndex !== undefined && rowIndex < deviceData.value.length) {
    return { row: deviceData.value[rowIndex], index: rowIndex }
  }
  return null
}

const findDeviceByDataSkidNo = (plc, dataSkidNoTag) => {
  const normalizedTag = dataSkidNoTag.startsWith('.')
    ? dataSkidNoTag.substring(1)
    : dataSkidNoTag
  const fullTag = '.' + normalizedTag
  for (let i = 0; i < deviceData.value.length; i++) {
    const device = deviceData.value[i]
    if (device.plc === plc && device.DataSkidNo === fullTag)
      return { row: device, index: i }
  }
  return null
}

const parseSkidNoToNumber = (skidNo) => {
  if (!skidNo) return 0
  const cleanValue = skidNo.toString().replace(/\D/g, '')
  return parseInt(cleanValue) || 0
}

const groupDevicesByArea = () => {
  areaGroupedData.value = {}
  deviceParams.value.forEach((device) => {
    const area = device.area !== undefined ? device.area : 0
    if (!areaGroupedData.value[area]) areaGroupedData.value[area] = []
    areaGroupedData.value[area].push(device)
  })
  Object.keys(areaGroupedData.value).forEach((area) => {
    areaGroupedData.value[area].sort(
      (a, b) => (a.sequence || 0) - (b.sequence || 0),
    )
  })
}

const getAreaDevices = (areaNumber) => areaGroupedData.value[areaNumber] || []
const getAreaSkidStats = (areaNumber) =>
  statsCalculator.getAreaStats(areaNumber)

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleString('zh-CN')
}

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

// ==================== WebSocket ====================
const connectWebSocket = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) return
  connectionStatus.value = 'connecting'
  tableLoading.value = true
  try {
    let url = wsUrl.value
    if (!url.startsWith('ws://') && !url.startsWith('wss://'))
      url = `ws://${url}`
    socket.value = new WebSocket(url)
    socket.value.onopen = onSocketOpen
    socket.value.onmessage = onSocketMessage
    socket.value.onclose = onSocketClose
    socket.value.onerror = onSocketError
  } catch (error) {
    console.error('WebSocket连接失败:', error)
    connectionStatus.value = 'disconnected'
    tableLoading.value = false
  }
}

const onSocketOpen = () => {
  connectionStatus.value = 'connected'
  tableLoading.value = false
  reconnectAttempts = 0
  ElNotification({
    title: '连接成功',
    message: 'WebSocket连接已建立',
    type: 'success',
  })
  deviceParams.value.forEach((param, idx) =>
    setTimeout(() => sendDeviceSubscription(param), idx * 50),
  )
  startHeartbeat()
}

const onSocketMessage = (event) => {
  try {
    const data = JSON.parse(event.data)
    if (!data.tag) return
    const tagParts = data.tag.split('.')
    const extractedPlc = tagParts[0]
    const extractedTag = '.' + tagParts.slice(1).join('.')
    const isSkidNoData =
      data.tag.includes('SkidNo') || data.tag.includes('SKID')
    const currentTime = new Date()

    if (isSkidNoData) {
      const deviceResult = findDeviceByDataSkidNo(extractedPlc, extractedTag)
      if (deviceResult) {
        const { row } = deviceResult
        const deviceKey = `${row.plc}_${row.tag}`
        row.skidNo = data.value || '0000'
        row.skidNoUpdateTime = currentTime
        if (parseSkidNoToNumber(row.skidNo) !== 0)
          setupDelayCheck(deviceKey, row)
      }
    } else {
      const deviceResult = findDeviceRow(extractedPlc, extractedTag)
      if (deviceResult) {
        const { row } = deviceResult
        row.value = data.value || 'N/A'
        row.lastUpdateTime = currentTime
        row.connectionStatus = 'online'
        row.updateCount++
        if (!row.hasData) row.hasData = true
        statsCalculator.onDeviceDataChange(`${extractedPlc}_${extractedTag}`)
      }
    }
  } catch (error) {
    console.error('数据解析失败:', error)
  }
}

const onSocketClose = () => {
  connectionStatus.value = 'disconnected'
  tableLoading.value = false
  if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
    reconnectAttempts++
    setTimeout(() => connectWebSocket(), RECONNECT_DELAY * reconnectAttempts)
  }
  delayCheckTimers.value.forEach((timer) => clearTimeout(timer))
  delayCheckTimers.value.clear()
}

const onSocketError = (error) => {
  console.error('WebSocket错误:', error)
  connectionStatus.value = 'disconnected'
  tableLoading.value = false
}

const sendDeviceSubscription = (param) => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    socket.value.send(
      JSON.stringify({
        id: param.id || '',
        type: param.type || 'advise',
        plc: param.plc,
        tag: param.tag,
      }),
    )
    if (param.DataSkidNo) {
      setTimeout(() => {
        try {
          socket.value.send(
            JSON.stringify({
              id: param.id || '',
              type: param.type || 'advise',
              plc: param.plc,
              tag: param.DataSkidNo,
            }),
          )
        } catch (error) {
          console.error(`发送滑撬号码订阅失败:`, error)
        }
      }, 50)
    }
  }
}

let heartbeatTimer = null
const startHeartbeat = () => {
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  heartbeatTimer = setInterval(() => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      socket.value.send(JSON.stringify({ type: 'info', info: 'alive' }))
    } else clearInterval(heartbeatTimer)
  }, 2000)
}

const refreshData = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    deviceParams.value.forEach((param, idx) =>
      setTimeout(() => sendDeviceSubscription(param), idx * 50),
    )
    ElMessage.success('已重新发送订阅请求')
  } else ElMessage.warning('请先连接WebSocket服务器')
}

// ==================== 生命周期 ====================
onMounted(() => {
  initUserData()
  initializeDeviceTable()
  groupDevicesByArea()
  statsCalculator.forceCalculation()
  setTimeout(() => connectWebSocket(), 1000)
})

onUnmounted(() => {
  if (socket.value) {
    socket.value.onmessage = null
    socket.value.onclose = null
    socket.value.onerror = null
    socket.value.close()
    socket.value = null
  }
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  delayCheckTimers.value.forEach((timer) => clearTimeout(timer))
  delayCheckTimers.value.clear()
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #e8edf5 0%, #dce3ec 100%);
  background-attachment: fixed;
}
.system-header {
  background: rgba(255, 255, 255, 0.95);
  height: 70px;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 8px 0 rgba(0, 0, 0, 0.06);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}
.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 30px;
  flex-wrap: wrap;
}
.page-switch {
  display: flex;
  gap: 10px;
}
.system-title {
  display: flex;
  align-items: center;
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #5a7a9a 0%, #7c8ea0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.title-icon {
  margin-right: 12px;
  font-size: 28px;
  color: #6b7b8c;
}
.total-stat-label {
  font-size: 18px;
  font-weight: 500;
  color: #4a5568;
}
.total-stat-value {
  font-size: 42px;
  font-weight: 900;
  color: #5a7a9a;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  line-height: 1;
}
.header-right-stats {
  display: flex;
  align-items: center;
  gap: 20px;
}
.device-stats-tags {
  display: flex;
  gap: 12px;
}
.main-container {
  flex: 1;
  padding: 20px;
  background: linear-gradient(135deg, #e8edf5 0%, #dce3ec 100%);
}
.data-card {
  height: calc(100vh - 100px);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
}
.data-card .el-card__body {
  height: 100%;
  overflow: auto;
  padding: 20px;
}
.data-card .el-card__header {
  padding: 20px;
  background: linear-gradient(135deg, #7c8ea0 0%, #6b7b8c 100%);
  color: white;
  border-radius: 20px 20px 0 0;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
}
.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.data-display {
  padding: 0;
}
.dashboard-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.detailed-dashboard {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  min-height: 0;
  align-items: start;
}
.factory3-card {
  background: #f0ede8;
  border: 1px solid #e0dbd3;
}
.factory2-card {
  background: #e8edf0;
  border: 1px solid #dde3e8;
}
.meb-card {
  background: #e8f0ec;
  border: 1px solid #dde8e2;
}
.detailed-card {
  border-radius: 15px;
  overflow: hidden;
  transition: all 0.3s ease;
  border: none;
  display: flex;
  flex-direction: column;
}
.detailed-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
}
.detailed-card .el-card__header {
  background: transparent;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(100, 100, 100, 0.1);
  flex-shrink: 0;
}
.detailed-card-header {
  color: #4a5568 !important;
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.detailed-card .el-card__body {
  padding: 16px;
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}
.detailed-stats-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding-right: 4px;
}
.model-stats-section {
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(100, 100, 100, 0.08);
  border-radius: 8px;
  padding: 8px;
  transition: all 0.2s;
}
.model-stats-section:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateY(-1px);
}
.model-title {
  color: #4a5568;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.editable-model-name {
  cursor: pointer;
  border-bottom: 1px dashed transparent;
  transition: all 0.2s;
  padding: 0 4px;
  border-radius: 4px;
}
.editable-model-name:hover {
  background: rgba(100, 120, 140, 0.1);
  border-bottom-color: #8a9aaa;
}
.model-delete-btn {
  padding: 0;
  margin-left: 4px;
}
.model-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}
.model-stat-item {
  background: rgba(255, 255, 255, 0.4);
  border-radius: 6px;
  padding: 6px 4px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}
.model-stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  border-color: rgba(100, 100, 100, 0.2);
}
.model-stat-item.rework {
  background: rgba(200, 160, 150, 0.25);
}
.model-stat-item.black-roof {
  background: rgba(180, 160, 120, 0.25);
}
.model-stat-item.other {
  background: rgba(140, 170, 150, 0.25);
}
.model-stat-label {
  color: #5a6874;
  font-size: 11px;
  font-weight: 500;
  margin-bottom: 2px;
}
.model-stat-value {
  color: #3a5268;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.2;
}
.empty-tip {
  padding: 20px;
  text-align: center;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 12px;
  margin: 10px;
}

/* Area0页面样式 */
.area0-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.area0-page .data-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.area0-page .data-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 16px;
}
.area-table-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
}
.area-table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 4px;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 10px;
}
.area-table-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4a5568;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}
.area-table-stats {
  display: flex;
  gap: 10px;
}
.area-table-scroll {
  flex: 1;
  overflow: hidden;
  min-height: 0;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.06);
}
.area-table-scroll .el-table {
  height: 100%;
}
.area-table-scroll .el-table__body-wrapper {
  overflow-y: auto !important;
}
.status-online {
  background-color: rgba(80, 140, 110, 0.03);
}
.status-waiting {
  background-color: rgba(180, 140, 80, 0.03);
}
.status-offline {
  background-color: rgba(180, 110, 100, 0.03);
}

/* 对话框样式 */
.model-detail-container {
  padding: 10px;
}
.model-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}
.detail-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.detail-stat-item {
  flex: 1;
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 12px;
  min-width: 100px;
}
.detail-stat-item.rework {
  background: #f5efed;
}
.detail-stat-item.black-roof {
  background: #f5f2ea;
}
.detail-stat-item.other {
  background: #edf2ef;
}
.stat-label {
  font-size: 14px;
  color: #666;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #4a6a80;
}
.detail-stat-item.rework .stat-value {
  color: #a06858;
}
.detail-stat-item.black-roof .stat-value {
  color: #a08848;
}
.detail-stat-item.other .stat-value {
  color: #588068;
}
.device-list {
  margin-top: 20px;
}
.code-mapping-container {
  padding: 10px;
}
.mapping-info {
  margin-bottom: 20px;
}
.code-list-section {
  margin-top: 20px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.tip-text {
  margin-top: 15px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 6px;
}
.text-gray-400 {
  color: #9ca3af;
}

/* 响应式 */
@media (max-width: 1200px) {
  .detailed-dashboard {
    gap: 12px;
  }
  .total-stat-value {
    font-size: 32px;
  }
  .total-stat-label {
    font-size: 14px;
  }
}
@media (max-width: 900px) {
  .detailed-dashboard {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  .header-left {
    gap: 15px;
    flex-wrap: wrap;
  }
  .system-title {
    font-size: 18px;
  }
}
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    height: auto;
    padding: 12px;
    gap: 10px;
  }
  .header-left {
    justify-content: center;
  }
  .header-right-stats {
    justify-content: center;
  }
  .area-table-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .area-table-title {
    font-size: 14px;
  }
  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
