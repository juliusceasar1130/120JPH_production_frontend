<template>
  <div class="app-container" v-if="!hasError">
    <!-- ===== 头部 ===== -->
    <div class="header">
      <div class="header-left">
        <el-icon class="header-icon"><Monitor /></el-icon>
        <span class="header-title">PVC到打磨出口升降机计数</span>
      </div>
      <div class="header-right">
        <div class="stats-info">
          <el-tag size="default" type="success" effect="plain">
            <el-icon><Monitor /></el-icon>
            在线设备: {{ onlineCount }}
          </el-tag>
          <el-tag size="default" type="info" effect="plain">
            <el-icon><DataAnalysis /></el-icon>
            总设备: {{ totalDeviceCount }}
          </el-tag>
          <el-tag
            v-if="offlineCount > 0"
            size="default"
            type="danger"
            effect="plain"
            @click="showOfflineList = !showOfflineList"
            style="cursor: pointer"
          >
            <el-icon><Warning /></el-icon>
            离线: {{ offlineCount }}
            <el-icon style="margin-left: 4px">
              <ArrowDown v-if="!showOfflineList" />
              <ArrowUp v-else />
            </el-icon>
          </el-tag>
        </div>
        <div class="connection-status">
          <el-tag
            :type="connectionStatus === 'connected' ? 'success' : 'danger'"
            effect="dark"
            size="default"
          >
            <el-icon>
              <CircleCheck v-if="connectionStatus === 'connected'" />
              <CircleClose v-else />
            </el-icon>
            {{ connectionStatus === 'connected' ? '已连接' : '未连接' }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 离线设备列表 -->
    <el-collapse-transition>
      <div
        v-if="showOfflineList && offlineDevices.length > 0"
        class="offline-list"
      >
        <el-alert
          title="离线设备列表"
          type="warning"
          :closable="false"
          show-icon
        >
          <template #default>
            <div class="offline-tags">
              <el-tag
                v-for="dev in offlineDevices"
                :key="dev.id"
                size="small"
                type="danger"
                effect="plain"
                style="margin: 4px"
              >
                {{ dev.plc }} - {{ dev.RBindex || dev.tag }}
              </el-tag>
            </div>
          </template>
        </el-alert>
      </div>
    </el-collapse-transition>

    <!-- ===== 表格 ===== -->
    <div class="table-wrapper">
      <el-table
        :data="tableRows"
        border
        stripe
        size="default"
        style="width: 100%; height: 100%"
        v-loading="tableLoading"
        row-key="key"
      >
        <!-- 车型列 -->
        <el-table-column
          prop="displayName"
          label="车型"
          min-width="120"
          fixed
          align="center"
        >
          <template #default="{ row }">
            <div v-if="row.isAddRow" class="add-row-cell">
              <el-button
                size="small"
                type="primary"
                link
                @click="handleAddModel"
              >
                <el-icon><Plus /></el-icon>
                添加车型
              </el-button>
            </div>
            <div v-else-if="row.isTotalRow" class="total-row-cell">
              <span class="total-label">合计</span>
            </div>
            <div v-else class="model-cell">
              <span class="model-name" @dblclick="handleEditModel(row)">
                {{ row.displayName }}
              </span>
              <el-button
                size="small"
                type="danger"
                link
                class="delete-btn"
                @click="handleDeleteModel(row)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>

        <!-- PVC组 -->
        <el-table-column
          label="PVC"
          align="center"
          class-name="group-header-col"
        >
          <el-table-column
            v-for="station in pvcStations"
            :key="station.key"
            :prop="station.key"
            :label="station.displayName"
            min-width="110"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="!row.isAddRow"
                class="cell-number"
                :class="{ total: row.isTotalRow }"
              >
                {{ row[station.key] ?? 0 }}
              </span>
            </template>
          </el-table-column>
        </el-table-column>

        <!-- 打磨组 -->
        <el-table-column
          label="打磨"
          align="center"
          class-name="group-header-col"
        >
          <el-table-column
            v-for="station in sandingStations"
            :key="station.key"
            :prop="station.key"
            :label="station.displayName"
            min-width="110"
            align="center"
          >
            <template #default="{ row }">
              <span
                v-if="!row.isAddRow"
                class="cell-number"
                :class="{ total: row.isTotalRow }"
              >
                {{ row[station.key] ?? 0 }}
              </span>
            </template>
          </el-table-column>
        </el-table-column>

        <!-- 合计列 -->
        <el-table-column
          prop="total"
          label="合计"
          width="100"
          align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <span v-if="!row.isAddRow" class="cell-number total">
              {{ row.total ?? 0 }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ===== 代码映射编辑对话框 ===== -->
    <el-dialog
      v-model="showMappingDialog"
      :title="`编辑FIS代码映射 - ${currentModelName}`"
      width="600px"
      destroy-on-close
    >
      <div class="mapping-dialog">
        <el-alert
          title="说明：一个车型可以关联多个FIS代码（2位字符），输入'无效'表示该代码不参与统计"
          type="info"
          :closable="false"
          show-icon
        />
        <div class="mapping-list">
          <div
            v-for="(item, index) in currentModelCodes"
            :key="index"
            class="mapping-item"
          >
            <el-input
              v-model="item.code"
              size="small"
              placeholder="2位FIS代码"
              maxlength="4"
              style="width: 150px"
              @input="
                (val) => {
                  item.code = val.toUpperCase()
                }
              "
            />
            <el-tag
              size="small"
              :type="
                item.code === '无效' ? 'danger' : item.code ? 'success' : 'info'
              "
              style="margin-left: 12px"
            >
              {{
                item.code === '无效'
                  ? '不参与统计'
                  : item.code
                    ? '有效'
                    : '未设置'
              }}
            </el-tag>
            <el-button
              size="small"
              type="danger"
              link
              @click="removeCodeItem(index)"
              :disabled="currentModelCodes.length <= 1"
              style="margin-left: auto"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
        <el-button size="small" type="primary" @click="addCodeItem">
          <el-icon><Plus /></el-icon>
          添加代码
        </el-button>
      </div>
      <template #footer>
        <el-button @click="showMappingDialog = false">取消</el-button>
        <el-button type="primary" @click="saveMapping">保存</el-button>
      </template>
    </el-dialog>
  </div>

  <!-- 错误状态 -->
  <div v-else class="error-container">
    <el-result icon="error" title="页面加载错误" :sub-title="errorMessage">
      <template #extra>
        <el-button type="primary" @click="reloadPage">重新加载</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  onErrorCaptured,
  reactive,
  nextTick,
} from 'vue'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import {
  Monitor,
  DataAnalysis,
  CircleCheck,
  CircleClose,
  Plus,
  Delete,
  Warning,
  ArrowDown,
  ArrowUp,
} from '@element-plus/icons-vue'

// ============================================================
// 1. 常量配置
// ============================================================

const STORAGE_KEYS = {
  models: 'pvc_models_config',
  mapping: 'pvc_car_type_mapping',
}

// 工位配置
const STATIONS = [
  { key: 'L3FUB1', displayName: '一线FUB1', group: 'PVC' },
  { key: 'L3FUB2', displayName: '二线FUB2', group: 'PVC' },
  { key: 'L3FUB3', displayName: '三线FUB3', group: 'PVC' },
  { key: 'L3FTG1', displayName: '烘房FTG1', group: 'PVC' },
  { key: 'L3F05', displayName: '储存线F05', group: 'PVC' },
  { key: 'L3F06', displayName: '储存线F06', group: '打磨' },
  { key: 'L3F07', displayName: '一线F07', group: '打磨' },
  { key: 'L3F10', displayName: '二线F10', group: '打磨' },
  { key: 'L3F11', displayName: '三线F11', group: '打磨' },
]

// 默认车型
const DEFAULT_MODELS = [
  { key: 'PA', displayName: 'PA', codes: ['2M', '2N', '2E'] },
  { key: 'NF', displayName: 'NF', codes: ['IM', 'IE'] },
  { key: 'A5', displayName: 'A5', codes: ['VS', 'VH'] },
  { key: 'A7', displayName: 'A7', codes: ['SS'] },
  { key: 'E5', displayName: 'E5', codes: ['XV'] },
  { key: 'E7', displayName: 'E7', codes: ['YM'] },
  { key: 'ID3', displayName: 'ID3', codes: ['HM', 'HC'] },
  { key: 'ID4', displayName: 'ID4', codes: ['3M'] },
  { key: 'MP21', displayName: 'MP21', codes: ['DM'] },
  { key: 'E7-EREV', displayName: 'E7-EREV', codes: ['YE'] },
]

// WebSocket配置
const WS_URL = '172.21.12.73/ws/emosweb'
const WS_RECONNECT_DELAY = 3000
const WS_MAX_RECONNECT_ATTEMPTS = 5
const HEARTBEAT_INTERVAL = 2000

// ============================================================
// 2. 设备配置 - 直接嵌入（从您提供的deviceConfig.json提取）
// ============================================================

// 为了演示，这里使用您配置中的设备列表
// 实际使用时如果配置在外部文件，可以改用 import 或 require

const DEVICE_CONFIGS = {
  L3FUB1: [
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1A_1A005TC_1A005RB.IL.SD.M1003_BodyID',
      RBindex: '1A005RB',
      tag_carrier_id: '.L3FUB1_1A_1A005TC_1A005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3FUB1_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id: '.L3FUB1_1B_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B025RB_1B025RB.ILO.SD.M1003_BodyID',
      RBindex: '1B025RB',
      tag_carrier_id: '.L3FUB1_1B_1B025RB_1B025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B030RB_1B030RB.ILO.SD.M1003_BodyID',
      RBindex: '1B030RB',
      tag_carrier_id: '.L3FUB1_1B_1B030RB_1B030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B035RB_1B035RB.ILO.SD.M1003_BodyID',
      RBindex: '1B035RB',
      tag_carrier_id: '.L3FUB1_1B_1B035RB_1B035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B040RB_1B040RB.ILO.SD.M1003_BodyID',
      RBindex: '1B040RB',
      tag_carrier_id: '.L3FUB1_1B_1B040RB_1B040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B045RB_1B045RB.ILO.SD.M1003_BodyID',
      RBindex: '1B045RB',
      tag_carrier_id: '.L3FUB1_1B_1B045RB_1B045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B055TC_1B055RB.IL.SD.M1003_BodyID',
      RBindex: '1B055RB',
      tag_carrier_id: '.L3FUB1_1B_1B055TC_1B055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1B_1B065RB_1B065RB.IL.SD.M1003_BodyID',
      RBindex: '1B065RB',
      tag_carrier_id: '.L3FUB1_1B_1B065RB_1B065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1C_16AS_1C060EH_1C060RB.IL.SD.M1003_BodyID',
      RBindex: '1C060RB',
      tag_carrier_id:
        '.L3FUB1_1C_16AS_1C060EH_1C060RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1C_16AS_1C100EL_1C100RB.IL.SD.M1003_BodyID',
      RBindex: '1C100RB',
      tag_carrier_id:
        '.L3FUB1_1C_16AS_1C100EL_1C100RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1D_1D110RB_1D110RB.IL.SD.M1003_BodyID',
      RBindex: '1D110RB',
      tag_carrier_id: '.L3FUB1_1D_1D110RB_1D110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1D_1D115RB_1D115RB.ILO.SD.M1003_BodyID',
      RBindex: '1D115RB',
      tag_carrier_id: '.L3FUB1_1D_1D115RB_1D115RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1D_1D120RB_1D120RB.ILO.SD.M1003_BodyID',
      RBindex: '1D120RB',
      tag_carrier_id: '.L3FUB1_1D_1D120RB_1D120RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1D_1D125RB_1D125RB.ILO.SD.M1003_BodyID',
      RBindex: '1D125RB',
      tag_carrier_id: '.L3FUB1_1D_1D125RB_1D125RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID',
      RBindex: '1D130RB',
      tag_carrier_id: '.L3FUB1_1D_1D130RB_1D130RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1E_1E135RB_1E135RB.ILO.SD.M1003_BodyID',
      RBindex: '1E135RB',
      tag_carrier_id: '.L3FUB1_1E_1E135RB_1E135RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1E_1E140RB_1E140RB.ILO.SD.M1003_BodyID',
      RBindex: '1E140RB',
      tag_carrier_id: '.L3FUB1_1E_1E140RB_1E140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1E_1E145RB_1E145RB.ILO.SD.M1003_BodyID',
      RBindex: '1E145RB',
      tag_carrier_id: '.L3FUB1_1E_1E145RB_1E145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1F_1F150RB_1F150RB.ILO.SD.M1003_BodyID',
      RBindex: '1F150RB',
      tag_carrier_id: '.L3FUB1_1F_1F150RB_1F150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1F_1F155RB_1F155RB.ILO.SD.M1003_BodyID',
      RBindex: '1F155RB',
      tag_carrier_id: '.L3FUB1_1F_1F155RB_1F155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1F_1F160RB_1F160RB.ILO.SD.M1003_BodyID',
      RBindex: '1F160RB',
      tag_carrier_id: '.L3FUB1_1F_1F160RB_1F160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1F_1F165RB_1F165RB.ILO.SD.M1003_BodyID',
      RBindex: '1F165RB',
      tag_carrier_id: '.L3FUB1_1F_1F165RB_1F165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1F_1F170RB_1F170RB.ILO.SD.M1003_BodyID',
      RBindex: '1F170RB',
      tag_carrier_id: '.L3FUB1_1F_1F170RB_1F170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1G_15AS_1G175EL_1G175RB.IL.SD.M1003_BodyID',
      RBindex: '1G175RB',
      tag_carrier_id:
        '.L3FUB1_1G_15AS_1G175EL_1G175RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1G_15AS_1G400EH_1G400RB.IL.SD.M1003_BodyID',
      RBindex: '1G400RB',
      tag_carrier_id:
        '.L3FUB1_1G_15AS_1G400EH_1G400RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1H_1H410RB_1H410RB.IL.SD.M1003_BodyID',
      RBindex: '1H410RB',
      tag_carrier_id: '.L3FUB1_1H_1H410RB_1H410RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1H_1H415RB_1H415RB.ILO.SD.M1003_BodyID',
      RBindex: '1H415RB',
      tag_carrier_id: '.L3FUB1_1H_1H415RB_1H415RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1H_1H425RB_1H425RB.ILO.SD.M1003_BodyID',
      RBindex: '1H425RB',
      tag_carrier_id: '.L3FUB1_1H_1H425RB_1H425RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I435RB_1I435RB.ILO.SD.M1003_BodyID',
      RBindex: '1I435RB',
      tag_carrier_id: '.L3FUB1_1I_1I435RB_1I435RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I445RB_1I445RB.ILO.SD.M1003_BodyID',
      RBindex: '1I445RB',
      tag_carrier_id: '.L3FUB1_1I_1I445RB_1I445RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I455RB_1I455RB.ILO.SD.M1003_BodyID',
      RBindex: '1I455RB',
      tag_carrier_id: '.L3FUB1_1I_1I455RB_1I455RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I460RB_1I460RB.ILO.SD.M1003_BodyID',
      RBindex: '1I460RB',
      tag_carrier_id: '.L3FUB1_1I_1I460RB_1I460RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I465RB_1I465RB.ILO.SD.M1003_BodyID',
      RBindex: '1I465RB',
      tag_carrier_id: '.L3FUB1_1I_1I465RB_1I465RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I470RB_1I470RB.ILO.SD.M1003_BodyID',
      RBindex: '1I470RB',
      tag_carrier_id: '.L3FUB1_1I_1I470RB_1I470RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I475RB_1I475RB.ILO.SD.M1003_BodyID',
      RBindex: '1I475RB',
      tag_carrier_id: '.L3FUB1_1I_1I475RB_1I475RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I480RB_1I480RB.ILO.SD.M1003_BodyID',
      RBindex: '1I480RB',
      tag_carrier_id: '.L3FUB1_1I_1I480RB_1I480RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I485RB_1I485RB.ILO.SD.M1003_BodyID',
      RBindex: '1I485RB',
      tag_carrier_id: '.L3FUB1_1I_1I485RB_1I485RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I490RB_1I490RB.ILO.SD.M1003_BodyID',
      RBindex: '1I490RB',
      tag_carrier_id: '.L3FUB1_1I_1I490RB_1I490RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I495RB_1I495RB.ILO.SD.M1003_BodyID',
      RBindex: '1I495RB',
      tag_carrier_id: '.L3FUB1_1I_1I495RB_1I495RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I500RB_1I500RB.ILO.SD.M1003_BodyID',
      RBindex: '1I500RB',
      tag_carrier_id: '.L3FUB1_1I_1I500RB_1I500RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I505RB_1I505RB.ILO.SD.M1003_BodyID',
      RBindex: '1I505RB',
      tag_carrier_id: '.L3FUB1_1I_1I505RB_1I505RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I510RB_1I510RB.ILO.SD.M1003_BodyID',
      RBindex: '1I510RB',
      tag_carrier_id: '.L3FUB1_1I_1I510RB_1I510RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I515RB_1I515RB.ILO.SD.M1003_BodyID',
      RBindex: '1I515RB',
      tag_carrier_id: '.L3FUB1_1I_1I515RB_1I515RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1I_1I520RB_1I520RB.ILO.SD.M1003_BodyID',
      RBindex: '1I520RB',
      tag_carrier_id: '.L3FUB1_1I_1I520RB_1I520RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1J_1J530RB_1J530RB.ILO.SD.M1003_BodyID',
      RBindex: '1J530RB',
      tag_carrier_id: '.L3FUB1_1J_1J530RB_1J530RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1J_1J535RB_1J535RB.ILO.SD.M1003_BodyID',
      RBindex: '1J535RB',
      tag_carrier_id: '.L3FUB1_1J_1J535RB_1J535RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB1',
      tag: '.L3FUB1_1J_1J540RB_1J540RB.ILO.SD.M1003_BodyID',
      RBindex: '1J540RB',
      tag_carrier_id: '.L3FUB1_1J_1J540RB_1J540RB.ILO.SD.I1030_RBDataSkidNo',
    },
  ],
  L3FUB2: [
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1A_1A005TC_1A005RB.IL.SD.M1003_BodyID',
      RBindex: '1A005RB',
      tag_carrier_id: '.L3FUB2_1A_1A005TC_1A005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3FUB2_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id: '.L3FUB2_1B_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B025RB_1B025RB.ILO.SD.M1003_BodyID',
      RBindex: '1B025RB',
      tag_carrier_id: '.L3FUB2_1B_1B025RB_1B025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B030RB_1B030RB.ILO.SD.M1003_BodyID',
      RBindex: '1B030RB',
      tag_carrier_id: '.L3FUB2_1B_1B030RB_1B030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B035RB_1B035RB.ILO.SD.M1003_BodyID',
      RBindex: '1B035RB',
      tag_carrier_id: '.L3FUB2_1B_1B035RB_1B035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B040RB_1B040RB.ILO.SD.M1003_BodyID',
      RBindex: '1B040RB',
      tag_carrier_id: '.L3FUB2_1B_1B040RB_1B040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B045RB_1B045RB.ILO.SD.M1003_BodyID',
      RBindex: '1B045RB',
      tag_carrier_id: '.L3FUB2_1B_1B045RB_1B045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B055TC_1B055RB.IL.SD.M1003_BodyID',
      RBindex: '1B055RB',
      tag_carrier_id: '.L3FUB2_1B_1B055TC_1B055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1B_1B065RB_1B065RB.IL.SD.M1003_BodyID',
      RBindex: '1B065RB',
      tag_carrier_id: '.L3FUB2_1B_1B065RB_1B065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1C_16AS_1C060EH_1C060RB.IL.SD.M1003_BodyID',
      RBindex: '1C060RB',
      tag_carrier_id:
        '.L3FUB2_1C_16AS_1C060EH_1C060RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1C_16AS_1C100EL_1C100RB.IL.SD.M1003_BodyID',
      RBindex: '1C100RB',
      tag_carrier_id:
        '.L3FUB2_1C_16AS_1C100EL_1C100RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1D_1D110RB_1D110RB.IL.SD.M1003_BodyID',
      RBindex: '1D110RB',
      tag_carrier_id: '.L3FUB2_1D_1D110RB_1D110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1D_1D115RB_1D115RB.ILO.SD.M1003_BodyID',
      RBindex: '1D115RB',
      tag_carrier_id: '.L3FUB2_1D_1D115RB_1D115RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1D_1D120RB_1D120RB.ILO.SD.M1003_BodyID',
      RBindex: '1D120RB',
      tag_carrier_id: '.L3FUB2_1D_1D120RB_1D120RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1D_1D125RB_1D125RB.ILO.SD.M1003_BodyID',
      RBindex: '1D125RB',
      tag_carrier_id: '.L3FUB2_1D_1D125RB_1D125RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID',
      RBindex: '1D130RB',
      tag_carrier_id: '.L3FUB2_1D_1D130RB_1D130RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1E_1E135RB_1E135RB.ILO.SD.M1003_BodyID',
      RBindex: '1E135RB',
      tag_carrier_id: '.L3FUB2_1E_1E135RB_1E135RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1E_1E140RB_1E140RB.ILO.SD.M1003_BodyID',
      RBindex: '1E140RB',
      tag_carrier_id: '.L3FUB2_1E_1E140RB_1E140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1E_1E145RB_1E145RB.ILO.SD.M1003_BodyID',
      RBindex: '1E145RB',
      tag_carrier_id: '.L3FUB2_1E_1E145RB_1E145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1F_1F150RB_1F150RB.ILO.SD.M1003_BodyID',
      RBindex: '1F150RB',
      tag_carrier_id: '.L3FUB2_1F_1F150RB_1F150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1F_1F155RB_1F155RB.ILO.SD.M1003_BodyID',
      RBindex: '1F155RB',
      tag_carrier_id: '.L3FUB2_1F_1F155RB_1F155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1F_1F160RB_1F160RB.ILO.SD.M1003_BodyID',
      RBindex: '1F160RB',
      tag_carrier_id: '.L3FUB2_1F_1F160RB_1F160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1F_1F165RB_1F165RB.ILO.SD.M1003_BodyID',
      RBindex: '1F165RB',
      tag_carrier_id: '.L3FUB2_1F_1F165RB_1F165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1F_1F170RB_1F170RB.ILO.SD.M1003_BodyID',
      RBindex: '1F170RB',
      tag_carrier_id: '.L3FUB2_1F_1F170RB_1F170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1G_15AS_1G175EL_1G175RB.IL.SD.M1003_BodyID',
      RBindex: '1G175RB',
      tag_carrier_id:
        '.L3FUB2_1G_15AS_1G175EL_1G175RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1G_15AS_1G400EH_1G400RB.IL.SD.M1003_BodyID',
      RBindex: '1G400RB',
      tag_carrier_id:
        '.L3FUB2_1G_15AS_1G400EH_1G400RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1H_1H410RB_1H410RB.IL.SD.M1003_BodyID',
      RBindex: '1H410RB',
      tag_carrier_id: '.L3FUB2_1H_1H410RB_1H410RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1H_1H415RB_1H415RB.ILO.SD.M1003_BodyID',
      RBindex: '1H415RB',
      tag_carrier_id: '.L3FUB2_1H_1H415RB_1H415RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1H_1H425RB_1H425RB.ILO.SD.M1003_BodyID',
      RBindex: '1H425RB',
      tag_carrier_id: '.L3FUB2_1H_1H425RB_1H425RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I435RB_1I435RB.ILO.SD.M1003_BodyID',
      RBindex: '1I435RB',
      tag_carrier_id: '.L3FUB2_1I_1I435RB_1I435RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I440RB_1I440RB.ILO.SD.M1003_BodyID',
      RBindex: '1I440RB',
      tag_carrier_id: '.L3FUB2_1I_1I440RB_1I440RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I450RB_1I450RB.ILO.SD.M1003_BodyID',
      RBindex: '1I450RB',
      tag_carrier_id: '.L3FUB2_1I_1I450RB_1I450RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I455RB_1I455RB.ILO.SD.M1003_BodyID',
      RBindex: '1I455RB',
      tag_carrier_id: '.L3FUB2_1I_1I455RB_1I455RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I460RB_1I460RB.ILO.SD.M1003_BodyID',
      RBindex: '1I460RB',
      tag_carrier_id: '.L3FUB2_1I_1I460RB_1I460RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I465RB_1I465RB.ILO.SD.M1003_BodyID',
      RBindex: '1I465RB',
      tag_carrier_id: '.L3FUB2_1I_1I465RB_1I465RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I470RB_1I470RB.ILO.SD.M1003_BodyID',
      RBindex: '1I470RB',
      tag_carrier_id: '.L3FUB2_1I_1I470RB_1I470RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I475RB_1I475RB.ILO.SD.M1003_BodyID',
      RBindex: '1I475RB',
      tag_carrier_id: '.L3FUB2_1I_1I475RB_1I475RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I480RB_1I480RB.ILO.SD.M1003_BodyID',
      RBindex: '1I480RB',
      tag_carrier_id: '.L3FUB2_1I_1I480RB_1I480RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I485RB_1I485RB.ILO.SD.M1003_BodyID',
      RBindex: '1I485RB',
      tag_carrier_id: '.L3FUB2_1I_1I485RB_1I485RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I490RB_1I490RB.ILO.SD.M1003_BodyID',
      RBindex: '1I490RB',
      tag_carrier_id: '.L3FUB2_1I_1I490RB_1I490RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I495RB_1I495RB.ILO.SD.M1003_BodyID',
      RBindex: '1I495RB',
      tag_carrier_id: '.L3FUB2_1I_1I495RB_1I495RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I500RB_1I500RB.ILO.SD.M1003_BodyID',
      RBindex: '1I500RB',
      tag_carrier_id: '.L3FUB2_1I_1I500RB_1I500RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I505RB_1I505RB.ILO.SD.M1003_BodyID',
      RBindex: '1I505RB',
      tag_carrier_id: '.L3FUB2_1I_1I505RB_1I505RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1I_1I510RB_1I510RB.ILO.SD.M1003_BodyID',
      RBindex: '1I510RB',
      tag_carrier_id: '.L3FUB2_1I_1I510RB_1I510RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1J_1J515RB_1J515RB.ILO.SD.M1003_BodyID',
      RBindex: '1J515RB',
      tag_carrier_id: '.L3FUB2_1J_1J515RB_1J515RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1J_1J520RB_1J520RB.ILO.SD.M1003_BodyID',
      RBindex: '1J520RB',
      tag_carrier_id: '.L3FUB2_1J_1J520RB_1J520RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1J_1J525RB_1J525RB.ILO.SD.M1003_BodyID',
      RBindex: '1J525RB',
      tag_carrier_id: '.L3FUB2_1J_1J525RB_1J525RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1J_1J535RB_1J535RB.ILO.SD.M1003_BodyID',
      RBindex: '1J535RB',
      tag_carrier_id: '.L3FUB2_1J_1J535RB_1J535RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB2',
      tag: '.L3FUB2_1J_1J540RB_1J540RB.IL.SD.M1003_BodyID',
      RBindex: '1J540RB',
      tag_carrier_id: '.L3FUB2_1J_1J540RB_1J540RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3FUB3: [
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1A_1A005TC_1A005RB.IL.SD.M1003_BodyID',
      RBindex: '1A005RB',
      tag_carrier_id: '.L3FUB3_1A_1A005TC_1A005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3FUB3_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id: '.L3FUB3_1B_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B025RB_1B025RB.ILO.SD.M1003_BodyID',
      RBindex: '1B025RB',
      tag_carrier_id: '.L3FUB3_1B_1B025RB_1B025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B030RB_1B030RB.ILO.SD.M1003_BodyID',
      RBindex: '1B030RB',
      tag_carrier_id: '.L3FUB3_1B_1B030RB_1B030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B035RB_1B035RB.ILO.SD.M1003_BodyID',
      RBindex: '1B035RB',
      tag_carrier_id: '.L3FUB3_1B_1B035RB_1B035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B040RB_1B040RB.ILO.SD.M1003_BodyID',
      RBindex: '1B040RB',
      tag_carrier_id: '.L3FUB3_1B_1B040RB_1B040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B045RB_1B045RB.ILO.SD.M1003_BodyID',
      RBindex: '1B045RB',
      tag_carrier_id: '.L3FUB3_1B_1B045RB_1B045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B055TC_1B055RB.IL.SD.M1003_BodyID',
      RBindex: '1B055RB',
      tag_carrier_id: '.L3FUB3_1B_1B055TC_1B055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1B_1B065RB_1B065RB.IL.SD.M1003_BodyID',
      RBindex: '1B065RB',
      tag_carrier_id: '.L3FUB3_1B_1B065RB_1B065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1C_16AS_1C060EH_1C060RB.IL.SD.M1003_BodyID',
      RBindex: '1C060RB',
      tag_carrier_id:
        '.L3FUB3_1C_16AS_1C060EH_1C060RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1C_16AS_1C100EL_1C100RB.IL.SD.M1003_BodyID',
      RBindex: '1C100RB',
      tag_carrier_id:
        '.L3FUB3_1C_16AS_1C100EL_1C100RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1D_1D110RB_1D110RB.IL.SD.M1003_BodyID',
      RBindex: '1D110RB',
      tag_carrier_id: '.L3FUB3_1D_1D110RB_1D110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1D_1D115RB_1D115RB.ILO.SD.M1003_BodyID',
      RBindex: '1D115RB',
      tag_carrier_id: '.L3FUB3_1D_1D115RB_1D115RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1D_1D120RB_1D120RB.ILO.SD.M1003_BodyID',
      RBindex: '1D120RB',
      tag_carrier_id: '.L3FUB3_1D_1D120RB_1D120RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1D_1D125RB_1D125RB.ILO.SD.M1003_BodyID',
      RBindex: '1D125RB',
      tag_carrier_id: '.L3FUB3_1D_1D125RB_1D125RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1D_1D130RB_1D130RB.ILO.SD.M1003_BodyID',
      RBindex: '1D130RB',
      tag_carrier_id: '.L3FUB3_1D_1D130RB_1D130RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1E_1E135RB_1E135RB.ILO.SD.M1003_BodyID',
      RBindex: '1E135RB',
      tag_carrier_id: '.L3FUB3_1E_1E135RB_1E135RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1E_1E140RB_1E140RB.ILO.SD.M1003_BodyID',
      RBindex: '1E140RB',
      tag_carrier_id: '.L3FUB3_1E_1E140RB_1E140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1E_1E145RB_1E145RB.ILO.SD.M1003_BodyID',
      RBindex: '1E145RB',
      tag_carrier_id: '.L3FUB3_1E_1E145RB_1E145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1F_1F150RB_1F150RB.ILO.SD.M1003_BodyID',
      RBindex: '1F150RB',
      tag_carrier_id: '.L3FUB3_1F_1F150RB_1F150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1F_1F155RB_1F155RB.ILO.SD.M1003_BodyID',
      RBindex: '1F155RB',
      tag_carrier_id: '.L3FUB3_1F_1F155RB_1F155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1F_1F160RB_1F160RB.ILO.SD.M1003_BodyID',
      RBindex: '1F160RB',
      tag_carrier_id: '.L3FUB3_1F_1F160RB_1F160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1F_1F165RB_1F165RB.ILO.SD.M1003_BodyID',
      RBindex: '1F165RB',
      tag_carrier_id: '.L3FUB3_1F_1F165RB_1F165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1F_1F170RB_1F170RB.ILO.SD.M1003_BodyID',
      RBindex: '1F170RB',
      tag_carrier_id: '.L3FUB3_1F_1F170RB_1F170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1G_15AS_1G175EL_1G175RB.IL.SD.M1003_BodyID',
      RBindex: '1G175RB',
      tag_carrier_id:
        '.L3FUB3_1G_15AS_1G175EL_1G175RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1G_15AS_1G400EH_1G400RB.IL.SD.M1003_BodyID',
      RBindex: '1G400RB',
      tag_carrier_id:
        '.L3FUB3_1G_15AS_1G400EH_1G400RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1H_1H410RB_1H410RB.IL.SD.M1003_BodyID',
      RBindex: '1H410RB',
      tag_carrier_id: '.L3FUB3_1H_1H410RB_1H410RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1H_1H415RB_1H415RB.ILO.SD.M1003_BodyID',
      RBindex: '1H415RB',
      tag_carrier_id: '.L3FUB3_1H_1H415RB_1H415RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1H_1H425RB_1H425RB.ILO.SD.M1003_BodyID',
      RBindex: '1H425RB',
      tag_carrier_id: '.L3FUB3_1H_1H425RB_1H425RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I435RB_1I435RB.ILO.SD.M1003_BodyID',
      RBindex: '1I435RB',
      tag_carrier_id: '.L3FUB3_1I_1I435RB_1I435RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I440RB_1I440RB.ILO.SD.M1003_BodyID',
      RBindex: '1I440RB',
      tag_carrier_id: '.L3FUB3_1I_1I440RB_1I440RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I450RB_1I450RB.ILO.SD.M1003_BodyID',
      RBindex: '1I450RB',
      tag_carrier_id: '.L3FUB3_1I_1I450RB_1I450RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I455RB_1I455RB.ILO.SD.M1003_BodyID',
      RBindex: '1I455RB',
      tag_carrier_id: '.L3FUB3_1I_1I455RB_1I455RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I460RB_1I460RB.ILO.SD.M1003_BodyID',
      RBindex: '1I460RB',
      tag_carrier_id: '.L3FUB3_1I_1I460RB_1I460RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I465RB_1I465RB.ILO.SD.M1003_BodyID',
      RBindex: '1I465RB',
      tag_carrier_id: '.L3FUB3_1I_1I465RB_1I465RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I470RB_1I470RB.ILO.SD.M1003_BodyID',
      RBindex: '1I470RB',
      tag_carrier_id: '.L3FUB3_1I_1I470RB_1I470RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I475RB_1I475RB.ILO.SD.M1003_BodyID',
      RBindex: '1I475RB',
      tag_carrier_id: '.L3FUB3_1I_1I475RB_1I475RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I480RB_1I480RB.ILO.SD.M1003_BodyID',
      RBindex: '1I480RB',
      tag_carrier_id: '.L3FUB3_1I_1I480RB_1I480RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I485RB_1I485RB.ILO.SD.M1003_BodyID',
      RBindex: '1I485RB',
      tag_carrier_id: '.L3FUB3_1I_1I485RB_1I485RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I490RB_1I490RB.ILO.SD.M1003_BodyID',
      RBindex: '1I490RB',
      tag_carrier_id: '.L3FUB3_1I_1I490RB_1I490RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I495RB_1I495RB.ILO.SD.M1003_BodyID',
      RBindex: '1I495RB',
      tag_carrier_id: '.L3FUB3_1I_1I495RB_1I495RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I500RB_1I500RB.ILO.SD.M1003_BodyID',
      RBindex: '1I500RB',
      tag_carrier_id: '.L3FUB3_1I_1I500RB_1I500RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I505RB_1I505RB.ILO.SD.M1003_BodyID',
      RBindex: '1I505RB',
      tag_carrier_id: '.L3FUB3_1I_1I505RB_1I505RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1I_1I510RB_1I510RB.ILO.SD.M1003_BodyID',
      RBindex: '1I510RB',
      tag_carrier_id: '.L3FUB3_1I_1I510RB_1I510RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1J_1J515RB_1J515RB.ILO.SD.M1003_BodyID',
      RBindex: '1J515RB',
      tag_carrier_id: '.L3FUB3_1J_1J515RB_1J515RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1J_1J520RB_1J520RB.ILO.SD.M1003_BodyID',
      RBindex: '1J520RB',
      tag_carrier_id: '.L3FUB3_1J_1J520RB_1J520RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1J_1J525RB_1J525RB.ILO.SD.M1003_BodyID',
      RBindex: '1J525RB',
      tag_carrier_id: '.L3FUB3_1J_1J525RB_1J525RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1J_1J535RB_1J535RB.ILO.SD.M1003_BodyID',
      RBindex: '1J535RB',
      tag_carrier_id: '.L3FUB3_1J_1J535RB_1J535RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FUB3',
      tag: '.L3FUB3_1J_1J540RB_1J540RB.IL.SD.M1003_BodyID',
      RBindex: '1J540RB',
      tag_carrier_id: '.L3FUB3_1J_1J540RB_1J540RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3F07: [
    {
      plc: 'L3F07',
      tag: '.L3F07_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3F07_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1A_14AS_1A015EL_1A015RB.IL.SD.M1003_BodyID',
      RBindex: '1A015RB',
      tag_carrier_id: '.L3F07_1A_14AS_1A015EL_1A015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1B_14AS_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id:
        '.L3F07_1B_14AS_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1B_1B190RB_1B190RB.IL.SD.M1003_BodyID',
      RBindex: '1B190RB',
      tag_carrier_id: '.L3F07_1B_1B190RB_1B190RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1B_1B195RB_1B195RB.IL.SD.M1003_BodyID',
      RBindex: '1B195RB',
      tag_carrier_id: '.L3F07_1B_1B195RB_1B195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1B_1B205RB_1B205RB.IL.SD.M1003_BodyID',
      RBindex: '1B205RB',
      tag_carrier_id: '.L3F07_1B_1B205RB_1B205RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1B_1B210RB_1B210RB.IL.SD.M1003_BodyID',
      RBindex: '1B210RB',
      tag_carrier_id: '.L3F07_1B_1B210RB_1B210RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1C_1C120RB_1C120RB.IL.SD.M1003_BodyID',
      RBindex: '1C120RB',
      tag_carrier_id: '.L3F07_1C_1C120RB_1C120RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1C_1C130RB_1C130RB.IL.SD.M1003_BodyID',
      RBindex: '1C130RB',
      tag_carrier_id: '.L3F07_1C_1C130RB_1C130RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1C_1C135RB_1C135RB.IL.SD.M1003_BodyID',
      RBindex: '1C135RB',
      tag_carrier_id: '.L3F07_1C_1C135RB_1C135RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1C_1C140RB_1C140RB.ILO.SD.M1003_BodyID',
      RBindex: '1C140RB',
      tag_carrier_id: '.L3F07_1C_1C140RB_1C140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D145RB_1D145RB.ILO.SD.M1003_BodyID',
      RBindex: '1D145RB',
      tag_carrier_id: '.L3F07_1D_1D145RB_1D145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D150RB_1D150RB.ILO.SD.M1003_BodyID',
      RBindex: '1D150RB',
      tag_carrier_id: '.L3F07_1D_1D150RB_1D150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D155RB_1D155RB.ILO.SD.M1003_BodyID',
      RBindex: '1D155RB',
      tag_carrier_id: '.L3F07_1D_1D155RB_1D155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D160RB_1D160RB.ILO.SD.M1003_BodyID',
      RBindex: '1D160RB',
      tag_carrier_id: '.L3F07_1D_1D160RB_1D160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D165RB_1D165RB.ILO.SD.M1003_BodyID',
      RBindex: '1D165RB',
      tag_carrier_id: '.L3F07_1D_1D165RB_1D165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D170RB_1D170RB.ILO.SD.M1003_BodyID',
      RBindex: '1D170RB',
      tag_carrier_id: '.L3F07_1D_1D170RB_1D170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D025RB_1D025RB.ILO.SD.M1003_BodyID',
      RBindex: '1D025RB',
      tag_carrier_id: '.L3F07_1D_1D025RB_1D025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D030RB_1D030RB.ILO.SD.M1003_BodyID',
      RBindex: '1D030RB',
      tag_carrier_id: '.L3F07_1D_1D030RB_1D030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D035RB_1D035RB.ILO.SD.M1003_BodyID',
      RBindex: '1D035RB',
      tag_carrier_id: '.L3F07_1D_1D035RB_1D035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D040RB_1D040RB.ILO.SD.M1003_BodyID',
      RBindex: '1D040RB',
      tag_carrier_id: '.L3F07_1D_1D040RB_1D040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D045RB_1D045RB.ILO.SD.M1003_BodyID',
      RBindex: '1D045RB',
      tag_carrier_id: '.L3F07_1D_1D045RB_1D045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D050RB_1D050RB.ILO.SD.M1003_BodyID',
      RBindex: '1D050RB',
      tag_carrier_id: '.L3F07_1D_1D050RB_1D050RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D055RB_1D055RB.ILO.SD.M1003_BodyID',
      RBindex: '1D055RB',
      tag_carrier_id: '.L3F07_1D_1D055RB_1D055RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1D_1D060RB_1D060RB.ILO.SD.M1003_BodyID',
      RBindex: '1D060RB',
      tag_carrier_id: '.L3F07_1D_1D060RB_1D060RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1E_1E065TC_1E065RB.IL.SD.M1003_BodyID',
      RBindex: '1E065RB',
      tag_carrier_id: '.L3F07_1E_1E065TC_1E065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1E_15AS_1E075EL_1E075RB.IL.SD.M1003_BodyID',
      RBindex: '1E075RB',
      tag_carrier_id: '.L3F07_1E_15AS_1E075EL_1E075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1E_1E085RB_1E085RB.IL.SD.M1003_BodyID',
      RBindex: '1E085RB',
      tag_carrier_id: '.L3F07_1E_1E085RB_1E085RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F07',
      tag: '.L3F07_1E_1E095RB_1E095RB.IL.SD.M1003_BodyID',
      RBindex: '1E095RB',
      tag_carrier_id: '.L3F07_1E_1E095RB_1E095RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3F10: [
    {
      plc: 'L3F10',
      tag: '.L3F10_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3F10_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1A_14AS_1A015EL_1A015RB.IL.SD.M1003_BodyID',
      RBindex: '1A015RB',
      tag_carrier_id: '.L3F10_1A_14AS_1A015EL_1A015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1B_14AS_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id:
        '.L3F10_1B_14AS_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1B_1B190RB_1B190RB.IL.SD.M1003_BodyID',
      RBindex: '1B190RB',
      tag_carrier_id: '.L3F10_1B_1B190RB_1B190RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1B_1B195RB_1B195RB.IL.SD.M1003_BodyID',
      RBindex: '1B195RB',
      tag_carrier_id: '.L3F10_1B_1B195RB_1B195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1B_1B205RB_1B205RB.IL.SD.M1003_BodyID',
      RBindex: '1B205RB',
      tag_carrier_id: '.L3F10_1B_1B205RB_1B205RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1B_1B210RB_1B210RB.IL.SD.M1003_BodyID',
      RBindex: '1B210RB',
      tag_carrier_id: '.L3F10_1B_1B210RB_1B210RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1C_1C120RB_1C120RB.IL.SD.M1003_BodyID',
      RBindex: '1C120RB',
      tag_carrier_id: '.L3F10_1C_1C120RB_1C120RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1C_1C130RB_1C130RB.IL.SD.M1003_BodyID',
      RBindex: '1C130RB',
      tag_carrier_id: '.L3F10_1C_1C130RB_1C130RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1C_1C135RB_1C135RB.IL.SD.M1003_BodyID',
      RBindex: '1C135RB',
      tag_carrier_id: '.L3F10_1C_1C135RB_1C135RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1C_1C140RB_1C140RB.ILO.SD.M1003_BodyID',
      RBindex: '1C140RB',
      tag_carrier_id: '.L3F10_1C_1C140RB_1C140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D025RB_1D025RB.ILO.SD.M1003_BodyID',
      RBindex: '1D025RB',
      tag_carrier_id: '.L3F10_1D_1D025RB_1D025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D030RB_1D030RB.ILO.SD.M1003_BodyID',
      RBindex: '1D030RB',
      tag_carrier_id: '.L3F10_1D_1D030RB_1D030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D035RB_1D035RB.ILO.SD.M1003_BodyID',
      RBindex: '1D035RB',
      tag_carrier_id: '.L3F10_1D_1D035RB_1D035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D040RB_1D040RB.ILO.SD.M1003_BodyID',
      RBindex: '1D040RB',
      tag_carrier_id: '.L3F10_1D_1D040RB_1D040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D045RB_1D045RB.ILO.SD.M1003_BodyID',
      RBindex: '1D045RB',
      tag_carrier_id: '.L3F10_1D_1D045RB_1D045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D050RB_1D050RB.ILO.SD.M1003_BodyID',
      RBindex: '1D050RB',
      tag_carrier_id: '.L3F10_1D_1D050RB_1D050RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D055RB_1D055RB.ILO.SD.M1003_BodyID',
      RBindex: '1D055RB',
      tag_carrier_id: '.L3F10_1D_1D055RB_1D055RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D060RB_1D060RB.ILO.SD.M1003_BodyID',
      RBindex: '1D060RB',
      tag_carrier_id: '.L3F10_1D_1D060RB_1D060RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D145RB_1D145RB.ILO.SD.M1003_BodyID',
      RBindex: '1D145RB',
      tag_carrier_id: '.L3F10_1D_1D145RB_1D145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D150RB_1D150RB.ILO.SD.M1003_BodyID',
      RBindex: '1D150RB',
      tag_carrier_id: '.L3F10_1D_1D150RB_1D150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D155RB_1D155RB.ILO.SD.M1003_BodyID',
      RBindex: '1D155RB',
      tag_carrier_id: '.L3F10_1D_1D155RB_1D155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D160RB_1D160RB.ILO.SD.M1003_BodyID',
      RBindex: '1D160RB',
      tag_carrier_id: '.L3F10_1D_1D160RB_1D160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D165RB_1D165RB.ILO.SD.M1003_BodyID',
      RBindex: '1D165RB',
      tag_carrier_id: '.L3F10_1D_1D165RB_1D165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1D_1D170RB_1D170RB.ILO.SD.M1003_BodyID',
      RBindex: '1D170RB',
      tag_carrier_id: '.L3F10_1D_1D170RB_1D170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1E_1E065TC_1E065RB.IL.SD.M1003_BodyID',
      RBindex: '1E065RB',
      tag_carrier_id: '.L3F10_1E_1E065TC_1E065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1E_15AS_1E075EL_1E075RB.IL.SD.M1003_BodyID',
      RBindex: '1E075RB',
      tag_carrier_id: '.L3F10_1E_15AS_1E075EL_1E075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F10',
      tag: '.L3F10_1E_1E085RB_1E085RB.IL.SD.M1003_BodyID',
      RBindex: '1E085RB',
      tag_carrier_id: '.L3F10_1E_1E085RB_1E085RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3F11: [
    {
      plc: 'L3F11',
      tag: '.L3F11_1A_1A010RB_1A010RB.IL.SD.M1003_BodyID',
      RBindex: '1A010RB',
      tag_carrier_id: '.L3F11_1A_1A010RB_1A010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1A_14AS_1A015EL_1A015RB.IL.SD.M1003_BodyID',
      RBindex: '1A015RB',
      tag_carrier_id: '.L3F11_1A_14AS_1A015EL_1A015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1B_14AS_1B020RB_1B020RB.ILO.SD.M1003_BodyID',
      RBindex: '1B020RB',
      tag_carrier_id:
        '.L3F11_1B_14AS_1B020RB_1B020RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1B_1B190RB_1B190RB.IL.SD.M1003_BodyID',
      RBindex: '1B190RB',
      tag_carrier_id: '.L3F11_1B_1B190RB_1B190RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1B_1B195RB_1B195RB.IL.SD.M1003_BodyID',
      RBindex: '1B195RB',
      tag_carrier_id: '.L3F11_1B_1B195RB_1B195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1B_1B205RB_1B205RB.IL.SD.M1003_BodyID',
      RBindex: '1B205RB',
      tag_carrier_id: '.L3F11_1B_1B205RB_1B205RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1B_1B210RB_1B210RB.IL.SD.M1003_BodyID',
      RBindex: '1B210RB',
      tag_carrier_id: '.L3F11_1B_1B210RB_1B210RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1C_1C120RB_1C120RB.IL.SD.M1003_BodyID',
      RBindex: '1C120RB',
      tag_carrier_id: '.L3F11_1C_1C120RB_1C120RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1C_1C130RB_1C130RB.IL.SD.M1003_BodyID',
      RBindex: '1C130RB',
      tag_carrier_id: '.L3F11_1C_1C130RB_1C130RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1C_1C135RB_1C135RB.IL.SD.M1003_BodyID',
      RBindex: '1C135RB',
      tag_carrier_id: '.L3F11_1C_1C135RB_1C135RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1C_1C140RB_1C140RB.ILO.SD.M1003_BodyID',
      RBindex: '1C140RB',
      tag_carrier_id: '.L3F11_1C_1C140RB_1C140RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D025RB_1D025RB.ILO.SD.M1003_BodyID',
      RBindex: '1D025RB',
      tag_carrier_id: '.L3F11_1D_1D025RB_1D025RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D030RB_1D030RB.ILO.SD.M1003_BodyID',
      RBindex: '1D030RB',
      tag_carrier_id: '.L3F11_1D_1D030RB_1D030RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D035RB_1D035RB.ILO.SD.M1003_BodyID',
      RBindex: '1D035RB',
      tag_carrier_id: '.L3F11_1D_1D035RB_1D035RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D040RB_1D040RB.ILO.SD.M1003_BodyID',
      RBindex: '1D040RB',
      tag_carrier_id: '.L3F11_1D_1D040RB_1D040RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D045RB_1D045RB.ILO.SD.M1003_BodyID',
      RBindex: '1D045RB',
      tag_carrier_id: '.L3F11_1D_1D045RB_1D045RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D050RB_1D050RB.ILO.SD.M1003_BodyID',
      RBindex: '1D050RB',
      tag_carrier_id: '.L3F11_1D_1D050RB_1D050RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D055RB_1D055RB.ILO.SD.M1003_BodyID',
      RBindex: '1D055RB',
      tag_carrier_id: '.L3F11_1D_1D055RB_1D055RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D060RB_1D060RB.ILO.SD.M1003_BodyID',
      RBindex: '1D060RB',
      tag_carrier_id: '.L3F11_1D_1D060RB_1D060RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D145RB_1D145RB.ILO.SD.M1003_BodyID',
      RBindex: '1D145RB',
      tag_carrier_id: '.L3F11_1D_1D145RB_1D145RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D150RB_1D150RB.ILO.SD.M1003_BodyID',
      RBindex: '1D150RB',
      tag_carrier_id: '.L3F11_1D_1D150RB_1D150RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D155RB_1D155RB.ILO.SD.M1003_BodyID',
      RBindex: '1D155RB',
      tag_carrier_id: '.L3F11_1D_1D155RB_1D155RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D160RB_1D160RB.ILO.SD.M1003_BodyID',
      RBindex: '1D160RB',
      tag_carrier_id: '.L3F11_1D_1D160RB_1D160RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D165RB_1D165RB.ILO.SD.M1003_BodyID',
      RBindex: '1D165RB',
      tag_carrier_id: '.L3F11_1D_1D165RB_1D165RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1D_1D170RB_1D170RB.ILO.SD.M1003_BodyID',
      RBindex: '1D170RB',
      tag_carrier_id: '.L3F11_1D_1D170RB_1D170RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1E_1E065TC_1E065RB.IL.SD.M1003_BodyID',
      RBindex: '1E065RB',
      tag_carrier_id: '.L3F11_1E_1E065TC_1E065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1E_15AS_1E075EL_1E075RB.IL.SD.M1003_BodyID',
      RBindex: '1E075RB',
      tag_carrier_id: '.L3F11_1E_15AS_1E075EL_1E075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1E_1E085RB_1E085RB.IL.SD.M1003_BodyID',
      RBindex: '1E085RB',
      tag_carrier_id: '.L3F11_1E_1E085RB_1E085RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F11',
      tag: '.L3F11_1E_1E095RB_1E095RB.IL.SD.M1003_BodyID',
      RBindex: '1E095RB',
      tag_carrier_id: '.L3F11_1E_1E095RB_1E095RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3FTG1: [
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1A_1A001TC_1A001RB.IL.SD.M1003_BodyID',
      RBindex: '1A001RB',
      tag_carrier_id: '.L3FTG1_1A_1A001TC_1A001RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1A_1A006RB_1A006RB.IL.SD.M1003_BodyID',
      RBindex: '1A006RB',
      tag_carrier_id: '.L3FTG1_1A_1A006RB_1A006RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1B_1B011TC_1B011RB.IL.SD.M1003_BodyID',
      RBindex: '1B011RB',
      tag_carrier_id: '.L3FTG1_1B_1B011TC_1B011RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1B_1B016RB_1B016RB.IL.SD.M1003_BodyID',
      RBindex: '1B016RB',
      tag_carrier_id: '.L3FTG1_1B_1B016RB_1B016RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1C_1C021TC_1C021RB.IL.SD.M1003_BodyID',
      RBindex: '1C021RB',
      tag_carrier_id: '.L3FTG1_1C_1C021TC_1C021RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1C_1C026RB_1C026RB.IL.SD.M1003_BodyID',
      RBindex: '1C026RB',
      tag_carrier_id: '.L3FTG1_1C_1C026RB_1C026RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1D_17AS_1D003EL_1D003RB.IL.SD.M1003_BodyID',
      RBindex: '1D003RB',
      tag_carrier_id:
        '.L3FTG1_1D_17AS_1D003EL_1D003RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1E_18AS_1E013EL_1E013RB.IL.SD.M1003_BodyID',
      RBindex: '1E013RB',
      tag_carrier_id:
        '.L3FTG1_1E_18AS_1E013EL_1E013RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1F_19AS_1F023EL_1F023RB.IL.SD.M1003_BodyID',
      RBindex: '1F023RB',
      tag_carrier_id:
        '.L3FTG1_1F_19AS_1F023EL_1F023RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G005TT_1G005RB.IL.SD.M1003_BodyID',
      RBindex: '1G005RB',
      tag_carrier_id: '.L3FTG1_1G_1G005TT_1G005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G015TT_1G015RB.IL.SD.M1003_BodyID',
      RBindex: '1G015RB',
      tag_carrier_id: '.L3FTG1_1G_1G015TT_1G015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G045LT_1G045RB.IL.SD.M1003_BodyID',
      RBindex: '1G045RB',
      tag_carrier_id: '.L3FTG1_1G_1G045LT_1G045RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G050LT_1G050LT.IL.SD.M1003_BodyID',
      RBindex: '1G050LT',
      tag_carrier_id: '.L3FTG1_1G_1G050LT_1G050LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G055LT_1G055RB.IL.SD.M1003_BodyID',
      RBindex: '1G055RB',
      tag_carrier_id: '.L3FTG1_1G_1G055LT_1G055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G060LT_1G060LT.IL.SD.M1003_BodyID',
      RBindex: '1G060LT',
      tag_carrier_id: '.L3FTG1_1G_1G060LT_1G060LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G065RB_1G065RB.IL.SD.M1003_BodyID',
      RBindex: '1G065RB',
      tag_carrier_id: '.L3FTG1_1G_1G065RB_1G065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G075LT_1G075RB.IL.SD.M1003_BodyID',
      RBindex: '1G075RB',
      tag_carrier_id: '.L3FTG1_1G_1G075LT_1G075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G080LT_1G080LT.IL.SD.M1003_BodyID',
      RBindex: '1G080LT',
      tag_carrier_id: '.L3FTG1_1G_1G080LT_1G080LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G085LT_1G085RB.IL.SD.M1003_BodyID',
      RBindex: '1G085RB',
      tag_carrier_id: '.L3FTG1_1G_1G085LT_1G085RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G090LT_1G090LT.IL.SD.M1003_BodyID',
      RBindex: '1G090LT',
      tag_carrier_id: '.L3FTG1_1G_1G090LT_1G090LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1G_1G095RB_1G095RB.IL.SD.M1003_BodyID',
      RBindex: '1G095RB',
      tag_carrier_id: '.L3FTG1_1G_1G095RB_1G095RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H165LT_1H165RB.IL.SD.M1003_BodyID',
      RBindex: '1H165RB',
      tag_carrier_id: '.L3FTG1_1H_1H165LT_1H165RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H170LT_1H170LT.IL.SD.M1003_BodyID',
      RBindex: '1H170LT',
      tag_carrier_id: '.L3FTG1_1H_1H170LT_1H170LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H175LT_1H175LT.IL.SD.M1003_BodyID',
      RBindex: '1H175LT',
      tag_carrier_id: '.L3FTG1_1H_1H175LT_1H175LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H180LT_1H180LT.IL.SD.M1003_BodyID',
      RBindex: '1H180LT',
      tag_carrier_id: '.L3FTG1_1H_1H180LT_1H180LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H195LT_1H195RB.IL.SD.M1003_BodyID',
      RBindex: '1H195RB',
      tag_carrier_id: '.L3FTG1_1H_1H195LT_1H195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H200LT_1H200LT.IL.SD.M1003_BodyID',
      RBindex: '1H200LT',
      tag_carrier_id: '.L3FTG1_1H_1H200LT_1H200LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H205LT_1H205LT.IL.SD.M1003_BodyID',
      RBindex: '1H205LT',
      tag_carrier_id: '.L3FTG1_1H_1H205LT_1H205LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1H_1H210LT_1H210LT.IL.SD.M1003_BodyID',
      RBindex: '1H210LT',
      tag_carrier_id: '.L3FTG1_1H_1H210LT_1H210LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1I_1I025TT_1I025RB.IL.SD.M1003_BodyID',
      RBindex: '1I025RB',
      tag_carrier_id: '.L3FTG1_1I_1I025TT_1I025RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1I_1I105LT_1I105RB.IL.SD.M1003_BodyID',
      RBindex: '1I105RB',
      tag_carrier_id: '.L3FTG1_1I_1I105LT_1I105RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1I_1I110LT_1I110RB.IL.SD.M1003_BodyID',
      RBindex: '1I110RB',
      tag_carrier_id: '.L3FTG1_1I_1I110LT_1I110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1J_1J225LT_1J225RB.IL.SD.M1003_BodyID',
      RBindex: '1J225RB',
      tag_carrier_id: '.L3FTG1_1J_1J225LT_1J225RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1J_1J230LT_1J230RB.IL.SD.M1003_BodyID',
      RBindex: '1J230RB',
      tag_carrier_id: '.L3FTG1_1J_1J230LT_1J230RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1J_1J235LT_1J235RB.IL.SD.M1003_BodyID',
      RBindex: '1J235RB',
      tag_carrier_id: '.L3FTG1_1J_1J235LT_1J235RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1J_1J280RB_1J280RB.IL.SD.M1003_BodyID',
      RBindex: '1J280RB',
      tag_carrier_id: '.L3FTG1_1J_1J280RB_1J280RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1K_1K285RB_1K285RB.IL.SD.M1003_BodyID',
      RBindex: '1K285RB',
      tag_carrier_id: '.L3FTG1_1K_1K285RB_1K285RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1K_1K295LT_1K295RB.IL.SD.M1003_BodyID',
      RBindex: '1K295RB',
      tag_carrier_id: '.L3FTG1_1K_1K295LT_1K295RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1K_1K300LT_1K300RB.IL.SD.M1003_BodyID',
      RBindex: '1K300RB',
      tag_carrier_id: '.L3FTG1_1K_1K300LT_1K300RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1L_1BAS_1L310EL_1L310RB.IL.SD.M1003_BodyID',
      RBindex: '1L310RB',
      tag_carrier_id:
        '.L3FTG1_1L_1BAS_1L310EL_1L310RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1L_1L335TC_1L335RB.IL.SD.M1003_BodyID',
      RBindex: '1L335RB',
      tag_carrier_id: '.L3FTG1_1L_1L335TC_1L335RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1M_1M350RB_1M350RB.IL.SD.M1003_BodyID',
      RBindex: '1M350RB',
      tag_carrier_id: '.L3FTG1_1M_1M350RB_1M350RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1M_1M355RB_1M355RB.IL.SD.M1003_BodyID',
      RBindex: '1M355RB',
      tag_carrier_id: '.L3FTG1_1M_1M355RB_1M355RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1M_1M360RB_1M360RB.IL.SD.M1003_BodyID',
      RBindex: '1M360RB',
      tag_carrier_id: '.L3FTG1_1M_1M360RB_1M360RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1N_1N370RB_1N370RB.IL.SD.M1003_BodyID',
      RBindex: '1N370RB',
      tag_carrier_id: '.L3FTG1_1N_1N370RB_1N370RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O375RB_1O375RB.ILO.SD.M1003_BodyID',
      RBindex: '1O375RB',
      tag_carrier_id: '.L3FTG1_1O_1O375RB_1O375RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O380RB_1O380RB.ILO.SD.M1003_BodyID',
      RBindex: '1O380RB',
      tag_carrier_id: '.L3FTG1_1O_1O380RB_1O380RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O385RB_1O385RB.ILO.SD.M1003_BodyID',
      RBindex: '1O385RB',
      tag_carrier_id: '.L3FTG1_1O_1O385RB_1O385RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O390RB_1O390RB.ILO.SD.M1003_BodyID',
      RBindex: '1O390RB',
      tag_carrier_id: '.L3FTG1_1O_1O390RB_1O390RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O395RB_1O395RB.ILO.SD.M1003_BodyID',
      RBindex: '1O395RB',
      tag_carrier_id: '.L3FTG1_1O_1O395RB_1O395RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O400RB_1O400RB.ILO.SD.M1003_BodyID',
      RBindex: '1O400RB',
      tag_carrier_id: '.L3FTG1_1O_1O400RB_1O400RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O405RB_1O405RB.ILO.SD.M1003_BodyID',
      RBindex: '1O405RB',
      tag_carrier_id: '.L3FTG1_1O_1O405RB_1O405RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1P_1AAS_1P255EL_1P255RB.IL.SD.M1003_BodyID',
      RBindex: '1P255RB',
      tag_carrier_id:
        '.L3FTG1_1P_1AAS_1P255EL_1P255RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1P_1P430RB_1P430RB.IL.SD.M1003_BodyID',
      RBindex: '1P430RB',
      tag_carrier_id: '.L3FTG1_1P_1P430RB_1P430RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1P_1P435RB_1P435RB.IL.SD.M1003_BodyID',
      RBindex: '1P435RB',
      tag_carrier_id: '.L3FTG1_1P_1P435RB_1P435RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1Q_1Q445RB_1Q445RB.IL.SD.M1003_BodyID',
      RBindex: '1Q445RB',
      tag_carrier_id: '.L3FTG1_1Q_1Q445RB_1Q445RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R450RB_1R450RB.ILO.SD.M1003_BodyID',
      RBindex: '1R450RB',
      tag_carrier_id: '.L3FTG1_1R_1R450RB_1R450RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R455RB_1R455RB.ILO.SD.M1003_BodyID',
      RBindex: '1R455RB',
      tag_carrier_id: '.L3FTG1_1R_1R455RB_1R455RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R460RB_1R460RB.ILO.SD.M1003_BodyID',
      RBindex: '1R460RB',
      tag_carrier_id: '.L3FTG1_1R_1R460RB_1R460RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R465RB_1R465RB.ILO.SD.M1003_BodyID',
      RBindex: '1R465RB',
      tag_carrier_id: '.L3FTG1_1R_1R465RB_1R465RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R470RB_1R470RB.ILO.SD.M1003_BodyID',
      RBindex: '1R470RB',
      tag_carrier_id: '.L3FTG1_1R_1R470RB_1R470RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R475RB_1R475RB.ILO.SD.M1003_BodyID',
      RBindex: '1R475RB',
      tag_carrier_id: '.L3FTG1_1R_1R475RB_1R475RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1R_1R480RB_1R480RB.ILO.SD.M1003_BodyID',
      RBindex: '1R480RB',
      tag_carrier_id: '.L3FTG1_1R_1R480RB_1R480RB.ILO.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1N_1N365OC_1N365OC.IL.SD.M1003_BodyID',
      RBindex: '1N365OC',
      tag_carrier_id: '.L3FTG1_1N_1N365OC_1N365OC.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1O_1O370RB_1O370RB.IL.SD.M1003_BodyID',
      RBindex: '1O370RB',
      tag_carrier_id: '.L3FTG1_1O_1O370RB_1O370RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3FTG1',
      tag: '.L3FTG1_1Q_1Q440OC_1Q440OC.IL.SD.M1003_BodyID',
      RBindex: '1Q440OC',
      tag_carrier_id: '.L3FTG1_1Q_1Q440OC_1Q440OC.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3F05: [
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A055RB_1A055RB.IL.SD.M1003_BodyID',
      RBindex: '1A055RB',
      tag_carrier_id: '.L3F05_1A_1A055RB_1A055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A060RB_1A060RB.IL.SD.M1003_BodyID',
      RBindex: '1A060RB',
      tag_carrier_id: '.L3F05_1A_1A060RB_1A060RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A065RB_1A065RB.IL.SD.M1003_BodyID',
      RBindex: '1A065RB',
      tag_carrier_id: '.L3F05_1A_1A065RB_1A065RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A070RB_1A070RB.IL.SD.M1003_BodyID',
      RBindex: '1A070RB',
      tag_carrier_id: '.L3F05_1A_1A070RB_1A070RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B075RB_1B075RB.IL.SD.M1003_BodyID',
      RBindex: '1B075RB',
      tag_carrier_id: '.L3F05_1B_1B075RB_1B075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B080RB_1B080RB.IL.SD.M1003_BodyID',
      RBindex: '1B080RB',
      tag_carrier_id: '.L3F05_1B_1B080RB_1B080RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B085RB_1B085RB.IL.SD.M1003_BodyID',
      RBindex: '1B085RB',
      tag_carrier_id: '.L3F05_1B_1B085RB_1B085RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B090RB_1B090RB.IL.SD.M1003_BodyID',
      RBindex: '1B090RB',
      tag_carrier_id: '.L3F05_1B_1B090RB_1B090RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C010TC_1C010RB.IL.SD.M1003_BodyID',
      RBindex: '1C010RB',
      tag_carrier_id: '.L3F05_1C_1C010TC_1C010RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C100RB_1C100RB.IL.SD.M1003_BodyID',
      RBindex: '1C100RB',
      tag_carrier_id: '.L3F05_1C_1C100RB_1C100RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C105RB_1C105RB.IL.SD.M1003_BodyID',
      RBindex: '1C105RB',
      tag_carrier_id: '.L3F05_1C_1C105RB_1C105RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C110RB_1C110RB.IL.SD.M1003_BodyID',
      RBindex: '1C110RB',
      tag_carrier_id: '.L3F05_1C_1C110RB_1C110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C115RB_1C115RB.IL.SD.M1003_BodyID',
      RBindex: '1C115RB',
      tag_carrier_id: '.L3F05_1C_1C115RB_1C115RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C140RB_1C140RB.IL.SD.M1003_BodyID',
      RBindex: '1C140RB',
      tag_carrier_id: '.L3F05_1C_1C140RB_1C140RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C145RB_1C145RB.IL.SD.M1003_BodyID',
      RBindex: '1C145RB',
      tag_carrier_id: '.L3F05_1C_1C145RB_1C145RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C150RB_1C150RB.IL.SD.M1003_BodyID',
      RBindex: '1C150RB',
      tag_carrier_id: '.L3F05_1C_1C150RB_1C150RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1C_1C155RB_1C155RB.IL.SD.M1003_BodyID',
      RBindex: '1C155RB',
      tag_carrier_id: '.L3F05_1C_1C155RB_1C155RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D120RB_1D120RB.IL.SD.M1003_BodyID',
      RBindex: '1D120RB',
      tag_carrier_id: '.L3F05_1D_1D120RB_1D120RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D125RB_1D125RB.IL.SD.M1003_BodyID',
      RBindex: '1D125RB',
      tag_carrier_id: '.L3F05_1D_1D125RB_1D125RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D130RB_1D130RB.IL.SD.M1003_BodyID',
      RBindex: '1D130RB',
      tag_carrier_id: '.L3F05_1D_1D130RB_1D130RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D135RB_1D135RB.IL.SD.M1003_BodyID',
      RBindex: '1D135RB',
      tag_carrier_id: '.L3F05_1D_1D135RB_1D135RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D215LT_1D215RB.IL.SD.M1003_BodyID',
      RBindex: '1D215RB',
      tag_carrier_id: '.L3F05_1D_1D215LT_1D215RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D220LT_1D220RB.IL.SD.M1003_BodyID',
      RBindex: '1D220RB',
      tag_carrier_id: '.L3F05_1D_1D220LT_1D220RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D160RB_1D160RB.IL.SD.M1003_BodyID',
      RBindex: '1D160RB',
      tag_carrier_id: '.L3F05_1D_1D160RB_1D160RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D165RB_1D165RB.IL.SD.M1003_BodyID',
      RBindex: '1D165RB',
      tag_carrier_id: '.L3F05_1D_1D165RB_1D165RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D170RB_1D170RB.IL.SD.M1003_BodyID',
      RBindex: '1D170RB',
      tag_carrier_id: '.L3F05_1D_1D170RB_1D170RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1D_1D175RB_1D175RB.IL.SD.M1003_BodyID',
      RBindex: '1D175RB',
      tag_carrier_id: '.L3F05_1D_1D175RB_1D175RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E225RB_1E225RB.IL.SD.M1003_BodyID',
      RBindex: '1E225RB',
      tag_carrier_id: '.L3F05_1E_1E225RB_1E225RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E230RB_1E230RB.IL.SD.M1003_BodyID',
      RBindex: '1E230RB',
      tag_carrier_id: '.L3F05_1E_1E230RB_1E230RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E235RB_1E235RB.IL.SD.M1003_BodyID',
      RBindex: '1E235RB',
      tag_carrier_id: '.L3F05_1E_1E235RB_1E235RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E240RB_1E240RB.IL.SD.M1003_BodyID',
      RBindex: '1E240RB',
      tag_carrier_id: '.L3F05_1E_1E240RB_1E240RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E270LT_1E270RB.IL.SD.M1003_BodyID',
      RBindex: '1E270RB',
      tag_carrier_id: '.L3F05_1E_1E270LT_1E270RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E265LT_1E265RB.IL.SD.M1003_BodyID',
      RBindex: '1E265RB',
      tag_carrier_id: '.L3F05_1E_1E265LT_1E265RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E260LT_1E260RB.IL.SD.M1003_BodyID',
      RBindex: '1E260RB',
      tag_carrier_id: '.L3F05_1E_1E260LT_1E260RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E255LT_1E255RB.IL.SD.M1003_BodyID',
      RBindex: '1E255RB',
      tag_carrier_id: '.L3F05_1E_1E255LT_1E255RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E290RB_1E290RB.IL.SD.M1003_BodyID',
      RBindex: '1E290RB',
      tag_carrier_id: '.L3F05_1E_1E290RB_1E290RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E295RB_1E295RB.IL.SD.M1003_BodyID',
      RBindex: '1E295RB',
      tag_carrier_id: '.L3F05_1E_1E295RB_1E295RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E300RB_1E300RB.IL.SD.M1003_BodyID',
      RBindex: '1E300RB',
      tag_carrier_id: '.L3F05_1E_1E300RB_1E300RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E305RB_1E305RB.IL.SD.M1003_BodyID',
      RBindex: '1E305RB',
      tag_carrier_id: '.L3F05_1E_1E305RB_1E305RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E370RB_1E370RB.IL.SD.M1003_BodyID',
      RBindex: '1E370RB',
      tag_carrier_id: '.L3F05_1E_1E370RB_1E370RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E365RB_1E365RB.IL.SD.M1003_BodyID',
      RBindex: '1E365RB',
      tag_carrier_id: '.L3F05_1E_1E365RB_1E365RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E360RB_1E360RB.IL.SD.M1003_BodyID',
      RBindex: '1E360RB',
      tag_carrier_id: '.L3F05_1E_1E360RB_1E360RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1E_1E355RB_1E355RB.IL.SD.M1003_BodyID',
      RBindex: '1E355RB',
      tag_carrier_id: '.L3F05_1E_1E355RB_1E355RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1F_14AS_1F280EL_1F280RB.IL.SD.M1003_BodyID',
      RBindex: '1F280RB',
      tag_carrier_id: '.L3F05_1F_14AS_1F280EL_1F280RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1H_1H400RB_1H400RB.IL.SD.M1003_BodyID',
      RBindex: '1H400RB',
      tag_carrier_id: '.L3F05_1H_1H400RB_1H400RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1H_1H410TT_1H410RB.IL.SD.M1003_BodyID',
      RBindex: '1H410RB',
      tag_carrier_id: '.L3F05_1H_1H410TT_1H410RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1H_1H415RB_1H415RB.IL.SD.M1003_BodyID',
      RBindex: '1H415RB',
      tag_carrier_id: '.L3F05_1H_1H415RB_1H415RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_1G310TC_1G310RB.IL.SD.M1003_BodyID',
      RBindex: '1G310RB',
      tag_carrier_id: '.L3F05_1G_1G310TC_1G310RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_15AS_1G315RB_1G315RB.IL.SD.M1003_BodyID',
      RBindex: '1G315RB',
      tag_carrier_id: '.L3F05_1G_15AS_1G315RB_1G315RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_15AS_1G320EL_1G320RB.IL.SD.M1003_BodyID',
      RBindex: '1G320RB',
      tag_carrier_id: '.L3F05_1G_15AS_1G320EL_1G320RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_1G330RB_1G330RB.IL.SD.M1003_BodyID',
      RBindex: '1G330RB',
      tag_carrier_id: '.L3F05_1G_1G330RB_1G330RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_1G335RB_1G335RB.IL.SD.M1003_BodyID',
      RBindex: '1G335RB',
      tag_carrier_id: '.L3F05_1G_1G335RB_1G335RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_1G340RB_1G340RB.IL.SD.M1003_BodyID',
      RBindex: '1G340RB',
      tag_carrier_id: '.L3F05_1G_1G340RB_1G340RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1G_1G345RB_1G345RB.IL.SD.M1003_BodyID',
      RBindex: '1G345RB',
      tag_carrier_id: '.L3F05_1G_1G345RB_1G345RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_15AS_1I430RB_1I430RB.IL.SD.M1003_BodyID',
      RBindex: '1I430RB',
      tag_carrier_id: '.L3F05_1I_15AS_1I430RB_1I430RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_1I435TC_1I435RB.IL.SD.M1003_BodyID',
      RBindex: '1I435RB',
      tag_carrier_id: '.L3F05_1I_1I435TC_1I435RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_1I440RB_1I440RB.IL.SD.M1003_BodyID',
      RBindex: '1I440RB',
      tag_carrier_id: '.L3F05_1I_1I440RB_1I440RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_1I445RB_1I445RB.IL.SD.M1003_BodyID',
      RBindex: '1I445RB',
      tag_carrier_id: '.L3F05_1I_1I445RB_1I445RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_1I450RB_1I450RB.IL.SD.M1003_BodyID',
      RBindex: '1I450RB',
      tag_carrier_id: '.L3F05_1I_1I450RB_1I450RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1I_1I455RB_1I455RB.IL.SD.M1003_BodyID',
      RBindex: '1I455RB',
      tag_carrier_id: '.L3F05_1I_1I455RB_1I455RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A005RB_1A005RB.IL.SD.M1003_BodyID',
      RBindex: '1A005RB',
      tag_carrier_id: '.L3F05_1A_1A005RB_1A005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A015RB_1A015RB.IL.SD.M1003_BodyID',
      RBindex: '1A015RB',
      tag_carrier_id: '.L3F05_1A_1A015RB_1A015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A020RB_1A020RB.IL.SD.M1003_BodyID',
      RBindex: '1A020RB',
      tag_carrier_id: '.L3F05_1A_1A020RB_1A020RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A025RB_1A025RB.IL.SD.M1003_BodyID',
      RBindex: '1A025RB',
      tag_carrier_id: '.L3F05_1A_1A025RB_1A025RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1A_1A030RB_1A030RB.IL.SD.M1003_BodyID',
      RBindex: '1A030RB',
      tag_carrier_id: '.L3F05_1A_1A030RB_1A030RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B035RB_1B035RB.IL.SD.M1003_BodyID',
      RBindex: '1B035RB',
      tag_carrier_id: '.L3F05_1B_1B035RB_1B035RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B040RB_1B040RB.IL.SD.M1003_BodyID',
      RBindex: '1B040RB',
      tag_carrier_id: '.L3F05_1B_1B040RB_1B040RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B045RB_1B045RB.IL.SD.M1003_BodyID',
      RBindex: '1B045RB',
      tag_carrier_id: '.L3F05_1B_1B045RB_1B045RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B050RB_1B050RB.IL.SD.M1003_BodyID',
      RBindex: '1B050RB',
      tag_carrier_id: '.L3F05_1B_1B050RB_1B050RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B195RB_1B195RB.IL.SD.M1003_BodyID',
      RBindex: '1B195RB',
      tag_carrier_id: '.L3F05_1B_1B195RB_1B195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F05',
      tag: '.L3F05_1B_1B200RB_1B200RB.IL.SD.M1003_BodyID',
      RBindex: '1B200RB',
      tag_carrier_id: '.L3F05_1B_1B200RB_1B200RB.IL.SD.I1030_RBDataSkidNo',
    },
  ],
  L3F06: [
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A005TT_1A005RB.IL.SD.M1003_BodyID',
      RBindex: '1A005RB',
      tag_carrier_id: '.L3F06_1A_1A005TT_1A005RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A015RB_1A015RB.IL.SD.M1003_BodyID',
      RBindex: '1A015RB',
      tag_carrier_id: '.L3F06_1A_1A015RB_1A015RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A025LT_1A025RB.IL.SD.M1003_BodyID',
      RBindex: '1A025RB',
      tag_carrier_id: '.L3F06_1A_1A025LT_1A025RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A570RB_1A570RB.IL.SD.M1003_BodyID',
      RBindex: '1A570RB',
      tag_carrier_id: '.L3F06_1A_1A570RB_1A570RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A575RB_1A575RB.IL.SD.M1003_BodyID',
      RBindex: '1A575RB',
      tag_carrier_id: '.L3F06_1A_1A575RB_1A575RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B045LT_1B045RB.IL.SD.M1003_BodyID',
      RBindex: '1B045RB',
      tag_carrier_id: '.L3F06_1B_1B045LT_1B045RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B055LT_1B055RB.IL.SD.M1003_BodyID',
      RBindex: '1B055RB',
      tag_carrier_id: '.L3F06_1B_1B055LT_1B055RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B075LT_1B075RB.IL.SD.M1003_BodyID',
      RBindex: '1B075RB',
      tag_carrier_id: '.L3F06_1B_1B075LT_1B075RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B080LT_1B080RB.IL.SD.M1003_BodyID',
      RBindex: '1B080RB',
      tag_carrier_id: '.L3F06_1B_1B080LT_1B080RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B085LT_1B085RB.IL.SD.M1003_BodyID',
      RBindex: '1B085RB',
      tag_carrier_id: '.L3F06_1B_1B085LT_1B085RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B090LT_1B090RB.IL.SD.M1003_BodyID',
      RBindex: '1B090RB',
      tag_carrier_id: '.L3F06_1B_1B090LT_1B090RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B310RB_1B310RB.IL.SD.M1003_BodyID',
      RBindex: '1B310RB',
      tag_carrier_id: '.L3F06_1B_1B310RB_1B310RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B325RB_1B325RB.IL.SD.M1003_BodyID',
      RBindex: '1B325RB',
      tag_carrier_id: '.L3F06_1B_1B325RB_1B325RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B335RB_1B335RB.IL.SD.M1003_BodyID',
      RBindex: '1B335RB',
      tag_carrier_id: '.L3F06_1B_1B335RB_1B335RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B340RB_1B340RB.IL.SD.M1003_BodyID',
      RBindex: '1B340RB',
      tag_carrier_id: '.L3F06_1B_1B340RB_1B340RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B350RB_1B350RB.IL.SD.M1003_BodyID',
      RBindex: '1B350RB',
      tag_carrier_id: '.L3F06_1B_1B350RB_1B350RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C110LT_1C110RB.IL.SD.M1003_BodyID',
      RBindex: '1C110RB',
      tag_carrier_id: '.L3F06_1C_1C110LT_1C110RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C125LT_1C125RB.IL.SD.M1003_BodyID',
      RBindex: '1C125RB',
      tag_carrier_id: '.L3F06_1C_1C125LT_1C125RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C130LT_1C130RB.IL.SD.M1003_BodyID',
      RBindex: '1C130RB',
      tag_carrier_id: '.L3F06_1C_1C130LT_1C130RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C145LT_1C145RB.IL.SD.M1003_BodyID',
      RBindex: '1C145RB',
      tag_carrier_id: '.L3F06_1C_1C145LT_1C145RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C150LT_1C150RB.IL.SD.M1003_BodyID',
      RBindex: '1C150RB',
      tag_carrier_id: '.L3F06_1C_1C150LT_1C150RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C155LT_1C155RB.IL.SD.M1003_BodyID',
      RBindex: '1C155RB',
      tag_carrier_id: '.L3F06_1C_1C155LT_1C155RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C360RB_1C360RB.IL.SD.M1003_BodyID',
      RBindex: '1C360RB',
      tag_carrier_id: '.L3F06_1C_1C360RB_1C360RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C370RB_1C370RB.IL.SD.M1003_BodyID',
      RBindex: '1C370RB',
      tag_carrier_id: '.L3F06_1C_1C370RB_1C370RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C385RB_1C385RB.IL.SD.M1003_BodyID',
      RBindex: '1C385RB',
      tag_carrier_id: '.L3F06_1C_1C385RB_1C385RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C395RB_1C395RB.IL.SD.M1003_BodyID',
      RBindex: '1C395RB',
      tag_carrier_id: '.L3F06_1C_1C395RB_1C395RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D312RB_1D312RB.IL.SD.M1003_BodyID',
      RBindex: '1D312RB',
      tag_carrier_id: '.L3F06_1D_1D312RB_1D312RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D315RB_1D315RB.IL.SD.M1003_BodyID',
      RBindex: '1D315RB',
      tag_carrier_id: '.L3F06_1D_1D315RB_1D315RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D327RB_1D327RB.IL.SD.M1003_BodyID',
      RBindex: '1D327RB',
      tag_carrier_id: '.L3F06_1D_1D327RB_1D327RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D337RB_1D337RB.IL.SD.M1003_BodyID',
      RBindex: '1D337RB',
      tag_carrier_id: '.L3F06_1D_1D337RB_1D337RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D342RB_1D342RB.IL.SD.M1003_BodyID',
      RBindex: '1D342RB',
      tag_carrier_id: '.L3F06_1D_1D342RB_1D342RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D352RB_1D352RB.IL.SD.M1003_BodyID',
      RBindex: '1D352RB',
      tag_carrier_id: '.L3F06_1D_1D352RB_1D352RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D320RB_1D320RB.IL.SD.M1003_BodyID',
      RBindex: '1D320RB',
      tag_carrier_id: '.L3F06_1D_1D320RB_1D320RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D330RB_1D330RB.IL.SD.M1003_BodyID',
      RBindex: '1D330RB',
      tag_carrier_id: '.L3F06_1D_1D330RB_1D330RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D345RB_1D345RB.IL.SD.M1003_BodyID',
      RBindex: '1D345RB',
      tag_carrier_id: '.L3F06_1D_1D345RB_1D345RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D355RB_1D355RB.IL.SD.M1003_BodyID',
      RBindex: '1D355RB',
      tag_carrier_id: '.L3F06_1D_1D355RB_1D355RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D165LT_1D165RB.IL.SD.M1003_BodyID',
      RBindex: '1D165RB',
      tag_carrier_id: '.L3F06_1D_1D165LT_1D165RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D170LT_1D170RB.IL.SD.M1003_BodyID',
      RBindex: '1D170RB',
      tag_carrier_id: '.L3F06_1D_1D170LT_1D170RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D185LT_1D185RB.IL.SD.M1003_BodyID',
      RBindex: '1D185RB',
      tag_carrier_id: '.L3F06_1D_1D185LT_1D185RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D195LT_1D195RB.IL.SD.M1003_BodyID',
      RBindex: '1D195RB',
      tag_carrier_id: '.L3F06_1D_1D195LT_1D195RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D215LT_1D215RB.IL.SD.M1003_BodyID',
      RBindex: '1D215RB',
      tag_carrier_id: '.L3F06_1D_1D215LT_1D215RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D220LT_1D220RB.IL.SD.M1003_BodyID',
      RBindex: '1D220RB',
      tag_carrier_id: '.L3F06_1D_1D220LT_1D220RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D225LT_1D225RB.IL.SD.M1003_BodyID',
      RBindex: '1D225RB',
      tag_carrier_id: '.L3F06_1D_1D225LT_1D225RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D230LT_1D230RB.IL.SD.M1003_BodyID',
      RBindex: '1D230RB',
      tag_carrier_id: '.L3F06_1D_1D230LT_1D230RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E362RB_1E362RB.IL.SD.M1003_BodyID',
      RBindex: '1E362RB',
      tag_carrier_id: '.L3F06_1E_1E362RB_1E362RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E372RB_1E372RB.IL.SD.M1003_BodyID',
      RBindex: '1E372RB',
      tag_carrier_id: '.L3F06_1E_1E372RB_1E372RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E387RB_1E387RB.IL.SD.M1003_BodyID',
      RBindex: '1E387RB',
      tag_carrier_id: '.L3F06_1E_1E387RB_1E387RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E397RB_1E397RB.IL.SD.M1003_BodyID',
      RBindex: '1E397RB',
      tag_carrier_id: '.L3F06_1E_1E397RB_1E397RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E365RB_1E365RB.IL.SD.M1003_BodyID',
      RBindex: '1E365RB',
      tag_carrier_id: '.L3F06_1E_1E365RB_1E365RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E375RB_1E375RB.IL.SD.M1003_BodyID',
      RBindex: '1E375RB',
      tag_carrier_id: '.L3F06_1E_1E375RB_1E375RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E380RB_1E380RB.IL.SD.M1003_BodyID',
      RBindex: '1E380RB',
      tag_carrier_id: '.L3F06_1E_1E380RB_1E380RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E390RB_1E390RB.IL.SD.M1003_BodyID',
      RBindex: '1E390RB',
      tag_carrier_id: '.L3F06_1E_1E390RB_1E390RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D250LT_1E250RB.IL.SD.M1003_BodyID',
      RBindex: '1E250RB',
      tag_carrier_id: '.L3F06_1E_1D250LT_1E250RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D265LT_1E265RB.IL.SD.M1003_BodyID',
      RBindex: '1E265RB',
      tag_carrier_id: '.L3F06_1E_1D265LT_1E265RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D270LT_1E270RB.IL.SD.M1003_BodyID',
      RBindex: '1E270RB',
      tag_carrier_id: '.L3F06_1E_1D270LT_1E270RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D285LT_1E285RB.IL.SD.M1003_BodyID',
      RBindex: '1E285RB',
      tag_carrier_id: '.L3F06_1E_1D285LT_1E285RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D290LT_1E290RB.IL.SD.M1003_BodyID',
      RBindex: '1E290RB',
      tag_carrier_id: '.L3F06_1E_1D290LT_1E290RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1D295LT_1E295RB.IL.SD.M1003_BodyID',
      RBindex: '1E295RB',
      tag_carrier_id: '.L3F06_1E_1D295LT_1E295RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1G535TT_1G535RB.IL.SD.M1003_BodyID',
      RBindex: '1G535RB',
      tag_carrier_id: '.L3F06_1F_1G535TT_1G535RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F530TT_1F530RB.IL.SD.M1003_BodyID',
      RBindex: '1F530RB',
      tag_carrier_id: '.L3F06_1F_1F530TT_1F530RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F525RB_1F525RB.IL.SD.M1003_BodyID',
      RBindex: '1F525RB',
      tag_carrier_id: '.L3F06_1F_1F525RB_1F525RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F520RB_1F520RB.IL.SD.M1003_BodyID',
      RBindex: '1F520RB',
      tag_carrier_id: '.L3F06_1F_1F520RB_1F520RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F515RB_1F515RB.IL.SD.M1003_BodyID',
      RBindex: '1F515RB',
      tag_carrier_id: '.L3F06_1F_1F515RB_1F515RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F510TT_1F510RB.IL.SD.M1003_BodyID',
      RBindex: '1F510RB',
      tag_carrier_id: '.L3F06_1F_1F510TT_1F510RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1F_1F500TT_1F500RB.IL.SD.M1003_BodyID',
      RBindex: '1F500RB',
      tag_carrier_id: '.L3F06_1F_1F500TT_1F500RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G540RB_1G540RB.IL.SD.M1003_BodyID',
      RBindex: '1G540RB',
      tag_carrier_id: '.L3F06_1G_1G540RB_1G540RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G545RB_1G545RB.IL.SD.M1003_BodyID',
      RBindex: '1G545RB',
      tag_carrier_id: '.L3F06_1G_1G545RB_1G545RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G550RB_1G550RB.IL.SD.M1003_BodyID',
      RBindex: '1G550RB',
      tag_carrier_id: '.L3F06_1G_1G550RB_1G550RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G555RB_1G555RB.IL.SD.M1003_BodyID',
      RBindex: '1G555RB',
      tag_carrier_id: '.L3F06_1G_1G555RB_1G555RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G560TC_1G560RB.IL.SD.M1003_BodyID',
      RBindex: '1G560RB',
      tag_carrier_id: '.L3F06_1G_1G560TC_1G560RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1G_1G565RB_1G565RB.IL.SD.M1003_BodyID',
      RBindex: '1G565RB',
      tag_carrier_id: '.L3F06_1G_1G565RB_1G565RB.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1A_1A030LT_1A030LT.IL.SD.M1003_BodyID',
      RBindex: '1A030LT',
      tag_carrier_id: '.L3F06_1A_1A030LT_1A030LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B050LT_1B050LT.IL.SD.M1003_BodyID',
      RBindex: '1B050LT',
      tag_carrier_id: '.L3F06_1B_1B050LT_1B050LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1B_1B060LT_1B060LT.IL.SD.M1003_BodyID',
      RBindex: '1B060LT',
      tag_carrier_id: '.L3F06_1B_1B060LT_1B060LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1C_1C105LT_1C105LT.IL.SD.M1003_BodyID',
      RBindex: '1C105LT',
      tag_carrier_id: '.L3F06_1C_1C105LT_1C105LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D170LT_1D170LT.IL.SD.M1003_BodyID',
      RBindex: '1D170LT',
      tag_carrier_id: '.L3F06_1D_1D170LT_1D170LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D172LT_1D172LT.IL.SD.M1003_BodyID',
      RBindex: '1D172LT',
      tag_carrier_id: '.L3F06_1D_1D172LT_1D172LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D175LT_1D175LT.IL.SD.M1003_BodyID',
      RBindex: '1D175LT',
      tag_carrier_id: '.L3F06_1D_1D175LT_1D175LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D190LT_1D190LT.IL.SD.M1003_BodyID',
      RBindex: '1D190LT',
      tag_carrier_id: '.L3F06_1D_1D190LT_1D190LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1D_1D200LT_1D200LT.IL.SD.M1003_BodyID',
      RBindex: '1D200LT',
      tag_carrier_id: '.L3F06_1D_1D200LT_1D200LT.IL.SD.I1030_RBDataSkidNo',
    },
    {
      plc: 'L3F06',
      tag: '.L3F06_1E_1E245LT_1E245LT.IL.SD.M1003_BodyID',
      RBindex: '1E245LT',
      tag_carrier_id: '.L3F06_1E_1E245LT_1E245LT.IL.SD.I1030_RBDataSkidNo',
    },
  ],
}

// ============================================================
// 3. 错误处理
// ============================================================
// 3. 错误处理
// ============================================================

const hasError = ref(false)
const errorMessage = ref('')
const reloadPage = () => window.location.reload()

onErrorCaptured((err) => {
  console.error('组件错误:', err)
  hasError.value = true
  errorMessage.value = err.message || '未知错误'
  return false
})

// ============================================================
// 4. 响应式数据
// ============================================================

const tableLoading = ref(false)
const deviceData = ref([])
const connectionStatus = ref('disconnected')
const socket = ref(null)
const reconnectAttempts = ref(0)
const showOfflineList = ref(false)

// 车型
const models = ref([])
const codeToModelMap = reactive({})
const deviceRowMap = ref(new Map())

// 映射对话框
const showMappingDialog = ref(false)
const currentModelKey = ref('')
const currentModelName = ref('')
const currentModelCodes = ref([])

// ============================================================
// 5. 工位分组
// ============================================================

const pvcStations = computed(() => STATIONS.filter((s) => s.group === 'PVC'))
const sandingStations = computed(() =>
  STATIONS.filter((s) => s.group === '打磨'),
)
const stationKeys = computed(() => STATIONS.map((s) => s.key))

// ============================================================
// 6. 车型管理
// ============================================================

const loadModels = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.models)
  if (saved) {
    try {
      models.value = JSON.parse(saved)
      models.value = models.value.map((m) => ({ ...m, codes: m.codes || [] }))
      if (models.value.length === 0) {
        models.value = JSON.parse(JSON.stringify(DEFAULT_MODELS))
        saveModels()
      }
    } catch {
      models.value = JSON.parse(JSON.stringify(DEFAULT_MODELS))
      saveModels()
    }
  } else {
    models.value = JSON.parse(JSON.stringify(DEFAULT_MODELS))
    saveModels()
  }
  rebuildCodeMapping()
}

