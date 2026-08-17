<!--
 * 修改时间：2025年8月19日 20:19
 * 主要修改内容：新增返回数据看板快捷按钮，支持从Dashboard页面KPI卡片跳转过来的自动筛选功能
 * 修改详情：
 *   1. 新增返回数据看板按钮，位于数据表格左上角
 *   2. 支持从URL参数读取onlineStatus筛选条件，实现点击Dashboard KPI卡片自动筛选对应状态的雪橇
 * 创建者/修改者: chenliang
 * 原修改时间：2025年8月17日 18:45
 * 原主要内容：修复前端表格默认排序覆盖后端排序的问题，移除表格的default-sort属性以保持后端排序结果
 * 更早修改时间：2025年8月15日11点41分
 * 更早主要内容：添加双模型优化支持，新增综合评分排序、分割照片显示等功能
 * 作者：chenliang
-->
<template>
  <div class="skid-container">
    <!-- 筛选条件 -->
    <el-card class="mb-4 filter-card">
      <div class="filter-container">
        <!-- 主要筛选条件行 - 水平2:3:3:2分割 -->
        <div class="filter-main-row filter-section filter-basic">
          <!-- 雪橇编号筛选器 - 占2份 -->
          <div class="filter-item filter-skid">
            <div class="filter-label">雪橇编号：</div>
            <el-input
              placeholder="请输入雪橇编号"
              v-model="filters.skidId"
              class="filter-input"
              clearable
            ></el-input>
          </div>

          <!-- 清洁度状态筛选器 - 占3份 -->
          <div class="filter-item filter-clean">
            <div class="filter-label">清洁度状态：</div>
            <el-radio-group
              v-model="filters.cleanStatus"
              class="filter-radio-group"
            >
              <el-radio label="">全部</el-radio>
              <el-radio label="C">干净 (C)</el-radio>
              <el-radio label="M">中度 (M)</el-radio>
              <el-radio label="S">严重 (S)</el-radio>
            </el-radio-group>
          </div>

          <!-- 上下线状态筛选器 - 占3份 -->
          <div class="filter-item filter-online">
            <div class="filter-label">上下线状态：</div>
            <el-radio-group
              v-model="filters.onlineStatus"
              class="filter-radio-group"
            >
              <el-radio label="">全部</el-radio>
              <el-radio label="online">在线</el-radio>
              <el-radio label="offline">离线</el-radio>
              <el-radio label="cleaning">清洁中</el-radio>
            </el-radio-group>
          </div>

          <!-- 综合评分排序筛选器 - 占2份 -->
          <div class="filter-item filter-score">
            <div class="filter-label">排序方式：</div>
            <el-radio-group
              v-model="filters.scoreOrder"
              class="filter-radio-group"
            >
              <el-radio label="desc">综合评分 ↓</el-radio>
              <el-radio label="asc">综合评分 ↑</el-radio>
              <el-radio label="time_desc">按检测时间 ↓</el-radio>
              <el-radio label="time_asc">按检测时间 ↑</el-radio>
            </el-radio-group>
          </div>
        </div>

        <!-- 时间筛选器区域 -->
        <div class="filter-section filter-time">
          <div class="time-filters-row">
            <!-- 检测时间筛选器 -->
            <div class="time-filter-item">
              <div class="filter-label">检测时间：</div>
              <div class="date-picker-wrapper">
                <el-date-picker
                  v-model="filters.inspectionTimeRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  class="filter-date-picker"
                  clearable
                ></el-date-picker>
              </div>
            </div>

            <!-- 状态变更时间筛选器 -->
            <div class="time-filter-item">
              <div class="filter-label">上下线时间：</div>
              <div class="date-picker-wrapper">
                <el-date-picker
                  v-model="filters.statusChangeTimeRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  class="filter-date-picker"
                  clearable
                ></el-date-picker>
              </div>
            </div>
          </div>
        </div>

        <!-- 按钮组 -->
        <div class="filter-buttons">
          <el-button type="primary" @click="searchData">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据表格 -->
    <el-card>
      <div class="table-header-buttons">
        <el-button type="success" @click="goToDashboard" plain>
          <el-icon><DataBoard /></el-icon>
          返回数据看板
        </el-button>

        <el-button
          type="primary"
          @click="openAddSkidDialog"
          v-if="showAddButton"
        >
          <el-icon><Plus /></el-icon>
          新增雪橇
        </el-button>
      </div>

      <el-table :data="skidList" border stripe style="width: 100%">
        <el-table-column
          prop="skidId"
          label="雪橇编号"
          sortable
          width="120"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          prop="comprehensiveScore"
          label="综合评分"
          sortable
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <span class="score-value">
              {{
                scope.row.comprehensiveScore
                  ? scope.row.comprehensiveScore.toFixed(3)
                  : '-'
              }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="cleanStatus"
          label="清洁度状态"
          sortable
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <div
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
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="pixelArea"
          label="污染面积"
          sortable
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <span class="score-value">
              {{ scope.row.pixelArea ? scope.row.pixelArea : '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="inspectionTime"
          label="检测时间"
          sortable
          width="180"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          prop="onlineStatus"
          label="上下线状态"
          sortable
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <div
              class="status-badge"
              :class="{
                'status-online': scope.row.onlineStatus === 'online',
                'status-cleaning': scope.row.onlineStatus === 'cleaning',
                'status-offline': scope.row.onlineStatus === 'offline',
              }"
            >
              {{
                scope.row.onlineStatus === 'online'
                  ? '在线'
                  : scope.row.onlineStatus === 'cleaning'
                    ? '清洁中'
                    : '离线'
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="statusChangeTime"
          label="上下线时间"
          sortable
          width="180"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          label="最新检测照片"
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <el-image
              v-if="scope.row.lastPhoto"
              style="width: 80px; height: 60px"
              :src="scope.row.lastPhoto"
              :preview-src-list="[scope.row.lastPhoto]"
              preview-teleported
              fit="cover"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <span v-else class="text-gray-400">无照片</span>
          </template>
        </el-table-column>

        <el-table-column
          label="最新分割照片"
          width="120"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <el-image
              v-if="scope.row.lastPhotoSeg"
              style="width: 80px; height: 60px"
              :src="scope.row.lastPhotoSeg"
              :preview-src-list="[scope.row.lastPhotoSeg]"
              preview-teleported
              fit="cover"
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <span v-else class="text-gray-400">无照片</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="remarks"
          label="备注"
          min-width="120"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          label="操作"
          fixed="right"
          width="280"
          align="center"
          header-align="center"
        >
          <template #default="scope">
            <div class="button-group">
              <el-button
                type="primary"
                size="small"
                @click="viewCleanHistory(scope.row.skidId)"
              >
                检测历史
              </el-button>
              <el-button
                type="info"
                size="small"
                @click="viewStatusHistory(scope.row.skidId)"
              >
                上下线
              </el-button>
              <el-button
                type="warning"
                size="small"
                @click="openEditSkidDialog(scope.row)"
              >
                编辑
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="flex justify-end mt-4">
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

    <!-- 编辑雪橇对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="isAddingSkid ? '新增雪橇' : '编辑雪橇信息'"
      width="600px"
      destroy-on-close
    >
      <el-form
        :model="editingSkid"
        label-width="120px"
        :rules="skidRules"
        ref="skidFormRef"
      >
        <el-form-item label="雪橇编号" prop="skidId">
          <el-input
            v-model="editingSkid.skidId"
            :disabled="!isAddingSkid"
          ></el-input>
        </el-form-item>
        <el-form-item label="清洁度状态" prop="cleanStatus">
          <el-select
            v-model="editingSkid.cleanStatus"
            style="width: 100%"
            disabled
          >
            <el-option label="干净 (C)" value="C"></el-option>
            <el-option label="中度 (M)" value="M"></el-option>
            <el-option label="严重 (S)" value="S"></el-option>
          </el-select>
        </el-form-item>

        <!-- v3.1 双模型优化新增字段（只读显示） -->
        <template v-if="!isAddingSkid">
          <el-form-item label="综合评分">
            <el-input
              v-model="formattedComprehensiveScore"
              :disabled="!isAddingSkid"
              placeholder="暂无评分数据"
            ></el-input>
          </el-form-item>

          <el-form-item label="污染面积">
            <el-input
              v-model="formattedPixelArea"
              :disabled="!isAddingSkid"
              placeholder="暂无污染面积数据"
            ></el-input>
          </el-form-item>

          <!-- 检测照片和最新分割照片 - 一行两列布局 -->
          <el-form-item label="检测照片">
            <div class="photo-row">
              <div class="photo-col">
                <div class="photo-label">分类模型</div>
                <div v-if="editingSkid.lastPhoto">
                  <el-image
                    style="width: 120px; height: 120px"
                    :src="editingSkid.lastPhoto"
                    fit="cover"
                    preview-teleported
                    :preview-src-list="[editingSkid.lastPhoto]"
                  ></el-image>
                </div>
                <div v-else class="text-gray-400 photo-placeholder">
                  暂无照片
                </div>
              </div>

              <div class="photo-col">
                <div class="photo-label">分割模型</div>
                <div v-if="editingSkid.lastPhotoSeg">
                  <el-image
                    style="width: 120px; height: 120px"
                    :src="editingSkid.lastPhotoSeg"
                    fit="cover"
                    preview-teleported
                    :preview-src-list="[editingSkid.lastPhotoSeg]"
                  ></el-image>
                </div>
                <div v-else class="text-gray-400 photo-placeholder">
                  暂无分割照片
                </div>
              </div>
            </div>
          </el-form-item>
        </template>

        <!-- 检测照片（仅新增时显示） -->
        <el-form-item label="检测照片" v-if="isAddingSkid">
          <div class="text-gray-400">保存后将显示检测照片</div>
        </el-form-item>

        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="editingSkid.remarks"
            type="textarea"
            rows="3"
          ></el-input>
        </el-form-item>

        <el-form-item
          label="上下线状态"
          prop="onlineStatus"
          class="status-highlight"
        >
          <el-radio-group
            v-model="editingSkid.onlineStatus"
            class="online-status-radio"
          >
            <el-radio label="online" class="online-radio">
              <span class="status-text status-online">在线</span>
            </el-radio>
            <el-radio label="offline" class="offline-radio">
              <span class="status-text status-offline">离线</span>
            </el-radio>
            <el-radio label="cleaning" class="cleaning-radio">
              <span class="status-text status-cleaning">清洁中</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitSkidForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Picture, Plus, DataBoard } from '@element-plus/icons-vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { getSkidList, addSkid, updateSkid } from '@/api/skid_api'
import type {
  SkidInfo,
  AddSkidParams,
  UpdateSkidParams,
} from '@/api/skid_api/types'
import { useSkidFilterStore } from '@/store/modules/skidFilter'

// 定义雪橇数据类型接口
interface SkidRecord {
  skidId: string
  cleanStatus: 'C' | 'M' | 'S'
  inspectionTime: string
  onlineStatus: 'online' | 'offline' | 'cleaning'
  statusChangeTime: string
  remarks?: string
  lastPhoto?: string
  // v3.1 双模型优化新增字段
  pixelArea?: number // 像素面积（去重后）
  lastPhotoSeg?: string // 最新分割检测照片URL
  comprehensiveScore?: number // 综合评分
}

const router = useRouter()
const route = useRoute()
const filterStore = useSkidFilterStore()
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const showAddButton = ref(false) // 默认隐藏新增雪橇按钮

// 筛选条件
const filters = reactive({
  skidId: '',
  cleanStatus: '',
  onlineStatus: '',
  inspectionTimeRange: [],
  statusChangeTimeRange: [],
  // v3.1 双模型优化新增排序参数
  scoreOrder: 'desc', // 默认降序排序
})

// 雪橇列表数据
const skidList = ref<SkidRecord[]>([])

// 加载雪橇列表数据
const loadSkidList = async () => {
  loading.value = true

  try {
    const queryParams: any = {
      page: currentPage.value,
      size: pageSize.value,
      skidId: filters.skidId || undefined,
      cleanStatus: filters.cleanStatus as 'C' | 'M' | 'S' | undefined,
      onlineStatus: filters.onlineStatus as
        | 'online'
        | 'offline'
        | 'cleaning'
        | undefined,
      inspectionTimeStart:
        filters.inspectionTimeRange && filters.inspectionTimeRange[0]
          ? formatDate(filters.inspectionTimeRange[0])
          : undefined,
      inspectionTimeEnd:
        filters.inspectionTimeRange && filters.inspectionTimeRange[1]
          ? formatDate(filters.inspectionTimeRange[1])
          : undefined,
      statusChangeTimeStart:
        filters.statusChangeTimeRange && filters.statusChangeTimeRange[0]
          ? formatDate(filters.statusChangeTimeRange[0])
          : undefined,
      statusChangeTimeEnd:
        filters.statusChangeTimeRange && filters.statusChangeTimeRange[1]
          ? formatDate(filters.statusChangeTimeRange[1])
          : undefined,
      // v3.1 双模型优化新增排序参数
      scoreOrder: filters.scoreOrder || undefined,
    }

    const res = await getSkidList(queryParams)

    if (res.ok) {
      skidList.value = (res.data?.records as SkidRecord[]) || []
      total.value = res.data?.total || 0
    } else {
      ElMessage.error(res.message || '获取雪橇列表失败')
    }
  } catch (error) {
    console.error('加载雪橇列表出错:', error)
    ElMessage.error('获取雪橇列表时出现错误')

    total.value = skidList.value.length
  } finally {
    loading.value = false
  }
}

// 编辑相关
const editDialogVisible = ref(false)
const isAddingSkid = ref(false)
const editingSkid = ref<SkidRecord>({
  skidId: '',
  cleanStatus: 'C',
  inspectionTime: '',
  onlineStatus: 'online',
  statusChangeTime: '',
  remarks: '',
  // v3.1 双模型优化新增字段
  pixelArea: undefined,
  lastPhotoSeg: undefined,
  comprehensiveScore: undefined,
})
const photoFile = ref<File | null>(null)
const skidFormRef = ref<FormInstance>()

// 表单验证规则
const skidRules = {
  skidId: [
    { required: true, message: '请输入雪橇编号', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
  ],
  cleanStatus: [
    { required: true, message: '请选择清洁度状态', trigger: 'change' },
  ],
  onlineStatus: [
    { required: true, message: '请选择上下线状态', trigger: 'change' },
  ],
}

// 打开编辑对话框
const openEditSkidDialog = (row: SkidRecord) => {
  isAddingSkid.value = false
  editingSkid.value = { ...row }
  editDialogVisible.value = true
}

// 打开新增对话框
const openAddSkidDialog = () => {
  isAddingSkid.value = true
  editingSkid.value = {
    skidId: '',
    cleanStatus: 'C',
    inspectionTime: '',
    onlineStatus: 'online',
    statusChangeTime: '',
    remarks: '',
    // v3.1 双模型优化新增字段（新增时为空）
    pixelArea: undefined,
    lastPhotoSeg: undefined,
    comprehensiveScore: undefined,
  }
  editDialogVisible.value = true
}

// 提交表单
const submitSkidForm = async () => {
  if (!skidFormRef.value) return

  await skidFormRef.value.validate(async (valid) => {
    if (valid) {
      // 设置当前时间
      const now = formatDate(new Date())

      // if (editingSkid.value.cleanStatus !== (isAddingSkid.value ? 'C' : getOriginalSkid(editingSkid.value.skidId)?.cleanStatus)) {
      //   editingSkid.value.inspectionTime = now
      // }

      // if (editingSkid.value.onlineStatus !== (isAddingSkid.value ? 'online' : getOriginalSkid(editingSkid.value.skidId)?.onlineStatus)) {
      //   editingSkid.value.statusChangeTime = now
      // }

      // 处理照片（在实际应用中，这里会上传照片到服务器）
      if (photoFile.value) {
        // 模拟上传成功后的URL（实际中这里会用服务器返回的URL）
        const randomPhoto = [
          'https://img1.baidu.com/it/u=3571041241,4255270&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
          'https://img1.baidu.com/it/u=3746746777,868920430&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=333',
          'https://img0.baidu.com/it/u=3655449823,424301349&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=333',
        ]
        const randomIndex = Math.floor(Math.random() * randomPhoto.length)
        editingSkid.value.lastPhoto = randomPhoto[randomIndex]
      }

      if (isAddingSkid.value) {
        // 添加新雪橇
        const params: AddSkidParams = {
          skidId: editingSkid.value.skidId,
          cleanStatus: editingSkid.value.cleanStatus,
          onlineStatus: editingSkid.value.onlineStatus,
          remarks: editingSkid.value.remarks || '',
          inspectionTime: '',
          statusChangeTime: '',
          lastPhoto: '',
          createdAt: '',
          updatedAt: '',
          photo: photoFile.value || undefined,
        }

        try {
          loading.value = true
          const res = await addSkid(params)
          if (res.ok) {
            ElMessage.success('雪橇添加成功')
            editDialogVisible.value = false
            // 刷新数据列表
            loadSkidList()
          } else {
            ElMessage.error(res.message || '添加雪橇失败')
          }
        } catch (error) {
          console.error('添加雪橇出错:', error)
          ElMessage.error('添加雪橇时出现错误')
          editDialogVisible.value = false
        } finally {
          loading.value = false
        }
      } else {
        // 更新现有雪橇
        const params: UpdateSkidParams = {
          skidId: editingSkid.value.skidId,
          cleanStatus: editingSkid.value.cleanStatus,
          onlineStatus: editingSkid.value.onlineStatus,
          remarks: editingSkid.value.remarks,
          photo: photoFile.value || undefined,
        }

        // 只有当onlineStatus发生变化时，才传递statusChangeTime参数
        const originalSkid = getOriginalSkid(editingSkid.value.skidId)
        if (
          originalSkid &&
          editingSkid.value.onlineStatus !== originalSkid?.onlineStatus
        ) {
          params.statusChangeTime = now
        }

        try {
          loading.value = true
          const res = await updateSkid(params)
          if (res.ok) {
            ElMessage.success('雪橇信息更新成功')
            editDialogVisible.value = false
            // 刷新数据列表
            loadSkidList()
          } else {
            ElMessage.error(res.message || '更新雪橇信息失败')
          }
        } catch (error) {
          console.error('更新雪橇信息出错:', error)
          ElMessage.error('更新雪橇信息时出现错误')
          editDialogVisible.value = false
        } finally {
          loading.value = false
        }
      }
    } else {
      return false
    }
  })
}

// 获取原始雪橇数据
const getOriginalSkid = (skidId: string): SkidRecord | undefined => {
  return skidList.value.find((item) => item.skidId === skidId)
}

// 格式化日期
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}

// v3.1 双模型优化：格式化新字段显示
const formattedComprehensiveScore = computed(() => {
  if (
    editingSkid.value.comprehensiveScore !== undefined &&
    editingSkid.value.comprehensiveScore !== null
  ) {
    return editingSkid.value.comprehensiveScore.toFixed(3)
  }
  return ''
})

const formattedPixelArea = computed(() => {
  if (
    editingSkid.value.pixelArea !== undefined &&
    editingSkid.value.pixelArea !== null
  ) {
    return `${editingSkid.value.pixelArea} px²`
  }
  return ''
})

// 查询数据
const searchData = () => {
  currentPage.value = 1 // 重置为第一页
  loadSkidList()
}

// 重置筛选条件
const resetFilters = () => {
  filters.skidId = ''
  filters.cleanStatus = '' // 空字符串对应"全部"选项
  filters.onlineStatus = '' // 空字符串对应"全部"选项
  filters.inspectionTimeRange = []
  filters.statusChangeTimeRange = []
  filters.scoreOrder = 'desc' // 重置为默认降序

  // 重置后自动查询
  searchData()
}

// 保存当前筛选条件到store
const saveCurrentFilters = () => {
  const currentFilters = {
    skidId: filters.skidId,
    cleanStatus: filters.cleanStatus,
    onlineStatus: filters.onlineStatus,
    inspectionTimeRange: filters.inspectionTimeRange
      ? [...filters.inspectionTimeRange]
      : [],
    statusChangeTimeRange: filters.statusChangeTimeRange
      ? [...filters.statusChangeTimeRange]
      : [],
    scoreOrder: filters.scoreOrder,
    currentPage: currentPage.value,
    pageSize: pageSize.value,
  }
  filterStore.saveFilters(currentFilters)
}

// 查看清洁历史
const viewCleanHistory = (skidId: string) => {
  // 保存当前筛选条件
  saveCurrentFilters()

  router.push({
    path: '/skid/history-clean',
    query: { skidId },
  })
}

// 查看上下线历史
const viewStatusHistory = (skidId: string) => {
  // 保存当前筛选条件
  saveCurrentFilters()

  router.push({
    path: '/skid/history-status',
    query: { skidId },
  })
}

// 跳转到数据看板
const goToDashboard = () => {
  router.push('/skid/dashboard')
}

// 分页相关方法
const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadSkidList()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadSkidList()
}

// 键盘事件处理 - 切换新增雪橇按钮显示状态
const handleKeydown = (event: KeyboardEvent) => {
  // 检测Ctrl+N组合键 (78是N键的keyCode)
  if (event.ctrlKey && event.key === 'm') {
    // 阻止浏览器默认行为（如打开新窗口）
    event.preventDefault()
    // 切换按钮显示状态
    showAddButton.value = !showAddButton.value
  }
}

// 恢复保存的筛选条件
const restoreSavedFilters = () => {
  if (filterStore.hasSavedFilters) {
    const savedFilters = filterStore.restoreFilters()

    // 恢复筛选条件
    filters.skidId = savedFilters.skidId
    filters.cleanStatus = savedFilters.cleanStatus
    filters.onlineStatus = savedFilters.onlineStatus
    filters.inspectionTimeRange = savedFilters.inspectionTimeRange
    filters.statusChangeTimeRange = savedFilters.statusChangeTimeRange
    filters.scoreOrder = savedFilters.scoreOrder

    // 恢复分页信息
    currentPage.value = savedFilters.currentPage
    pageSize.value = savedFilters.pageSize

    // 清除保存的筛选条件，避免重复恢复
    filterStore.clearSavedFilters()

    return true
  }
  return false
}

// 在页面加载时获取数据并添加键盘事件监听
onMounted(() => {
  // 检查是否需要恢复筛选条件（从历史页面返回）
  const shouldRestore = route.query.restore === 'true'

  // 检查是否从Dashboard页面跳转过来，需要应用自动筛选
  const isAutoFilter = route.query.autoFilter === 'true'
  const urlOnlineStatus = route.query.onlineStatus as string
  const urlCleanStatus = route.query.cleanStatus as string

  if (shouldRestore) {
    // 从历史页面返回，尝试恢复保存的筛选条件
    const isRestored = restoreSavedFilters()
    if (isRestored) {
      ElMessage.success('已恢复之前的筛选条件')
    }

    // 清除URL中的restore参数，避免刷新时重复恢复
    router.replace({ path: '/skid/home' })
  } else if (
    isAutoFilter &&
    (urlOnlineStatus !== undefined || urlCleanStatus !== undefined)
  ) {
    // 从Dashboard跳转过来，应用自动筛选

    // 重置其他筛选条件，专注于单一筛选
    filters.skidId = ''
    filters.inspectionTimeRange = []
    filters.statusChangeTimeRange = []
    filters.scoreOrder = 'desc'
    currentPage.value = 1

    let filterMessage = '已自动筛选 '

    if (urlOnlineStatus !== undefined) {
      // 从KPI卡片跳转过来，应用上下线状态筛选
      filters.onlineStatus = urlOnlineStatus
      filters.cleanStatus = '' // 重置清洁度状态筛选

      const statusMap = {
        online: '在线',
        offline: '离线',
        cleaning: '清洁中',
        '': '全部',
      }
      const statusText =
        statusMap[urlOnlineStatus as keyof typeof statusMap] || '未知状态'
      filterMessage += `${statusText} 状态的雪橇`
    } else if (urlCleanStatus !== undefined) {
      // 从清洁度状态分布饼图跳转过来，应用清洁度状态筛选
      filters.cleanStatus = urlCleanStatus
      filters.onlineStatus = '' // 重置上下线状态筛选

      const cleanStatusMap = {
        C: '干净 (C)',
        M: '中度 (M)',
        S: '严重 (S)',
        '': '全部',
      }
      const statusText =
        cleanStatusMap[urlCleanStatus as keyof typeof cleanStatusMap] ||
        '未知状态'
      filterMessage += `${statusText} 清洁度的雪橇`
    }

    ElMessage.success(filterMessage)

    // 清除URL中的自动筛选参数，避免刷新时重复应用
    router.replace({ path: '/skid/home' })
  }

  // 加载数据（如果恢复了筛选条件，会使用恢复的条件加载）
  loadSkidList()

  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeydown)
})

// 组件卸载时移除事件监听
onUnmounted(() => {
  // 移除键盘事件监听
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.skid-container {
  padding: 0px;
}

/* 筛选器卡片样式 */
.filter-card :deep(.el-card__body) {
  padding: 8px;
}

/* 筛选器容器样式 */
.filter-container {
  width: 100%;
}

/* 筛选区域通用样式 */
.filter-section {
  padding: 8px 12px;
  margin-bottom: 8px;
  border-radius: 6px;
}

/* 基本筛选区域样式（雪橇编号、清洁度状态、上下线状态） */
.filter-basic {
  background-color: #f0f5ff; /* 淡蓝色背景 */
  border: 1px solid #e8f0fe;
}

/* 时间筛选区域样式 */
.filter-time {
  background-color: #f3f9f1; /* 淡绿色背景 */
  border: 1px solid #e8f5e6;
}

/* 主要筛选条件行 - 紧凑布局 */
.filter-main-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 6px;
  flex-wrap: nowrap;
}

/* 雪橇编号筛选器样式 */
.filter-skid {
  flex: 0 0 auto;
  width: 140px;
}

/* 清洁度状态筛选器样式 */
.filter-clean {
  flex: 0 0 auto;
  min-width: 280px;
}

/* 上下线状态筛选器样式 */
.filter-online {
  flex: 0 0 auto;
  min-width: 280px;
}

/* 排序方式筛选器样式 */
.filter-score {
  flex: 0 0 auto;
  min-width: 340px;
}

/* 时间筛选器行样式 */
.time-filters-row {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 6px;
}

/* 时间筛选器项样式 */
.time-filter-item {
  flex: 1;
  min-width: 300px;
  max-width: calc(50% - 10px);
  display: flex;
  flex-direction: row;
  align-items: center;
}

/* 筛选器网格布局 */
.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 8px;
  margin-bottom: 6px;
}

/* 筛选项样式 */
.filter-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 8px;
}

