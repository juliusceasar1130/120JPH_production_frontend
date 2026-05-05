<!--
创建者/修改者: chenliang；修改时间：2025年8月19日；主要修改内容：更新排序功能说明，支持按检测时间降序排序
创建者/修改者: chenliang；修改时间：2025年8月18日；主要修改内容：创建skid_api目录说明文档，规范API接口管理
-->

# Skid API 目录说明

## 目录结构

```
skid_api/
├── index.ts          # API接口定义
├── types.ts          # TypeScript类型定义
└── README.md         # 说明文档
```

## 功能概述

这个目录包含了雪橇管理系统的所有API接口定义和类型声明，支持双模型检测功能。

### 主要功能模块

1. **雪橇基础管理**
   - 获取雪橇列表（支持多种排序方式：综合评分升序/降序、按检测时间降序）
   - 新增雪橇
   - 更新雪橇信息
   - 获取雪橇详情

2. **历史记录管理**
   - 获取清洁度检测历史
   - 获取上下线状态历史
   - 支持分页和时间筛选

3. **趋势数据分析**
   - 清洁度变化趋势
   - 双Y轴趋势图（清洁度+像素面积）
   - 上下线状态趋势
   - 状态统计数据

### 双模型检测支持

- **分类检测**：传统的清洁度分类（C/M/S）
- **分割检测**：像素面积计算
- **综合评分**：分类得分 + 像素面积 * 权重系数

### 新增字段

- `pixelArea`: 像素面积（去重后）
- `lastPhotoSeg`: 最新分割检测照片URL
- `comprehensiveScore`: 综合评分

## 使用方法

```typescript
import { 
  getSkidList, 
  getSkidCleanTrendWithPixelArea,
  getSkidCleanHistory 
} from '@/api/skid_api'

// 获取雪橇列表（按综合评分降序）
const skidList = await getSkidList({
  page: 1,
  size: 10,
  scoreOrder: 'desc'
})

// 获取雪橇列表（按检测时间降序）
const skidListByTime = await getSkidList({
  page: 1,
  size: 10,
  scoreOrder: 'time_desc'
})

// 获取双Y轴趋势数据
const trendData = await getSkidCleanTrendWithPixelArea('SK001', 'month')

// 获取清洁度历史（包含像素面积）
const historyData = await getSkidCleanHistory({
  skidId: 'SK001',
  page: 1,
  size: 10
})
```

## API接口列表

| 接口名称 | 方法 | 路径 | 说明 |
|---------|------|------|------|
| getSkidList | POST | /api/skid/list | 获取雪橇列表 |
| addSkid | POST | /api/skid/add | 新增雪橇 |
| updateSkid | POST | /api/skid/update | 更新雪橇信息 |
| getSkidDetail | GET | /api/skid/detail | 获取雪橇详情 |
| getSkidCleanHistory | POST | /api/skid/clean-history | 获取清洁度历史 |
| getSkidCleanTrend | GET | /api/skid/clean-trend | 获取清洁度趋势 |
| getSkidCleanTrendWithPixelArea | GET | /api/skid/clean-trend-with-pixel-area | 获取双Y轴趋势 |
| getSkidStatusTrend | GET | /api/skid/status-trend | 获取状态趋势 |
| getSkidStatusStats | GET | /api/skid/status-stats | 获取状态统计 |

## 版本历史

- **v3.1** (2025-08-18): 添加双模型检测支持，新增综合评分功能
- **v3.0** (2025-08-15): 基础功能实现

## 注意事项

1. 所有文件上传接口使用FormData格式
2. 时间格式统一使用 'YYYY-MM-DD HH:mm:ss'
3. 分页参数从1开始计数
4. 综合评分支持升序(asc)和降序(desc)排序
