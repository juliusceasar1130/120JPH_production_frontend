/*
 * 修改时间：2025年8月19日 20:19
 * 主要内容：创建雪橇筛选条件状态管理store，支持筛选条件的保存和恢复功能
 */
import { defineStore } from 'pinia'

// 定义筛选条件的数据结构
export interface SkidFilterState {
  skidId: string
  cleanStatus: string // 'C' | 'M' | 'S' | ''
  onlineStatus: string // 'online' | 'offline' | 'cleaning' | ''
  inspectionTimeRange: Date[]
  statusChangeTimeRange: Date[]
  scoreOrder: string // 'desc' | 'asc' | 'time_desc' | 'time_asc'
  // 分页信息
  currentPage: number
  pageSize: number
}

// 默认筛选条件
const defaultFilters: SkidFilterState = {
  skidId: '',
  cleanStatus: '',
  onlineStatus: '',
  inspectionTimeRange: [],
  statusChangeTimeRange: [],
  scoreOrder: 'desc',
  currentPage: 1,
  pageSize: 10,
}

// 创建雪橇筛选条件store
export const useSkidFilterStore = defineStore('SkidFilter', {
  state: (): {
    savedFilters: SkidFilterState | null
    isRestoring: boolean
  } => {
    return {
      // 保存的筛选条件
      savedFilters: null,
      // 是否正在恢复状态
      isRestoring: false,
    }
  },

  getters: {
    // 获取保存的筛选条件
    getSavedFilters: (state) => state.savedFilters,

    // 检查是否有保存的筛选条件
    hasSavedFilters: (state) => state.savedFilters !== null,

    // 获取恢复状态
    getRestoreStatus: (state) => state.isRestoring,
  },

  actions: {
    /**
     * 保存筛选条件
     * @param filters 要保存的筛选条件
     */
    saveFilters(filters: SkidFilterState) {
      this.savedFilters = JSON.parse(JSON.stringify(filters))

      // 可选：持久化到sessionStorage，防止页面刷新丢失
      try {
        sessionStorage.setItem('skid_filter_state', JSON.stringify(filters))
      } catch (error) {
        console.warn('保存筛选条件到sessionStorage失败:', error)
      }
    },

    /**
     * 恢复筛选条件
     * @returns 保存的筛选条件或默认筛选条件
     */
    restoreFilters(): SkidFilterState {
      if (this.savedFilters) {
        this.isRestoring = true
        const filters = JSON.parse(JSON.stringify(this.savedFilters))

        // 转换日期字符串为Date对象
        if (
          filters.inspectionTimeRange &&
          Array.isArray(filters.inspectionTimeRange)
        ) {
          filters.inspectionTimeRange = filters.inspectionTimeRange
            .map((date: any) => (date ? new Date(date) : null))
            .filter(Boolean)
        }

        if (
          filters.statusChangeTimeRange &&
          Array.isArray(filters.statusChangeTimeRange)
        ) {
          filters.statusChangeTimeRange = filters.statusChangeTimeRange
            .map((date: any) => (date ? new Date(date) : null))
            .filter(Boolean)
        }

        return filters
      }

      // 尝试从sessionStorage恢复
      try {
        const saved = sessionStorage.getItem('skid_filter_state')
        if (saved) {
          const filters = JSON.parse(saved)

          // 转换日期字符串为Date对象
          if (
            filters.inspectionTimeRange &&
            Array.isArray(filters.inspectionTimeRange)
          ) {
            filters.inspectionTimeRange = filters.inspectionTimeRange
              .map((date: any) => (date ? new Date(date) : null))
              .filter(Boolean)
          }

          if (
            filters.statusChangeTimeRange &&
            Array.isArray(filters.statusChangeTimeRange)
          ) {
            filters.statusChangeTimeRange = filters.statusChangeTimeRange
              .map((date: any) => (date ? new Date(date) : null))
              .filter(Boolean)
          }

          this.savedFilters = filters
          this.isRestoring = true
          return filters
        }
      } catch (error) {
        console.warn('从sessionStorage恢复筛选条件失败:', error)
      }

      return { ...defaultFilters }
    },

    /**
     * 清除保存的筛选条件
     */
    clearSavedFilters() {
      this.savedFilters = null
      this.isRestoring = false

      // 清除sessionStorage中的数据
      try {
        sessionStorage.removeItem('skid_filter_state')
      } catch (error) {
        console.warn('清除sessionStorage中的筛选条件失败:', error)
      }
    },

    /**
     * 设置恢复状态
     * @param isRestoring 是否正在恢复
     */
    setRestoreStatus(isRestoring: boolean) {
      this.isRestoring = isRestoring
    },

    /**
     * 获取默认筛选条件
     * @returns 默认筛选条件
     */
    getDefaultFilters(): SkidFilterState {
      return { ...defaultFilters }
    },
  },
})