const saveModels = () => {
  localStorage.setItem(STORAGE_KEYS.models, JSON.stringify(models.value))
}

const rebuildCodeMapping = () => {
  Object.keys(codeToModelMap).forEach((k) => delete codeToModelMap[k])
  models.value.forEach((model) => {
    model.codes.forEach((code) => {
      if (code && code !== '无效') {
        codeToModelMap[code] = model.key
      }
    })
  })
  localStorage.setItem(STORAGE_KEYS.mapping, JSON.stringify(codeToModelMap))
}

const handleAddModel = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请输入新车名称', '添加车型', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValidator: (val) => {
        if (!val || !val.trim()) return '名称不能为空'
        if (models.value.some((m) => m.displayName === val.trim()))
          return '该车型已存在'
        return true
      },
    })
    if (value) {
      models.value.push({
        key: `M${Date.now()}`,
        displayName: value.trim(),
        codes: [],
      })
      saveModels()
      rebuildCodeMapping()
      ElMessage.success('已添加车型')
    }
  } catch {
    /* 用户取消 */
  }
}

const handleDeleteModel = async (row) => {
  if (row.isTotalRow || row.isAddRow) return
  try {
    await ElMessageBox.confirm(
      `确定要删除车型"${row.displayName}"吗？`,
      '确认删除',
      { type: 'warning' },
    )
    const index = models.value.findIndex((m) => m.key === row.key)
    if (index !== -1) {
      models.value.splice(index, 1)
      saveModels()
      rebuildCodeMapping()
      ElMessage.success('已删除')
    }
  } catch {
    /* 用户取消 */
  }
}

