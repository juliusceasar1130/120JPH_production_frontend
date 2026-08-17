/**
 * 创建者/修改者: chenliang；修改时间：2025年8月19日 20:19；主要修改内容：扩展排序功能，支持按检测时间升序和降序排序；更新批量获取看板数据接口支持方法2重复参数名格式
 * @Author: chenliang
 * 修改时间：2025年8月18日
 * 主要内容：创建新的skid_api目录，重新组织API接口，支持双模型检测功能
 */

import request from '@/utils/request'
import type {
  ResponseData,
  SkidQueryParams,
  SkidListResponse,
  AddSkidParams,
  UpdateSkidParams,
  InspectionHistoryQueryParams,
  InspectionHistoryResponse,
  StatusHistoryQueryParams,
  StatusHistoryResponse,
  CleanHistoryQueryParams,
  CleanHistoryResponse,
  CleanTrendResponse,
  CleanTrendWithPixelAreaResponse,
  StatusTrendResponse,
  SkidStatusStatsResponse,
  // Dashboard API类型
  DashboardKpiStats,
  DashboardCleanStatusDistribution,
  DashboardTopContaminated,
  DashboardSevereContaminated,
  DashboardStatusTrend,
  DashboardRecentInspections,
  DashboardAllData,
  DashboardKpiQueryParams,
  DashboardTopContaminatedQueryParams,
  DashboardSevereContaminatedQueryParams,
  DashboardStatusTrendQueryParams,
  DashboardRecentInspectionsQueryParams,
  DashboardAllDataQueryParams,
} from './types'

/**
 * 获取雪橇列表
 * 功能描述：根据查询条件获取雪橇列表数据，支持分页、筛选和多种排序方式
 * 入参：{ page: 当前页码, size: 每页数量, skidId?: 雪橇编号, cleanStatus?: 清洁状态, onlineStatus?: 上下线状态, inspectionTimeStart?: 检测开始时间, inspectionTimeEnd?: 检测结束时间, statusChangeTimeStart?: 状态变更开始时间, statusChangeTimeEnd?: 状态变更结束时间, scoreOrder?: 排序方式(asc/desc/time_desc/time_asc) }
 * 排序说明：scoreOrder参数支持四种排序方式：asc-综合评分升序，desc-综合评分降序，time_desc-按检测时间降序，time_asc-按检测时间升序（时间排序覆盖综合评分排序）
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { records: 雪橇列表(含comprehensive_score、last_photo_seg、pixel_area), total: 总数量, size: 每页数量, current: 当前页码 } }
 * url地址：/api/skid/list
 * 请求方式：POST
 */
export function getSkidList(
  params: SkidQueryParams & { page: number; size: number },
) {
  return request.post<any, ResponseData<SkidListResponse>>(
    '/api/skid/list',
    params,
  )
}

/**
 * 新增雪橇
 * 功能描述：新增一个雪橇记录
 * 入参：{ skidId: 雪橇编号, cleanStatus: 清洁状态, onlineStatus: 上下线状态, remarks?: 备注, photo?: 照片文件, pixelArea?: 像素面积, lastPhotoSeg?: 分割照片, comprehensiveScore?: 综合评分 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功 }
 * url地址：/api/skid/add
 * 请求方式：POST
 */
