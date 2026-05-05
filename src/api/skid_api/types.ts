/**
 * 创建者/修改者: chenliang；修改时间：2025年8月19日 20:19；主要修改内容：为StatusHistoryQueryParams添加onlineStatus筛选参数，统一API接口
 * 创建者/修改者: chenliang；修改时间：2025年8月19日 20:19；主要修改内容：扩展scoreOrder类型，支持按检测时间升序和降序排序
 * 创建者/修改者: chenliang；修改时间：2025年8月18日；主要修改内容：重新组织skid API类型定义，支持双模型检测功能
 * @Author: chenliang
 * 修改时间：2025年8月19日 20:19
 * 主要内容：统一API接口，完善类型定义，支持双模型优化和综合评分功能
 */

// 通用响应类型
export interface ResponseData<T = any> {
  code: number;
  message: string;
  ok: boolean;
  data?: T;
}

// 雪橇基本信息类型
export interface SkidInfo {
  skidId: string;
  cleanStatus: 'C' | 'M' | 'S';
  inspectionTime: string;
  onlineStatus: 'online' | 'offline' | 'cleaning';
  statusChangeTime: string;
  remarks?: string;
  lastPhoto?: string;
  // v3.1 双模型优化新增字段
  pixelArea?: number;              // 像素面积（去重后）
  lastPhotoSeg?: string;           // 最新分割检测照片URL
  comprehensiveScore?: number;     // 综合评分：分类得分+像素面积*权重系数
}

// 分页请求参数
export interface PaginationParams {
  page: number;
  size: number;
}

// 雪橇筛选条件类型
export interface SkidQueryParams {
  skidId?: string;
  cleanStatus?: 'C' | 'M' | 'S';
  onlineStatus?: 'online' | 'offline' | 'cleaning';
  inspectionTimeStart?: string;
  inspectionTimeEnd?: string;
  statusChangeTimeStart?: string;
  statusChangeTimeEnd?: string;
  // v3.1 双模型优化新增排序参数
  scoreOrder?: 'asc' | 'desc' | 'time_desc' | 'time_asc';    // 排序方式：asc-综合评分升序，desc-综合评分降序，time_desc-按检测时间降序，time_asc-按检测时间升序
}

// 雪橇列表响应数据类型
export interface SkidListResponse {
  records: SkidInfo[];
  total: number;
  size: number;
  current: number;
}

// 雪橇清洁度检测历史记录类型
export interface SkidInspectionHistory {
  id: number;
  skidId: string;
  inspectionTime: string;
  cleanStatus: 'C' | 'M' | 'S';
  inspector: string;
  inspectionMethod: string;
  photoUrl?: string;
  remarks?: string;
}

// 雪橇清洁度检测历史查询参数
export interface InspectionHistoryQueryParams extends PaginationParams {
  skidId: string;
  startTime?: string;
  endTime?: string;
}

// 雪橇清洁度检测历史响应数据类型
export interface InspectionHistoryResponse {
  records: SkidInspectionHistory[];
  total: number;
  size: number;
  current: number;
}

// 雪橇上下线历史记录类型
export interface SkidStatusHistory {
  id: number;
  skidId: string;
  statusChangeTime: string;
  onlineStatus: 'online' | 'offline' | 'cleaning';
  operator: string;
  duration?: string;
  reason?: string;
}

// 雪橇上下线历史查询参数
export interface StatusHistoryQueryParams extends PaginationParams {
  skidId: string;
  startTime?: string;
  endTime?: string;
  onlineStatus?: 'online' | 'offline' | 'cleaning';
}

// 雪橇上下线历史响应数据类型
export interface StatusHistoryResponse {
  records: SkidStatusHistory[];
  total: number;
  size: number;
  current: number;
}

// 新增雪橇参数类型
export interface AddSkidParams {
  skidId: string;
  cleanStatus: 'C' | 'M' | 'S';
  onlineStatus: 'online' | 'offline' | 'cleaning';
  inspectionTime?: string;
  statusChangeTime?: string;
  remarks?: string;
  lastPhoto?: string;
  createdAt?: string;
  updatedAt?: string;
  photo?: File;
  // v3.1 双模型优化新增字段
  pixelArea?: number;              // 像素面积
  lastPhotoSeg?: string;           // 最新分割检测照片URL
  comprehensiveScore?: number;     // 综合评分
}

// 编辑雪橇参数类型
export interface UpdateSkidParams {
  skidId: string;
  cleanStatus?: 'C' | 'M' | 'S';
  onlineStatus?: 'online' | 'offline' | 'cleaning';
  remarks?: string;
  statusChangeTime?: string;
  photo?: File;
  // v3.1 双模型优化新增字段
  pixelArea?: number;              // 像素面积
  lastPhotoSeg?: string;           // 最新分割检测照片URL
  comprehensiveScore?: number;     // 综合评分
} 