// ===== 编辑车型（重命名 + 代码映射） =====
const handleEditModel = async (row) => {
  if (row.isTotalRow || row.isAddRow) return

  // 先弹窗重命名
  try {
    const { value } = await ElMessageBox.prompt('请输入新名称', '重命名车型', {
      confirmButtonText: '下一步 (编辑FIS映射)',
      cancelButtonText: '取消',
      inputValue: row.displayName,
      inputValidator: (val) => {
        if (!val || !val.trim()) return '名称不能为空'
        if (
          models.value.some(
            (m) => m.displayName === val.trim() && m.key !== row.key,
          )
        )
          return '该名称已存在'
        return true
      },
    })

    if (value && value.trim() !== row.displayName) {
      const model = models.value.find((m) => m.key === row.key)
      if (model) {
        model.displayName = value.trim()
        saveModels()
        ElMessage.success('已重命名')
      }
    }

    // 打开代码映射对话框
    const model = models.value.find((m) => m.key === row.key)
    if (model) {
      currentModelKey.value = model.key
      currentModelName.value = model.displayName
      currentModelCodes.value = (model.codes || []).map((c) => ({ code: c }))
      if (currentModelCodes.value.length === 0) {
        currentModelCodes.value = [{ code: '' }]
      }
      showMappingDialog.value = true
    }
  } catch (error) {
    if (error === 'cancel') {
      // 用户取消了重命名，仍然打开映射对话框
      const model = models.value.find((m) => m.key === row.key)
      if (model) {
        currentModelKey.value = model.key
        currentModelName.value = model.displayName
        currentModelCodes.value = (model.codes || []).map((c) => ({ code: c }))
        if (currentModelCodes.value.length === 0) {
          currentModelCodes.value = [{ code: '' }]
        }
        showMappingDialog.value = true
      }
    }
  }
}

