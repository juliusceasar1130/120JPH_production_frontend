<!--
* 修改时间：2025年8月22日 10:29
* 主要内容：添加目录清单，优化文档结构和导航功能，包含API接口列表、附加说明和快速导航表格；更新第7号接口支持方法2重复参数名格式，添加详细使用示例和兼容性说明
-->

# 雪橇智能监控看板 API 接口文档

## 概述

本文档描述雪橇智能监控看板(`/skid/dashboard`)页面所需的后端API接口规范。该看板提供雪橇设备的实时监控、数据可视化和趋势分析功能。

### 响应格式说明

本文档遵循雪橇管理系统统一的API响应格式规范：

```json
{
  "code": 200,        // HTTP状态码
  "message": "成功",   // 响应消息
  "ok": true,         // 是否成功
  "data": {           // 响应数据
    // 具体业务数据
  }
}
```

## 📋 目录

### API接口列表
- [1. 获取KPI统计数据](#1-获取kpi统计数据) - `/api/skid/dashboard/kpi-stats`
- [2. 获取清洁度状态分布数据](#2-获取清洁度状态分布数据) - `/api/skid/dashboard/clean-status-distribution`
- [3. 获取TOP污染雪橇数据](#3-获取top污染雪橇数据) - `/api/skid/dashboard/top-contaminated`
- [4. 获取严重污染雪橇列表](#4-获取严重污染雪橇列表) - `/api/skid/dashboard/severe-contaminated`
- [5. 获取状态趋势数据](#5-获取状态趋势数据) - `/api/skid/dashboard/status-trend`
- [6. 获取最近检测记录](#6-获取最近检测记录) - `/api/skid/dashboard/recent-inspections`
- [7. 批量获取看板数据](#7-批量获取看板数据) - `/api/skid/dashboard/all-data`

### 附加说明
- [错误码说明](#错误码说明) - 统一错误处理规范
- [数据刷新机制](#数据刷新机制) - 自动和手动刷新策略
- [技术说明](#技术说明) - 缓存、性能优化和兼容性

### 快速导航
| 功能模块 | 相关接口 | 用途说明 |
|---------|---------|---------|
| **KPI监控** | 接口1 | 雪橇设备关键指标统计 |
| **状态分布** | 接口2 | 清洁度状态饼图数据 |
| **污染排行** | 接口3 | TOP污染雪橇柱状图 |
| **严重警告** | 接口4 | 严重污染设备列表 |
| **趋势分析** | 接口5 | 历史状态变化趋势 |
| **检测记录** | 接口6 | 最新检测数据展示 |
| **批量数据** | 接口7 | 一次性获取所有数据 |

---

## 1. 获取KPI统计数据

**接口名称：** 获取雪橇KPI统计数据  
**功能描述：** 获取雪橇设备的关键性能指标统计数据，包括总数量、在线数量、清洁中数量、离线数量  
**接口地址：** `/api/skid/dashboard/kpi-stats`  
**请求方式：** GET

### 功能说明
```mermaid
sequenceDiagram
    participant Client as 前端看板
    participant Server as 后端服务
    Client->>Server: 请求KPI统计数据
    Server-->>Client: 返回实时统计结果
```

### 请求参数
```json
{
  "refresh": true
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| refresh | boolean | 否 | 是否强制刷新缓存数据（默认false） | true |

### 响应参数
```json
{
  "code": 200,
  "message": "获取KPI统计数据成功",
  "ok": true,
  "data": {
    "totalSkids": {
      "value": 150
    },
    "onlineSkids": {
      "value": 125
    },
    "cleaningSkids": {
      "value": 10
    },
    "offlineSkids": {
      "value": 15
    },
    "timestamp": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取KPI统计数据成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.totalSkids | object | 是 | 总雪橇数统计 | |
| data.totalSkids.value | int | 是 | 当前数值 | 150 |
| data.onlineSkids | object | 是 | 在线雪橇统计 | |
| data.onlineSkids.value | int | 是 | 当前数值 | 125 |
| data.cleaningSkids | object | 是 | 清洁中雪橇统计 | |
| data.cleaningSkids.value | int | 是 | 当前数值 | 10 |
| data.offlineSkids | object | 是 | 离线雪橇统计 | |
| data.offlineSkids.value | int | 是 | 当前数值 | 15 |
| data.timestamp | string | 是 | 数据时间戳 | "2025-08-19T20:19:00Z" |

---

## 2. 获取清洁度状态分布数据

**接口名称：** 获取清洁度状态分布数据  
**功能描述：** 获取雪橇设备按清洁度状态分类的统计数据，用于饼图展示  
**接口地址：** `/api/skid/dashboard/clean-status-distribution`  
**请求方式：** GET

### 请求参数
无

### 响应参数
```json
{
  "code": 200,
  "message": "获取清洁度分布数据成功",
  "ok": true,
  "data": {
    "distribution": [
      {
        "status": "C",
        "statusName": "干净 (C)",
        "count": 110,
        "percentage": 73.3
      },
      {
        "status": "M", 
        "statusName": "中度 (M)",
        "count": 32,
        "percentage": 21.3
      },
      {
        "status": "S",
        "statusName": "严重 (S)", 
        "count": 8,
        "percentage": 5.3
      }
    ],
    "total": 150,
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取清洁度分布数据成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.distribution | array | 是 | 分布数据数组 | |
| data.distribution[].status | string | 是 | 状态代码 | "C" |
| data.distribution[].statusName | string | 是 | 状态名称 | "干净 (C)" |
| data.distribution[].count | int | 是 | 数量 | 110 |
| data.distribution[].percentage | float | 是 | 百分比 | 73.3 |
| data.total | int | 是 | 总数量 | 150 |
| data.updateTime | string | 是 | 更新时间 | "2025-08-19T20:19:00Z" |

---

## 3. 获取TOP污染雪橇数据

**接口名称：** 获取TOP污染雪橇数据  
**功能描述：** 获取污染程度最严重的前10台雪橇设备数据，用于柱状图展示  
**接口地址：** `/api/skid/dashboard/top-contaminated`  
**请求方式：** GET

### 请求参数
```json
{
  "limit": 10
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| limit | int | 否 | 返回数量限制（默认10） | 10 |

### 响应参数
```json
{
  "code": 200,
  "message": "获取TOP污染雪橇数据成功",
  "ok": true,
  "data": {
    "topContaminated": [
      {
        "skidId": "SKID-088",
        "contaminationScore": 0.95,
        "cleanStatus": "S",
        "lastInspectionTime": "2025-08-20T10:15:23Z"
      },
      {
        "skidId": "SKID-102", 
        "contaminationScore": 0.91,
        "cleanStatus": "S",
        "lastInspectionTime": "2025-08-20T09:44:01Z"
      }
    ],
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取TOP污染雪橇数据成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.topContaminated | array | 是 | TOP污染雪橇列表 | |
| data.topContaminated[].skidId | string | 是 | 雪橇编号 | "SKID-088" |
| data.topContaminated[].contaminationScore | float | 是 | 污染度评分 | 0.95 |
| data.topContaminated[].cleanStatus | string | 是 | 清洁状态 | "S" |
| data.topContaminated[].lastInspectionTime | string | 是 | 最后检测时间 | "2025-08-20T10:15:23Z" |

---

## 4. 获取严重污染雪橇列表

**接口名称：** 获取严重污染雪橇列表  
**功能描述：** 获取清洁状态为严重(S)的雪橇设备列表，用于表格展示  
**接口地址：** `/api/skid/dashboard/severe-contaminated`  
**请求方式：** GET

### 请求参数
```json
{
  "limit": 6
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| limit | int | 否 | 返回数量限制（默认6） | 6 |

### 响应参数
```json
{
  "code": 200,
  "message": "获取严重污染雪橇列表成功",
  "ok": true,
  "data": {
    "severeList": [
      {
        "skidId": "SKID-088",
        "contaminationScore": 0.95,
        "cleanStatus": "S",
        "inspectionTime": "2025-08-20T10:15:23Z"
      }
    ],
    "total": 8,
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取严重污染雪橇列表成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.severeList | array | 是 | 严重污染雪橇列表 | |
| data.severeList[].skidId | string | 是 | 雪橇编号 | "SKID-088" |
| data.severeList[].contaminationScore | float | 是 | 污染度评分 | 0.95 |
| data.severeList[].cleanStatus | string | 是 | 清洁状态 | "S" |
| data.severeList[].inspectionTime | string | 是 | 检测时间 | "2025-08-20T10:15:23Z" |
| data.total | int | 是 | 总数量 | 8 |
| data.updateTime | string | 是 | 更新时间 | "2025-08-19T20:19:00Z" |

---

## 5. 获取状态趋势数据

**接口名称：** 获取状态数量检测趋势数据  
**功能描述：** 获取指定时间范围内雪橇状态数量的变化趋势，用于趋势图展示  
**接口地址：** `/api/skid/dashboard/status-trend`  
**请求方式：** GET

### 请求参数
```json
{
  "timeRange": "30d",
  "granularity": "day"
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| timeRange | string | 否 | 时间范围(7d/30d，默认30d) | "30d" |
| granularity | string | 否 | 数据粒度(hour/day，默认day) | "day" |

**时间范围参数**
- `7d`: 最近7天
- `30d`: 最近30天

### 响应参数
```json
{
  "code": 200,
  "message": "获取状态趋势数据成功",
  "ok": true,
  "data": {
    "trendData": {
      "dates": ["2025-07-20", "2025-07-21", "2025-07-22"],
      "cleanData": [85, 88, 90],
      "mediumData": [25, 22, 20], 
      "severeData": [8, 6, 5]
    },
    "timeRange": "30d",
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取状态趋势数据成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.trendData | object | 是 | 趋势数据 | |
| data.trendData.dates | array | 是 | 日期数组 | ["2025-07-20"] |
| data.trendData.cleanData | array | 是 | 干净状态数量数组 | [85, 88, 90] |
| data.trendData.mediumData | array | 是 | 中度污染数量数组 | [25, 22, 20] |
| data.trendData.severeData | array | 是 | 严重污染数量数组 | [8, 6, 5] |
| data.timeRange | string | 是 | 时间范围 | "30d" |
| data.updateTime | string | 是 | 更新时间 | "2025-08-19T20:19:00Z" |

---

## 6. 获取最近检测记录

**接口名称：** 获取最近检测记录  
**功能描述：** 获取最近的雪橇检测记录，用于记录表格展示  
**接口地址：** `/api/skid/dashboard/recent-inspections`  
**请求方式：** GET

### 请求参数
```json
{
  "limit": 8
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| limit | int | 否 | 返回记录数量（默认8） | 8 |

### 响应参数
```json
{
  "code": 200,
  "message": "获取最近检测记录成功",
  "ok": true,
  "data": {
    "recentInspections": [
      {
        "skidId": "SKID-001",
        "contaminationScore": 0.234,
        "cleanStatus": "C",
        "inspectionTime": "2025-08-19T18:30:45Z"
      }
    ],
    "total": 150,
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| code | int | 是 | 状态码 | 200 |
| message | string | 是 | 响应消息 | "获取最近检测记录成功" |
| ok | boolean | 是 | 是否成功 | true |
| data | object | 是 | 响应数据 | |
| data.recentInspections | array | 是 | 最近检测记录列表 | |
| data.recentInspections[].skidId | string | 是 | 雪橇编号 | "SKID-001" |
| data.recentInspections[].contaminationScore | float | 是 | 污染度评分 | 0.234 |
| data.recentInspections[].cleanStatus | string | 是 | 清洁状态(C/M/S) | "C" |
| data.recentInspections[].inspectionTime | string | 是 | 检测时间 | "2025-08-19T18:30:45Z" |
| data.total | int | 是 | 总记录数 | 150 |
| data.updateTime | string | 是 | 更新时间 | "2025-08-19T20:19:00Z" |

---

## 7. 批量获取看板数据

**接口名称：** 批量获取看板数据  
**功能描述：** 一次性获取看板所需的所有数据，提高加载效率  
**接口地址：** `/api/skid/dashboard/all-data`  
**请求方式：** GET

### 请求参数
**查询参数格式（GET请求）：**

本接口使用**重复参数名格式**（符合HTTP标准）：

```
// 重复参数名格式 - 标准HTTP格式
?modules=kpi&modules=distribution&modules=topContaminated&modules=severeList&modules=trend&modules=recentInspections&trendTimeRange=30d

// 示例：获取所有模块数据
?modules=kpi&modules=distribution&modules=topContaminated&modules=severeList&modules=trend&modules=recentInspections&trendTimeRange=30d

// 示例：只获取部分模块数据  
?modules=kpi&modules=distribution&modules=trend&trendTimeRange=7d

// 示例：获取默认模块（不指定modules参数）
?trendTimeRange=30d
```

**参数说明（JSON格式展示）：**
```json
{
  "modules": ["kpi", "distribution", "topContaminated", "severeList", "trend", "recentInspections"],
  "trendTimeRange": "30d"
}
```

| 参数名 | 类型 | 必填 | 说明 | 示例值 |
|----|---|-----|---|-----|
| modules | array | 否 | 需要获取的数据模块列表 | ["kpi", "distribution"] |
| trendTimeRange | string | 否 | 趋势数据时间范围 | "30d" |

**可用的数据模块：**
- `kpi`: KPI统计数据
- `distribution`: 清洁度分布数据
- `topContaminated`: TOP污染雪橇数据
- `severeList`: 严重污染雪橇列表
- `trend`: 状态趋势数据
- `recentInspections`: 最近检测记录

### 使用示例（方法2 - 推荐）

**前端调用示例：**
```javascript
// TypeScript调用示例
import { getDashboardAllData } from '@/api/skid_api'

// 获取所有模块数据（推荐方法2格式）
const getAllDashboardData = async () => {
  try {
    const response = await getDashboardAllData({
      modules: ['kpi', 'distribution', 'topContaminated', 'severeList', 'trend', 'recentInspections'],
      trendTimeRange: '30d'
    })
    
    if (response.ok) {
      const { kpi, distribution, topContaminated, severeList, trend, recentInspections } = response.data
      // 处理数据...
    }
  } catch (error) {
    console.error('获取看板数据失败:', error)
  }
}

// 仅获取部分模块数据
const getPartialData = async () => {
  const response = await getDashboardAllData({
    modules: ['kpi', 'trend'],
    trendTimeRange: '7d'
  })
  
  return response.data
}
```

**实际生成的URL：**
```
GET /api/skid/dashboard/all-data?modules=kpi&modules=distribution&modules=topContaminated&modules=severeList&modules=trend&modules=recentInspections&trendTimeRange=30d
```

**兼容性说明：**
- ✅ 自动处理数组参数为重复参数名格式（方法2）
- ✅ 向后兼容原有调用方式
- ✅ 支持多种参数传递格式
- ✅ 确保与后端API完全兼容

### 响应参数
```json
{
  "code": 200,
  "message": "获取看板数据成功",
  "ok": true,
  "data": {
    "kpi": {
      "totalSkids": {"value": 150},
      "onlineSkids": {"value": 125},
      "cleaningSkids": {"value": 10},
      "offlineSkids": {"value": 15}
    },
    "distribution": {
      "distribution": [{"status": "C", "count": 110}]
    },
    "topContaminated": {
      "topContaminated": [{"skidId": "SKID-088", "contaminationScore": 0.95}]
    },
    "severeList": {
      "severeList": [{"skidId": "SKID-088", "contaminationScore": 0.95}]
    },
    "trend": {
      "trendData": {"dates": ["2025-07-20"], "cleanData": [85]}
    },
    "recentInspections": {
      "recentInspections": [{"skidId": "SKID-001", "contaminationScore": 0.234}]
    },
    "updateTime": "2025-08-19T20:19:00Z"
  }
}
```

---

## 错误码说明

| 状态码 | 说明 | 解决方案 |
|-------|------|--------|
| 200 | 成功 | - |
| 400 | 请求参数错误 | 检查请求参数格式和必填项 |
| 404 | 数据不存在 | 确认查询条件是否正确 |
| 500 | 服务器内部错误 | 联系后端开发人员 |
| 504 | 请求超时 | 稍后重试或联系系统管理员 |

### 错误响应格式
```json
{
  "code": 400,
  "message": "请求参数错误：缺少必填参数limit",
  "ok": false,
  "data": null
}
```

---

## 数据刷新机制

### 自动刷新
- **KPI数据**: 每30秒自动刷新
- **趋势数据**: 每5分钟刷新
- **实时时钟**: 每秒更新

### 手动刷新
- 用户可以通过刷新按钮手动触发数据更新
- 支持强制刷新缓存数据

---

## 技术说明

### 缓存策略
- KPI数据缓存30秒
- 分布数据缓存1分钟  
- 趋势数据缓存5分钟

### 性能优化
- 使用批量接口减少请求次数
- 实现数据增量更新
- 支持数据压缩传输

### 兼容性
- 支持HTTP/1.1和HTTP/2
- 响应格式统一为JSON
- 支持CORS跨域请求