export function addSkid(params: AddSkidParams) {
  // 使用FormData处理文件上传
  const formData = new FormData()
  Object.keys(params).forEach((key) => {
    if (key === 'photo' && params.photo) {
      formData.append('photo', params.photo)
    } else {
      formData.append(key, params[key as keyof AddSkidParams] as string)
    }
  })

  return request.post<any, ResponseData<null>>('/api/skid/add', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 更新雪橇信息
 * 功能描述：更新已有雪橇的信息
 * 入参：{ skidId: 雪橇编号, cleanStatus?: 清洁状态, onlineStatus?: 上下线状态, statusChangeTime?: 状态变更时间, remarks?: 备注, photo?: 照片文件, pixelArea?: 像素面积, lastPhotoSeg?: 分割照片, comprehensiveScore?: 综合评分 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功 }
 * url地址：/api/skid/update
 * 请求方式：POST
 */
export function updateSkid(params: UpdateSkidParams) {
  // 使用FormData处理文件上传
  const formData = new FormData()
  Object.keys(params).forEach((key) => {
    if (key === 'photo' && params.photo) {
      formData.append('photo', params.photo)
    } else if (params[key as keyof UpdateSkidParams] !== undefined) {
      formData.append(key, params[key as keyof UpdateSkidParams] as string)
    }
  })

  return request.post<any, ResponseData<null>>('/api/skid/update', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 获取雪橇清洁度历史记录
 * 功能描述：获取特定雪橇的清洁度检测历史记录，支持分页和时间筛选
 * 入参：{ skidId: 雪橇编号, page: 当前页码, size: 每页数量, startTime?: 开始时间, endTime?: 结束时间 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { records: 历史记录列表, total: 总数量, size: 每页数量, current: 当前页码 } }
 * url地址：/api/skid/inspection-history
 * 请求方式：POST
 */
export function getSkidInspectionHistory(params: InspectionHistoryQueryParams) {
  return request.post<any, ResponseData<InspectionHistoryResponse>>(
    '/api/skid/inspection-history',
    params,
  )
}

/**
 * 获取雪橇上下线历史记录
 * 功能描述：获取特定雪橇的上下线历史记录，支持分页和时间筛选
 * 入参：{ skidId: 雪橇编号, page: 当前页码, size: 每页数量, startTime?: 开始时间, endTime?: 结束时间 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { records: 历史记录列表, total: 总数量, size: 每页数量, current: 当前页码 } }
 * url地址：/api/skid/status-history
 * 请求方式：POST
 */
export function getSkidStatusHistory(params: StatusHistoryQueryParams) {
  return request.post<any, ResponseData<StatusHistoryResponse>>(
    '/api/skid/status-history',
    params,
  )
}

/**
 * 获取雪橇详情
 * 功能描述：根据雪橇编号获取雪橇详细信息
 * 入参：{ skidId: 雪橇编号 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: 雪橇信息 }
 * url地址：/api/skid/detail
 * 请求方式：GET
 */
export function getSkidDetail(skidId: string) {
  return request.get<any, ResponseData<any>>(
    `/api/skid/detail?skidId=${skidId}`,
  )
}

/**
 * 获取雪橇清洁度历史记录（带状态筛选）
 * 功能描述：根据雪橇编号获取清洁度历史记录，支持按清洁度状态和时间范围进行筛选
 * 入参：{ skidId: 雪橇编号, cleanStatus?: 清洁度状态, timeRange?: [开始时间, 结束时间], page: 页码, size: 每页数量 }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { records: 历史记录列表, total: 总记录数, size: 每页数量, current: 当前页码 } }
 * url地址：/api/skid/clean-history
 * 请求方式：POST
 */
export function getSkidCleanHistory(params: CleanHistoryQueryParams) {
  return request.post<any, ResponseData<CleanHistoryResponse>>(
    '/api/skid/clean-history',
    params,
  )
}

/**
 * 获取雪橇清洁度变化趋势数据
 * 功能描述：获取特定雪橇在指定时间范围内的清洁度变化趋势数据
 * 入参：{ skidId: 雪橇编号, timeRange: 时间范围(week/month/year) }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { dates: 日期列表, statusValues: 状态值列表, statusMap: 状态值映射 } }
 * url地址：/api/skid/clean-trend
 * 请求方式：GET
 */
export function getSkidCleanTrend(
  skidId: string,
  timeRange: 'week' | 'month' | 'year',
) {
  return request.get<any, ResponseData<CleanTrendResponse>>(
    `/api/skid/clean-trend?skidId=${skidId}&timeRange=${timeRange}`,
  )
}

/**
 * 获取雪橇清洁度和像素面积双Y轴趋势数据
 * 功能描述：获取特定雪橇在指定时间范围内的清洁度变化趋势和像素面积变化趋势，支持双Y轴图表显示
 * 入参：{ skidId: 雪橇编号, timeRange: 时间范围(week/month/year) }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { dates: 日期列表, statusValues: 清洁度状态值列表, pixelAreaValues: 像素面积值列表, statusMap: 状态值映射 } }
 * url地址：/api/skid/clean-trend-with-pixel-area
 * 请求方式：GET
 */
export function getSkidCleanTrendWithPixelArea(
  skidId: string,
  timeRange: 'week' | 'month' | 'year',
) {
  return request.get<any, ResponseData<CleanTrendWithPixelAreaResponse>>(
    `/api/skid/clean-trend-with-pixel-area?skidId=${skidId}&timeRange=${timeRange}`,
  )
}

/**
 * 获取雪橇上下线状态趋势数据
 * 功能描述：获取特定雪橇在指定时间范围内的上下线状态变化趋势数据
 * 入参：{ skidId: 雪橇编号, timeRange: 时间范围(week/month/year) }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { dates: 日期列表, statusValues: 状态值列表, statusMap: 状态值映射 } }
 * url地址：/api/skid/status-trend
 * 请求方式：GET
 */
export function getSkidStatusTrend(
  skidId: string,
  timeRange: 'week' | 'month' | 'year',
) {
  return request.get<any, ResponseData<StatusTrendResponse>>(
    `/api/skid/status-trend?skidId=${skidId}&timeRange=${timeRange}`,
  )
}

/**
 * 获取雪橇状态统计数据
 * 功能描述：获取特定雪橇在指定时间范围内的状态统计数据，包括上线时长、上线率和平均连续运行时间
 * 入参：{ skidId: 雪橇编号, timeRange: 时间范围(week/month/year) }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { onlineHours: 上线时长, onlineRate: 上线率, avgRunningTime: 平均连续运行时间 } }
 * url地址：/api/skid/status-stats
 * 请求方式：GET
 */
export function getSkidStatusStats(
  skidId: string,
  timeRange: 'week' | 'month' | 'year',
) {
  return request.get<any, ResponseData<SkidStatusStatsResponse>>(
    `/api/skid/status-stats?skidId=${skidId}&timeRange=${timeRange}`,
  )
}

// ==================== Dashboard API 接口定义 ====================

/**
 * 获取雪橇KPI统计数据
 * 功能描述：获取雪橇设备的关键性能指标统计数据，包括总数量、在线数量、清洁中数量、离线数量
 * 入参：{ refresh?: boolean }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { totalSkids: 总雪橇数, onlineSkids: 在线雪橇数, cleaningSkids: 清洁中雪橇数, offlineSkids: 离线雪橇数, timestamp: 数据时间戳 } }
 * url地址：/api/skid/dashboard/kpi-stats
 * 请求方式：GET
 */
export function getDashboardKpiStats(params?: DashboardKpiQueryParams) {
  return request.get<any, ResponseData<DashboardKpiStats>>(
    '/api/skid/dashboard/kpi-stats',
    { params },
  )
}

/**
 * 获取清洁度状态分布数据
 * 功能描述：获取雪橇设备按清洁度状态分类的统计数据，用于饼图展示
 * 入参：无
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { distribution: 分布数据数组, total: 总数量, updateTime: 更新时间 } }
 * url地址：/api/skid/dashboard/clean-status-distribution
 * 请求方式：GET
 */
export function getDashboardCleanStatusDistribution() {
  return request.get<any, ResponseData<DashboardCleanStatusDistribution>>(
    '/api/skid/dashboard/clean-status-distribution',
  )
}

/**
 * 获取TOP污染雪橇数据
 * 功能描述：获取污染程度最严重的前N台雪橇设备数据，用于柱状图展示
 * 入参：{ limit?: number }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { topContaminated: TOP污染雪橇列表, updateTime: 更新时间 } }
 * url地址：/api/skid/dashboard/top-contaminated
 * 请求方式：GET
 */
export function getDashboardTopContaminated(
  params?: DashboardTopContaminatedQueryParams,
) {
  return request.get<any, ResponseData<DashboardTopContaminated>>(
    '/api/skid/dashboard/top-contaminated',
    { params },
  )
}

/**
 * 获取严重污染雪橇列表
 * 功能描述：获取清洁状态为严重(S)的雪橇设备列表，用于表格展示
 * 入参：{ limit?: number }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { severeList: 严重污染雪橇列表, total: 总数量, updateTime: 更新时间 } }
 * url地址：/api/skid/dashboard/severe-contaminated
 * 请求方式：GET
 */
export function getDashboardSevereContaminated(
  params?: DashboardSevereContaminatedQueryParams,
) {
  return request.get<any, ResponseData<DashboardSevereContaminated>>(
    '/api/skid/dashboard/severe-contaminated',
    { params },
  )
}

/**
 * 获取状态数量检测趋势数据
 * 功能描述：获取指定时间范围内雪橇状态数量的变化趋势，用于趋势图展示
 * 入参：{ timeRange?: '7d' | '30d', granularity?: 'hour' | 'day' }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { trendData: 趋势数据, timeRange: 时间范围, updateTime: 更新时间 } }
 * url地址：/api/skid/dashboard/status-trend
 * 请求方式：GET
 */
export function getDashboardStatusTrend(
  params?: DashboardStatusTrendQueryParams,
) {
  return request.get<any, ResponseData<DashboardStatusTrend>>(
    '/api/skid/dashboard/status-trend',
    { params },
  )
}

/**
 * 获取最近检测记录
 * 功能描述：获取最近的雪橇检测记录，用于记录表格展示
 * 入参：{ limit?: number }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: { recentInspections: 最近检测记录列表, total: 总记录数, updateTime: 更新时间 } }
 * url地址：/api/skid/dashboard/recent-inspections
 * 请求方式：GET
 */
export function getDashboardRecentInspections(
  params?: DashboardRecentInspectionsQueryParams,
) {
  return request.get<any, ResponseData<DashboardRecentInspections>>(
    '/api/skid/dashboard/recent-inspections',
    { params },
  )
}

/**
 * 批量获取看板数据
 * 功能描述：一次性获取看板所需的所有数据，提高加载效率
 * 入参：{ modules?: Array<string>, trendTimeRange?: '7d' | '30d' }
 * 返回参数：{ code: 状态码, message: 响应信息, ok: 是否成功, data: 包含所有模块数据的对象 }
 * url地址：/api/skid/dashboard/all-data
 * 请求方式：GET
 * 支持方法2：重复参数名格式(?modules=kpi&modules=distribution&modules=topContaminated&modules=severeList&modules=trend&modules=recentInspections&trendTimeRange=30d)
 */
export function getDashboardAllData(params?: DashboardAllDataQueryParams) {
  // 处理重复参数名格式（方法2）
  if (params?.modules && Array.isArray(params.modules)) {
    const queryParams = new URLSearchParams()

    // 添加每个module作为重复参数名
    params.modules.forEach((module) => {
      queryParams.append('modules', module)
    })

    // 添加其他参数
    if (params.trendTimeRange) {
      queryParams.set('trendTimeRange', params.trendTimeRange)
    }

    return request.get<any, ResponseData<DashboardAllData>>(
      `/api/skid/dashboard/all-data?${queryParams.toString()}`,
    )
  }

  // 兼容原有格式
  return request.get<any, ResponseData<DashboardAllData>>(
    '/api/skid/dashboard/all-data',
    { params },
  )
}