const addCodeItem = () => {
  currentModelCodes.value.push({ code: '' })
}

const removeCodeItem = (index) => {
  if (currentModelCodes.value.length > 1) {
    currentModelCodes.value.splice(index, 1)
  } else {
    ElMessage.warning('至少保留一个代码')
  }
}

const saveMapping = () => {
  const codes = currentModelCodes.value
    .map((item) => item.code.trim())
    .filter((code) => code !== '')

  const model = models.value.find((m) => m.key === currentModelKey.value)
  if (model) {
    model.codes = codes
    saveModels()
    rebuildCodeMapping()
    ElMessage.success(`已保存 ${codes.length} 个FIS代码映射`)
    showMappingDialog.value = false
  }
}

// ============================================================
// 7. 表格数据计算
// ============================================================

const getStationKey = (device) => device.plc || null

const extractTypeCode = (value) => {
  if (!value) return ''
  return value.length >= 16 ? value.substring(14, 16) : ''
}

const calculateTableStats = () => {
  const stats = {}
  const totals = {}
  const stationTotals = {}

  models.value.forEach((model) => {
    stats[model.key] = {}
    stationKeys.value.forEach((key) => {
      stats[model.key][key] = 0
    })
    totals[model.key] = 0
  })
  stationKeys.value.forEach((key) => {
    stationTotals[key] = 0
  })

  deviceData.value.forEach((device) => {
    if (!device.value || device.connectionStatus !== 'online') return

    const typeCode = extractTypeCode(device.value)
    const modelKey = codeToModelMap[typeCode]
    if (!modelKey) return

    const stationKey = getStationKey(device)
    if (!stationKey || !stationKeys.value.includes(stationKey)) return

    if (stats[modelKey] && stats[modelKey][stationKey] !== undefined) {
      stats[modelKey][stationKey] += 1
      totals[modelKey] = (totals[modelKey] || 0) + 1
      stationTotals[stationKey] = (stationTotals[stationKey] || 0) + 1
    }
  })

  return { stats, totals, stationTotals }
}