/* 标签样式 */
.filter-label {
  margin-bottom: 6px;
  font-weight: 600;
  color: #606266;
  font-size: 13px;
}

/* 时间筛选器标签靠右对齐 */
.time-filter-item .filter-label {
  text-align: right;
  padding-right: 10px;
  width: 120px;
  margin-bottom: 0;
}

/* 日期选择器容器 */
.time-filter-item .date-picker-wrapper {
  flex: 1;
}

/* 输入框样式 */
.filter-input {
  width: 100%;
}

/* 单选按钮组样式 */
.filter-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* 日期选择器样式 */
.filter-date-picker {
  width: 100%;
}

/* 确保日期选择器不会重叠 */
:deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
}

/* 日期范围选择器样式 */
:deep(.el-date-editor--datetimerange) {
  width: 100%;
}

/* 按钮组样式 */
.filter-buttons {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
  padding: 0 12px;
}

/* 响应式样式 */
@media screen and (max-width: 1200px) {
  .time-filters-row {
    flex-direction: column;
    gap: 12px;
  }

  .time-filter-item {
    max-width: 100%;
  }
}

@media screen and (max-width: 1024px) {
  .filter-main-row {
    flex-wrap: wrap;
    gap: 8px;
  }

  .filter-clean,
  .filter-online,
  .filter-score {
    min-width: 240px;
  }
}