// 雪橇清洁度历史记录（带状态筛选）查询参数
export interface CleanHistoryQueryParams extends PaginationParams {
  skidId: string;
  cleanStatus?: 'C' | 'M' | 'S';
  timeRange?: [string, string];
}

// 雪橇清洁度历史记录（带状态筛选）响应数据类型
export interface CleanHistoryResponse {
  records: {
    id: number;
    skidId: string;
    inspectionTime: string;
    cleanStatus: 'C' | 'M' | 'S';
    inspector: string;
    inspectionMethod: string;
    remarks?: string;
    photos?: string[];
    pixelArea?: number; // 像素面积（来自分割检测）
    segPhotoUrl?: string; // 分割检测照片URL
  }[];
  total: number;
  size: number;
  current: number;
}

// 雪橇清洁度趋势数据响应类型
export interface CleanTrendResponse {
  dates: string[];
  statusValues: number[];
  statusMap: {
    [key: string]: string;
  };
} 

// 雪橇清洁度和像素面积双Y轴趋势数据响应类型
export interface CleanTrendWithPixelAreaResponse {
  dates: string[];
  statusValues: number[]; // 清洁度状态值（左Y轴）
  pixelAreaValues: number[]; // 像素面积值（右Y轴）
  statusMap: {
    [key: string]: string;
  };
}

// 雪橇上下线状态趋势数据响应类型
export interface StatusTrendResponse {
  dates: string[];
  statusValues: number[];
  statusMap: {
    [key: string]: string;
  };
}

// 雪橇状态统计数据响应类型
export interface SkidStatusStatsResponse {
  onlineHours: number;
  onlineRate: string;
  avgRunningTime: number;
}

// ==================== Dashboard API 类型定义 ====================

// KPI统计数据类型
export interface DashboardKpiStats {
  totalSkids: {
    value: number;
  };
  onlineSkids: {
    value: number;
  };
  cleaningSkids: {
    value: number;
  };
  offlineSkids: {
    value: number;
  };
  timestamp: string;
}

// 清洁度状态分布数据类型
export interface CleanStatusDistribution {
  status: 'C' | 'M' | 'S';
  statusName: string;
  count: number;
  percentage: number;
}

export interface DashboardCleanStatusDistribution {
  distribution: CleanStatusDistribution[];
  total: number;
  updateTime: string;
}

// TOP污染雪橇数据类型
export interface TopContaminatedSkid {
  skidId: string;
  contaminationScore: number;
  cleanStatus: 'C' | 'M' | 'S';
  lastInspectionTime: string;
}

export interface DashboardTopContaminated {
  topContaminated: TopContaminatedSkid[];
  updateTime: string;
}

// 严重污染雪橇列表数据类型
export interface SevereContaminatedSkid {
  skidId: string;
  contaminationScore: number;
  cleanStatus: 'S';
  inspectionTime: string;
}

export interface DashboardSevereContaminated {
  severeList: SevereContaminatedSkid[];
  total: number;
  updateTime: string;
}

// 状态趋势数据类型
export interface DashboardStatusTrend {
  trendData: {
    dates: string[];
    cleanData: number[];
    mediumData: number[];
    severeData: number[];
  };
  timeRange: string;
  updateTime: string;
}

// 最近检测记录数据类型
export interface RecentInspectionRecord {
  skidId: string;
  contaminationScore: number;
  cleanStatus: 'C' | 'M' | 'S';
  inspectionTime: string;
}

export interface DashboardRecentInspections {
  recentInspections: RecentInspectionRecord[];
  total: number;
  updateTime: string;
}

// 批量获取看板数据类型
export interface DashboardAllData {
  kpi?: DashboardKpiStats;
  distribution?: DashboardCleanStatusDistribution;
  topContaminated?: DashboardTopContaminated;
  severeList?: DashboardSevereContaminated;
  trend?: DashboardStatusTrend;
  recentInspections?: DashboardRecentInspections;
  updateTime: string;
}

// Dashboard API请求参数类型
export interface DashboardKpiQueryParams {
  refresh?: boolean;
}

export interface DashboardTopContaminatedQueryParams {
  limit?: number;
}

export interface DashboardSevereContaminatedQueryParams {
  limit?: number;
}

export interface DashboardStatusTrendQueryParams {
  timeRange?: '7d' | '30d';
  granularity?: 'hour' | 'day';
}

export interface DashboardRecentInspectionsQueryParams {
  limit?: number;
}

export interface DashboardAllDataQueryParams {
  modules?: Array<'kpi' | 'distribution' | 'topContaminated' | 'severeList' | 'trend' | 'recentInspections'>;
  trendTimeRange?: '7d' | '30d';
}