const tableRows = computed(() => {
  const { stats, totals, stationTotals } = calculateTableStats()
  const rows = []

  models.value.forEach((model) => {
    const row = {
      key: model.key,
      displayName: model.displayName,
      isTotalRow: false,
      isAddRow: false,
      total: totals[model.key] || 0,
    }
    stationKeys.value.forEach((key) => {
      row[key] = stats[model.key]?.[key] || 0
    })
    rows.push(row)
  })

  rows.push({
    key: '__add__',
    displayName: '',
    isTotalRow: false,
    isAddRow: true,
    total: 0,
  })

  const totalRow = {
    key: '__total__',
    displayName: '合计',
    isTotalRow: true,
    isAddRow: false,
    total: 0,
  }
  stationKeys.value.forEach((key) => {
    totalRow[key] = stationTotals[key] || 0
    totalRow.total += stationTotals[key] || 0
  })
  rows.push(totalRow)

  return rows
})

// ============================================================
// 8. 统计信息
// ============================================================

const onlineCount = computed(
  () => deviceData.value.filter((d) => d.connectionStatus === 'online').length,
)
const totalDeviceCount = computed(() => deviceData.value.length)
const offlineCount = computed(
  () => deviceData.value.filter((d) => d.connectionStatus !== 'online').length,
)