@media screen and (max-width: 768px) {
  .filter-main-row {
    flex-direction: column;
    gap: 8px;
  }

  .filter-grid {
    grid-template-columns: 1fr;
  }

  .time-filter-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .time-filter-item .filter-label {
    width: 100%;
    text-align: left;
    padding-right: 0;
    margin-bottom: 6px;
  }

  .time-filter-item .date-picker-wrapper {
    width: 100%;
  }

  /* 移动端筛选器宽度调整 */
  .filter-skid {
    width: 100%;
  }

  .filter-clean,
  .filter-online,
  .filter-score {
    min-width: 100%;
  }

  /* 照片布局响应式 */
  .photo-row {
    flex-direction: column;
    gap: 15px;
  }

  .photo-col {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .photo-placeholder {
    margin: 0 auto;
  }
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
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

/* 综合评分显示样式 */
.score-value {
  font-weight: 600;
  color: #409eff;
  font-size: 12px;
}

/* 照片一行两列布局样式 */
.photo-row {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.photo-col {
  flex: 1;
  text-align: center;
}

.photo-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.photo-placeholder {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  font-size: 12px;
}

/* 操作按钮组样式 */
.button-group {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* 表格头部按钮组样式 - 与表格右侧精确对齐 */
.table-header-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  /* 使用相对定位微调，确保与表格完全对齐 */
  position: relative;
  right: 0;
}

/* 针对Element Plus卡片的内边距进行补偿 */
:deep(.el-card__body) .table-header-buttons {
  margin-right: calc(-1 * var(--el-card-padding, 20px));
  padding-right: var(--el-card-padding, 20px);
}

/* 上下线状态单选框样式 */
.status-highlight {
  margin-top: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  border: 2px solid #e9ecef;
}

.online-status-radio {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.status-text {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: bold;
  min-width: 60px;
  text-align: center;
  font-size: 12px;
}

/* 状态标签样式 */
.status-badge {
  padding: 2px 4px;
  border-radius: 4px;
  /* font-weight: bold; */
  display: inline-block;
  text-align: center;
  min-width: 40px;
  color: white;
  /* box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); */
  /* border: 1px solid transparent; */
  font-size: 10px;
}

/* 清洁度状态样式 */
.status-clean {
  background-color: #13ce66;
  border-color: #0ca757;
}

.status-medium {
  background-color: #ffba00;
  border-color: #e6a700;
}

.status-severe {
  background-color: #ff4949;
  border-color: #f03737;
}

/* 上下线状态样式 */
.status-online {
  background-color: #13ce66;
  border-color: #0ca757;
}

.status-offline {
  background-color: #8492a6;
  border-color: #758195;
}

.status-cleaning {
  background-color: #ffba00;
  border-color: #e6a700;
}

.status-online {
  color: white;
  background-color: #67c23a;
}

.status-offline {
  color: white;
  background-color: #909399;
}

.status-cleaning {
  color: white;
  background-color: #e6a23c;
}
</style>