const offlineDevices = computed(() => {
  return deviceData.value
    .filter((d) => d.connectionStatus !== 'online')
    .map((d) => ({ id: d.id, plc: d.plc, tag: d.tag, RBindex: d.RBindex }))
})

// ============================================================
// 9. WebSocket
// ============================================================

const getAllDevices = () => {
  const devices = []
  STATIONS.forEach((station) => {
    const configs = DEVICE_CONFIGS[station.key] || []
    configs.forEach((device) => {
      devices.push({
        ...device,
        plc: device.plc || station.key,
      })
    })
  })
  return devices
}

const connectWebSocket = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) return
  connectionStatus.value = 'connecting'
  tableLoading.value = true

  try {
    let url = WS_URL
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
  reconnectAttempts.value = 0
  ElNotification.success({ title: '连接成功', message: 'WebSocket已建立' })

  const allDevices = getAllDevices()
  allDevices.forEach((param, idx) => {
    setTimeout(() => subscribeDevice(param), idx * 50)
  })
  startHeartbeat()
}

const onSocketMessage = (event) => {
  try {
    const data = JSON.parse(event.data)
    if (!data.tag) return

    const tagParts = data.tag.split('.')
    const plc = tagParts[0]
    const tag = '.' + tagParts.slice(1).join('.')

    const isSkidNo =
      data.tag.includes('I1030_RBDataSkidNo') || data.tag.includes('SkidNo')
    const currentTime = new Date()

    if (isSkidNo) {
      const result = findDeviceByTag(plc, tag)
      if (result) {
        result.row.skidNo = data.value || '0000'
        result.row.skidNoUpdateTime = currentTime
      }
    } else {
      const result = findDeviceByTag(plc, tag)
      if (result) {
        result.row.value = data.value || 'N/A'
        result.row.lastUpdateTime = currentTime
        result.row.connectionStatus = 'online'
        result.row.updateCount++
        if (!result.row.hasData) result.row.hasData = true
      }
    }
  } catch (error) {
    console.error('数据解析失败:', error)
  }
}

const onSocketClose = () => {
  connectionStatus.value = 'disconnected'
  tableLoading.value = false
  if (reconnectAttempts.value < WS_MAX_RECONNECT_ATTEMPTS) {
    reconnectAttempts.value++
    setTimeout(connectWebSocket, WS_RECONNECT_DELAY * reconnectAttempts.value)
  }
}

const onSocketError = (error) => {
  console.error('WebSocket错误:', error)
  connectionStatus.value = 'disconnected'
  tableLoading.value = false
}

const subscribeDevice = (param) => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    socket.value.send(
      JSON.stringify({
        id: param.id || '',
        type: param.type || 'advise',
        plc: param.plc,
        tag: param.tag,
      }),
    )

    if (param.tag_carrier_id) {
      setTimeout(() => {
        try {
          socket.value?.send(
            JSON.stringify({
              id: param.id || '',
              type: param.type || 'advise',
              plc: param.plc,
              tag: param.tag_carrier_id,
            }),
          )
        } catch (error) {
          console.error('滑撬号订阅失败:', error)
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
    } else {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
  }, HEARTBEAT_INTERVAL)
}

// ============================================================
// 10. 设备数据管理
// ============================================================

const findDeviceByTag = (plc, tag) => {
  const key = `${plc}_${tag}`
  const index = deviceRowMap.value.get(key)
  if (index !== undefined && index < deviceData.value.length) {
    return { row: deviceData.value[index], index }
  }
  return null
}

const initDeviceData = () => {
  deviceData.value = []
  deviceRowMap.value.clear()

  const allDevices = getAllDevices()
  allDevices.forEach((param, index) => {
    const key = `${param.plc}_${param.tag}`
    deviceData.value.push({
      ...param,
      id: key,
      value: null,
      connectionStatus: 'waiting',
      lastUpdateTime: null,
      hasData: false,
      updateCount: 0,
      skidNo: '0000',
      skidNoUpdateTime: null,
    })
    deviceRowMap.value.set(key, index)
  })
}

// ============================================================
// 11. 生命周期
// ============================================================

onMounted(() => {
  loadModels()
  initDeviceData()
  setTimeout(connectWebSocket, 1000)
})

onUnmounted(() => {
  if (socket.value) {
    socket.value.onmessage = null
    socket.value.onclose = null
    socket.value.onerror = null
    socket.value.close()
    socket.value = null
  }
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
    heartbeatTimer = null
  }
})
</script>

<style scoped>
/* 铺满视口 */
.app-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
  overflow: hidden;
  z-index: 999;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 16px;
  background: #ffffff;
  flex-shrink: 0;
  min-height: 44px;
  border-bottom: 1px solid #e8ecf0;
  flex-wrap: wrap;
  gap: 4px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-icon {
  font-size: 18px;
  color: #409eff;
}

.header-title {
  font-size: 16px;
  font-weight: 700;
  color: #1d2129;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.stats-info {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.connection-status {
  display: flex;
  align-items: center;
}

.offline-list {
  flex-shrink: 0;
  padding: 2px 16px;
  background: #fffbe6;
  border-bottom: 1px solid #ffe58f;
  max-height: 70px;
  overflow-y: auto;
}

.offline-tags {
  display: flex;
  flex-wrap: wrap;
  padding: 2px 0;
}

.offline-tags .el-tag {
  margin: 1px 3px;
}

.table-wrapper {
  flex: 1;
  background: #ffffff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.table-wrapper :deep(.el-table) {
  height: 100%;
}

.table-wrapper :deep(.el-table__body-wrapper) {
  overflow-y: auto;
}

.table-wrapper :deep(.group-header-col .cell) {
  background: #f5f7fa;
  font-weight: 700;
  color: #1d2129;
}

.cell-number {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
}

.cell-number.total {
  color: #409eff;
  font-weight: 700;
}

.model-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.model-name {
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background 0.2s;
  font-weight: 500;
  font-size: 14px;
}

.model-name:hover {
  background: #e8f0fe;
}

.delete-btn {
  opacity: 0.3;
  transition: opacity 0.2s;
  padding: 2px;
}

.model-cell:hover .delete-btn {
  opacity: 1;
}

.add-row-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.total-row-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.total-label {
  font-weight: 700;
  color: #409eff;
  font-size: 14px;
}

.table-wrapper :deep(.el-table__row:last-child) {
  background: #f5f9ff !important;
}

.table-wrapper :deep(.el-table__row:last-child td) {
  border-top: 2px solid #409eff;
}

.mapping-dialog {
  padding: 10px 0;
}

.mapping-list {
  margin: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mapping-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 6px;
}

.error-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f0f2f5;
}
</style>
