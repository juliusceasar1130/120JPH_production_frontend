<!-- 功能描述 -->
<!-- WebSocket连接管理与数据订阅：连接服务器、心跳保活、接收设备消息（BodyID、雪橇号），解析BodyID字符串。

设备数据管理：设备列表由deviceConfig.json定义，包含PLC、Tag、区域、滚床编号等。收到消息后更新设备行，解析bodyId得到车型、平台、Code等。

区域分组展示：按区域（areaCode）分组，展示每个区域的设备明细表（带车型行背景色）。

顶部统计卡片：总余量、各平台（MEB/MQB/MLB/ADP）余量。

页面切换：总览（区域表格）、10.8米存储区总览（大屏矩阵表）、0米注蜡区总览（FHK组统计）、各区域统计数据（车型×Code矩阵）、搜索查询（可编辑表格）。

大屏矩阵表（dashboard）：按车型（9种）和列（L3F24,251,252,1-8道,L3F28,L3F30,L3F31）统计数量，展示剩余空位。

各区域统计数据（template）：每个区域展示车型×Code的矩阵，按平台显示小计。

搜索功能：单条件搜索（FIS/雪橇号）展示车辆详情；批量上传Excel搜索。

自定义查询页面（search）：10行可编辑表格，输入Code和车型，自动计算各区域数量（根据设备实时数据）。

注蜡总览页面（waxOverview）：按FHK组（FHK1/FHK2/FHK3/F09）统计车型数量，F09按雪橇号统计（特殊）。

因子设置：E5因子和Norm因子，用于雪橇数量计算（但代码中计算雪橇数量的函数calculateSkidCount未被实际调用）。

缩略图面板：显示各区域卡片，点击滚动定位。

示意图对话框、未连接设备列表等。 -->
<!-- 第一部分开始 -->
<template>
  <div class="app-container">
    <div class="app-scale-wrapper" :style="scaleStyle">
      <!-- 系统头部 -->
      <el-header class="system-header">
        <div class="header-content">
          <div class="header-left">
            <h1 class="system-title">
              <el-icon class="title-icon">
                <Connection />
              </el-icon>
              注蜡车间余量看板
            </h1>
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
            <el-tag type="info" effect="plain" class="device-stats-tag">
              <el-icon>
                <Monitor />
              </el-icon>
              已连接: {{ deviceConnectionStats.connected }} /
              <span
                class="disconnected-count"
                @click="showDisconnectedDevices"
                style="cursor: pointer; color: #f56c6c"
              >
                未连接: {{ deviceConnectionStats.disconnected }}
              </span>
            </el-tag>
          </div>
        </div>
      </el-header>

      <!-- 主内容区域 -->
      <el-container class="main-container" style="display: flex; width: 100%">
        <!-- 控制面板 -->
        <transition name="slide-panel">
          <el-aside
            v-if="currentPage === 'default' && showControlPanel"
            width="300px"
            class="control-panel"
          >
            <el-card class="control-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <el-icon>
                    <Setting />
                  </el-icon>
                  <span>连接控制</span>
                </div>
              </template>

              <div class="connection-config">
                <el-form label-position="top" size="small">
                  <el-form-item label="WebSocket服务器地址">
                    <el-input
                      v-model="wsUrl"
                      placeholder="172.21.12.73/ws/emosweb"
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
                      <el-icon>
                        <VideoPlay />
                      </el-icon>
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
                      <el-icon>
                        <VideoPause />
                      </el-icon>
                      断开连接
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>

              <div class="statistics">
                <el-descriptions
                  title="连接统计"
                  :column="1"
                  size="small"
                  border
                >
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
        </transition>

        <!-- 数据展示区域 -->
        <el-main class="data-display" style="flex: 9; width: 90%">
          <el-card class="data-card" shadow="hover">
            <template #header v-if="showControlPanel">
              <div class="card-header">
                <div class="header-actions">
                  <el-button size="small" @click="clearData">
                    <el-icon>
                      <Delete />
                    </el-icon>
                    清空数据
                  </el-button>
                  <el-button size="small" type="primary" @click="refreshData">
                    <el-icon>
                      <Refresh />
                    </el-icon>
                    刷新
                  </el-button>
                </div>
              </div>
            </template>

            <!-- 页面切换 -->
            <div class="page-switcher">
              <el-button
                :type="currentPage === 'default' ? 'primary' : 'default'"
                @click="currentPage = 'default'"
                size="small"
              >
                注蜡车间详览
              </el-button>
              <el-button
                :type="currentPage === 'dashboard' ? 'primary' : 'default'"
                @click="currentPage = 'dashboard'"
                size="small"
              >
                10.8米实时余量
              </el-button>
              <el-button
                :type="currentPage === 'waxOverview' ? 'primary' : 'default'"
                @click="currentPage = 'waxOverview'"
                size="small"
              >
                0米注蜡实时余量
              </el-button>
              <el-button
                :type="currentPage === 'codeOverview' ? 'primary' : 'default'"
                @click="currentPage = 'codeOverview'"
                size="small"
              >
                Code实时余量
              </el-button>
              <el-button
                :type="currentPage === 'template' ? 'primary' : 'default'"
                @click="currentPage = 'template'"
                size="small"
              >
                10.8米Code详览
              </el-button>
              <el-button
                :type="currentPage === 'search' ? 'primary' : 'default'"
                @click="currentPage = 'search'"
                size="small"
              >
                自定义查询
              </el-button>
            </div>

            <!-- 注蜡区域总览 -->
            <template v-if="currentPage === 'default'">
              <div class="data-dashboard">
                <el-row :gutter="20" class="dashboard-row">
                  <el-col :span="4">
                    <el-card class="dashboard-card WAX-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <TrendCharts />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">注蜡车间总余量</div>
                          <div class="dashboard-value purple-value">
                            {{ grandTotal }}
                          </div>
                          <div class="dashboard-desc">MEB+MQB+MLB+ADP</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :span="4">
                    <el-card class="dashboard-card normal-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataAnalysis />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MEB') }}
                          </div>
                          <div class="dashboard-value normal-value">
                            {{ getPlatformTotal('MEB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :span="4">
                    <el-card class="dashboard-card total-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <PieChart />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MQB') }}
                          </div>
                          <div class="dashboard-value total-value">
                            {{ getPlatformTotal('MQB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :span="4">
                    <el-card class="dashboard-card success-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataBoard />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MLB') }}
                          </div>
                          <div class="dashboard-value success-value">
                            {{ getPlatformTotal('MLB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :span="4">
                    <el-card class="dashboard-card info-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataBoard />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('ADP') }}
                          </div>
                          <div class="dashboard-value info-value">
                            {{ getPlatformTotal('ADP') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
              </div>

              <div class="search-toggle-section" style="text-align: left">
                <el-button
                  type="primary"
                  @click="toggleSearchSection"
                  :icon="showSearchSection ? Close : Search"
                  size="small"
                >
                  {{ showSearchSection ? '隐藏搜索' : '显示车辆搜索' }}
                </el-button>
              </div>

              <div v-if="showSearchSection" class="search-section">
                <el-card class="search-card" shadow="hover">
                  <template #header>
                    <div class="search-header"></div>
                  </template>
                  <div class="search-content">
                    <div class="single-search">
                      <el-input
                        v-model="searchQuery"
                        placeholder="输入FIS号或雪橇号进行搜索"
                        clearable
                        @keyup.enter="searchVehicle"
                        style="width: 300px; margin-right: 10px"
                      >
                        <template #prefix>
                          <el-icon>
                            <Search />
                          </el-icon>
                        </template>
                      </el-input>
                      <el-button
                        type="primary"
                        @click="searchVehicle"
                        :loading="searchLoading"
                      >
                        <el-icon>
                          <Search />
                        </el-icon>
                        搜索
                      </el-button>
                      <el-button @click="clearSearch" v-if="showSearchResults">
                        <el-icon>
                          <Close />
                        </el-icon>
                        清空
                      </el-button>
                    </div>
                    <div class="batch-search">
                      <el-upload
                        ref="uploadRef"
                        :on-change="handleBatchSearchFile"
                        :auto-upload="false"
                        :show-file-list="false"
                        accept=".xlsx,.xls,.csv"
                        style="margin-right: 10px"
                      >
                        <el-button type="info">
                          <el-icon>
                            <Upload />
                          </el-icon>
                          选择表格文件
                        </el-button>
                      </el-upload>

                      <div
                        class="upload-tip"
                        style="
                          font-size: 12px;
                          color: #909399;
                          margin: 4px 0 8px 0;
                          line-height: 1.5;
                        "
                      >
                        📁 支持文件格式 .xlsx、.xls、.csv 格式
                        <br />
                        🔍 FIS号列名：FIS号、FIS、FIS No、fis、BODYID
                        <br />
                        🛷 雪橇号列名：雪橇号、雪橇、Skid
                        No、skidNo、skid、SKIDID
                        <br />
                        📄 最多支持100条搜索条件，超过部分将被忽略。
                      </div>

                      <el-button
                        type="success"
                        @click="batchSearchVehicles"
                        :disabled="!batchSearchFile"
                      >
                        <el-icon>
                          <Search />
                        </el-icon>
                        批量搜索
                      </el-button>
                      <el-button
                        @click="clearBatchSearch"
                        v-if="showBatchSearchResults"
                      >
                        <el-icon>
                          <Close />
                        </el-icon>
                        清空
                      </el-button>
                      <span v-if="batchSearchFile" class="file-name">
                        已选择: {{ batchSearchFile.name }}
                      </span>
                    </div>
                  </div>
                  <div v-if="showSearchResults" class="search-results">
                    <el-table
                      :data="searchResults"
                      stripe
                      style="width: 100%"
                      max-height="300"
                    >
                      <el-table-column
                        prop="fis"
                        label="FIS号"
                        width="150"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag size="small" effect="dark">
                            {{ scope.row.fis }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="skidNo"
                        label="雪橇号"
                        width="120"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag size="small" type="info" effect="dark">
                            {{ scope.row.skidNo }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="areaName"
                        label="所在区域"
                        width="120"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag
                            size="small"
                            type="success"
                            effect="dark"
                            @click="scrollToArea(scope.row.area)"
                            style="cursor: pointer"
                          >
                            {{ scope.row.areaName }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="modelCode"
                        label="车型"
                        width="80"
                        align="center"
                      />
                      <el-table-column
                        prop="platformCode"
                        label="平台"
                        width="80"
                        align="center"
                      />
                      <el-table-column
                        prop="colorCode"
                        label="颜色"
                        width="80"
                        align="center"
                      />
                      <el-table-column
                        prop="rbIndex"
                        label="滚床编号"
                        width="100"
                        align="center"
                      />
                      <el-table-column
                        prop="plc"
                        label="PLC设备"
                        width="100"
                        align="center"
                      />
                    </el-table>
                  </div>
                  <div
                    v-if="showBatchSearchResults"
                    class="batch-search-results"
                  >
                    <el-table
                      :data="batchSearchResults"
                      stripe
                      style="width: 100%"
                      max-height="400"
                    >
                      <el-table-column
                        prop="searchTerm"
                        label="搜索条件"
                        width="150"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag size="small" type="warning" effect="dark">
                            {{ scope.row.searchTerm }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="fis"
                        label="FIS号"
                        width="150"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag
                            size="small"
                            effect="dark"
                            v-if="scope.row.fis !== '-'"
                          >
                            {{ scope.row.fis }}
                          </el-tag>
                          <span v-else>-</span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="skidNo"
                        label="雪橇号"
                        width="120"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag
                            size="small"
                            type="info"
                            effect="dark"
                            v-if="scope.row.skidNo !== '-'"
                          >
                            {{ scope.row.skidNo }}
                          </el-tag>
                          <span v-else>-</span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="areaName"
                        label="所在区域"
                        width="120"
                        align="center"
                      >
                        <template #default="scope">
                          <el-tag
                            v-if="scope.row.area !== '-'"
                            size="small"
                            type="success"
                            effect="dark"
                            @click="scrollToArea(scope.row.area)"
                            style="cursor: pointer"
                          >
                            {{ scope.row.areaName }}
                          </el-tag>
                          <el-tag
                            v-else
                            size="small"
                            type="danger"
                            effect="dark"
                          >
                            {{ scope.row.areaName }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="modelCode"
                        label="车型"
                        width="80"
                        align="center"
                      />
                      <el-table-column
                        prop="platformCode"
                        label="平台"
                        width="80"
                        align="center"
                      />
                      <el-table-column
                        prop="colorCode"
                        label="颜色"
                        width="80"
                        align="center"
                      />
                    </el-table>
                  </div>
                </el-card>
              </div>

              <div class="area-cards-container">
                <div class="area-cards-grid">
                  <div
                    v-for="areaNum in sortedAreaKeys"
                    :key="areaNum"
                    class="area-card-wrapper"
                    :data-area="areaNum"
                  >
                    <div class="area-card-header">
                      <span class="area-name">
                        {{ getAreaDisplayName(areaNum) }}
                      </span>
                      <span class="device-count">
                        设备数：{{ getAreaDevices(areaNum).length }}
                      </span>
                    </div>
                    <div class="area-table-wrapper">
                      <table class="area-device-table">
                        <thead>
                          <tr>
                            <th>序号</th>
                            <th>PLC设备</th>
                            <th>滚床编号</th>
                            <th>FIS号</th>
                            <th>雪橇号</th>
                            <th>车型</th>
                            <th>颜色</th>
                            <th>平台</th>
                            <th>Code</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(device, idx) in getAreaDevicesWithData(
                              areaNum,
                            )"
                            :key="device.id"
                            :class="getAreaDeviceRowClass(device)"
                          >
                            <td>{{ idx + 1 }}</td>
                            <td>{{ device.plc }}</td>
                            <td>{{ device.RBindex || '-' }}</td>
                            <td>{{ device.bodyIdParsed?.fis || '-' }}</td>
                            <td>{{ device.skidNo || '-' }}</td>
                            <td>{{ device.bodyIdParsed?.modelCode || '-' }}</td>
                            <td>{{ device.bodyIdParsed?.colorCode || '-' }}</td>
                            <td>
                              {{ device.bodyIdParsed?.platformCode || '-' }}
                            </td>
                            <td>{{ device.bodyIdParsed?.code || '-' }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- 分区域统计数据 -->
            <template v-if="currentPage === 'template'">
              <div class="template-page">
                <el-row :gutter="20" class="template-top-stats-row">
                  <el-col :xs="24" :sm="12" :md="4">
                    <el-card class="dashboard-card WAX-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <TrendCharts />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">注蜡车间总余量</div>
                          <div class="dashboard-value purple-value">
                            {{ grandTotal }}
                          </div>
                          <div class="dashboard-desc">MEB+MQB+MLB+ADP</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="4">
                    <el-card class="dashboard-card normal-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataAnalysis />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MEB') }}
                          </div>
                          <div class="dashboard-value normal-value">
                            {{ getPlatformTotal('MEB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="4">
                    <el-card class="dashboard-card total-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <PieChart />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MQB') }}
                          </div>
                          <div class="dashboard-value total-value">
                            {{ getPlatformTotal('MQB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="4">
                    <el-card class="dashboard-card success-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataBoard />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('MLB') }}
                          </div>
                          <div class="dashboard-value success-value">
                            {{ getPlatformTotal('MLB') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="4">
                    <el-card class="dashboard-card info-card" shadow="hover">
                      <div class="dashboard-item">
                        <div class="dashboard-icon">
                          <el-icon size="24">
                            <DataBoard />
                          </el-icon>
                        </div>
                        <div class="dashboard-content">
                          <div class="dashboard-label">
                            {{ getPlatformLabelWithModels('ADP') }}
                          </div>
                          <div class="dashboard-value info-value">
                            {{ getPlatformTotal('ADP') }}
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
                <el-row :gutter="20" class="template-summary-detail-row">
                  <el-col :xs="24" :md="12">
                    <el-card class="template-detail-card" shadow="hover">
                      <div class="detail-card-title">车型总量汇总</div>
                      <div class="detail-tag-list">
                        <el-tag
                          v-for="item in modelSummaryTotals"
                          :key="item.label"
                          effect="plain"
                          size="small"
                          style="
                            flex: 0;
                            min-width: 60px;
                            text-align: center;
                            justify-content: center;
                            font-size: 16px;
                            color: #764ba2;
                            background: #e4e7ed;
                            border-radius: 12px;
                            font-weight: bold;
                            border: none;
                          "
                        >
                          {{ item.label }}: {{ item.count }}
                        </el-tag>
                      </div>
                    </el-card>
                  </el-col>
                  <el-col :xs="24" :md="12">
                    <el-card class="template-detail-card" shadow="hover">
                      <div class="detail-card-title">Code总量汇总</div>
                      <div class="detail-tag-list">
                        <el-tag
                          v-for="item in codeSummaryTotals"
                          :key="item.code"
                          effect="plain"
                          size="small"
                          style="
                            flex: 0;
                            min-width: 80px;
                            text-align: center;
                            justify-content: center;
                            font-size: 15px;
                            color: #764ba2;
                            background: #e4e7ed;
                            border-radius: 6px;
                            font-weight: bold;
                            border: none;
                          "
                        >
                          {{ item.label }}: {{ item.count }}
                        </el-tag>
                      </div>
                      <div class="detail-mapping-note">
                        Code
                        映射：00=000，12=121，13=131，14=141，Other=110/101/001/111
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
                <div class="template-area-grid">
                  <el-row :gutter="20">
                    <el-col
                      v-for="areaNum in fullAreaOrderList"
                      :key="areaNum"
                      :xs="24"
                      :sm="12"
                      :md="8"
                      :lg="6"
                    >
                      <el-card class="template-area-card" shadow="hover">
                        <div class="template-area-card-header">
                          <div>
                            <div class="area-label">
                              {{ getAreaDisplayName(areaNum) }}
                            </div>
                            <div class="area-nickname">区域{{ areaNum }}</div>
                          </div>
                          <div class="header-right">
                            <div class="area-total">
                              区域计数：{{ getAreaTotalParsed(areaNum) }}
                            </div>
                            <div class="template-area-platform-meta">
                              <span class="platform-chip platform-meb">
                                MEB {{ getAreaPlatformCount(areaNum, 'MEB') }}
                              </span>
                              <span class="platform-chip platform-mqb">
                                MQB {{ getAreaPlatformCount(areaNum, 'MQB') }}
                              </span>
                              <span class="platform-chip platform-mlb">
                                MLB {{ getAreaPlatformCount(areaNum, 'MLB') }}
                              </span>
                              <span class="platform-chip platform-adp">
                                ADP {{ getAreaPlatformCount(areaNum, 'ADP') }}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div class="template-area-card-meta">
                          <span>
                            滚床数量： {{ getAreaDevices(areaNum).length }}
                          </span>
                          <span>
                            已连接：
                            {{ areaBodyIdSummaries[areaNum]?.totalParsed || 0 }}
                          </span>
                        </div>
                        <div class="template-area-section">
                          <div class="template-area-subtitle">
                            车型×Code统计矩阵
                          </div>
                          <div class="template-area-matrix-wrapper">
                            <table class="template-area-matrix">
                              <thead>
                                <tr>
                                  <th>车型</th>
                                  <th
                                    v-for="code in templateCodeList"
                                    :key="code"
                                  >
                                    {{ getCodeLabel(code) }}
                                  </th>
                                  <th>Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr
                                  v-for="modelCode in templateModelList"
                                  :key="modelCode"
                                  :class="
                                    'model-row-' + getModelColorIndex(modelCode)
                                  "
                                >
                                  <td class="matrix-model-cell">
                                    {{ getCarTypeName(modelCode) }}
                                  </td>
                                  <td
                                    v-for="code in templateCodeList"
                                    :key="code"
                                    :class="{
                                      'non-zero-highlight':
                                        getAreaModelCodeCount(
                                          areaNum,
                                          modelCode,
                                          code,
                                        ) !== 0,
                                      'zero-bg':
                                        getAreaModelCodeCount(
                                          areaNum,
                                          modelCode,
                                          code,
                                        ) === 0,
                                    }"
                                  >
                                    {{
                                      getAreaModelCodeCount(
                                        areaNum,
                                        modelCode,
                                        code,
                                      )
                                    }}
                                  </td>
                                  <td
                                    class="matrix-total-cell"
                                    :class="{
                                      'non-zero-highlight':
                                        getAreaModelRowTotal(
                                          areaNum,
                                          modelCode,
                                        ) !== 0,
                                      'zero-bg':
                                        getAreaModelRowTotal(
                                          areaNum,
                                          modelCode,
                                        ) === 0,
                                    }"
                                  >
                                    {{
                                      getAreaModelRowTotal(areaNum, modelCode)
                                    }}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </el-card>
                    </el-col>
                  </el-row>
                </div>
              </div>
            </template>

            <!-- Code 总览 -->
            <template v-if="currentPage === 'codeOverview'">
              <div class="code-overview-page">
                <el-row :gutter="20" class="code-overview-top-row">
                  <el-col
                    :xs="24"
                    :sm="12"
                    :md="4"
                    v-for="(item, index) in codeOverviewSummaryCards"
                    :key="item.label"
                  >
                    <el-card
                      :class="['dashboard-card', getCardBgClass(index)]"
                      shadow="hover"
                    >
                      <div class="dashboard-item">
                        <div class="dashboard-content">
                          <div class="dashboard-label">{{ item.label }}</div>
                          <div class="dashboard-value-group">
                            <span class="main-color-value">
                              主色: {{ item.mainColor }}
                            </span>
                            <span
                              class="other-color-value"
                              v-if="!item.isSingle"
                            >
                              Other: {{ item.other }}
                            </span>
                          </div>
                          <div class="dashboard-desc">实时数据</div>
                        </div>
                      </div>
                    </el-card>
                  </el-col>
                </el-row>
                <el-card
                  class="code-overview-table-card"
                  shadow="hover"
                  style="margin-top: 20px"
                >
                  <div class="detail-card-title">Code总览车型统计</div>
                  <div
                    class="table-wrapper"
                    style="overflow-x: auto; padding-top: 10px"
                  >
                    <table class="code-overview-table">
                      <thead>
                        <!-- 第一行：大分组 -->
                        <tr>
                          <th rowspan="3">车型</th>
                          <th rowspan="3">L3F24</th>
                          <th colspan="4">L3F25</th>
                          <th colspan="12">L3F26</th>
                          <th colspan="4">L3F27</th>
                          <th rowspan="3">L3F30</th>
                          <th rowspan="3">L3F31</th>
                          <th colspan="3">合计</th>
                        </tr>
                        <!-- 第二行：MEB/MQB 分组 -->
                        <tr>
                          <th colspan="2">连廊MEB</th>
                          <th colspan="2">连廊MQB</th>
                          <th colspan="2">1道</th>
                          <th colspan="2">2道</th>
                          <th colspan="2">3道</th>
                          <th colspan="2">8道</th>
                          <th colspan="2">4道</th>
                          <th colspan="2">5道</th>
                          <th colspan="2">6道</th>
                          <th colspan="2">7道</th>
                          <!-- 合计下面的三个子列 -->
                          <th rowspan="2">主色合计</th>
                          <th rowspan="2">Other合计</th>
                          <th rowspan="2">总计</th>
                        </tr>
                        <!-- 第三行：具体列名 -->
                        <tr>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <th class="code-131-col">主色</th>
                          <th class="code-other-col">Other</th>
                          <!-- 合计下面不需要子列，已经在第二行定义 -->
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="row in codeOverviewRows"
                          :key="row.modelCode"
                        >
                          <td class="model-cell">{{ row.modelLabel }}</td>
                          <td
                            :class="{
                              'non-zero-highlight': (row.L3F24 || 0) !== 0,
                            }"
                          >
                            {{ row.L3F24 || 0 }}
                          </td>
                          <!-- L3F25 数据 -->
                          <td
                            :class="
                              getCodeCellClass(row.l3f25_meb_131 || 0, true)
                            "
                          >
                            {{ row.l3f25_meb_131 || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row.l3f25_meb_other || 0, false)
                            "
                          >
                            {{ row.l3f25_meb_other || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row.l3f25_mqb_131 || 0, true)
                            "
                          >
                            {{ row.l3f25_mqb_131 || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row.l3f25_mqb_other || 0, false)
                            "
                          >
                            {{ row.l3f25_mqb_other || 0 }}
                          </td>
                          <!-- L3F26 数据 -->
                          <td
                            :class="
                              getCodeCellClass(row['1dao_131'] || 0, true)
                            "
                          >
                            {{ row['1dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['1dao_other'] || 0, false)
                            "
                          >
                            {{ row['1dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['2dao_131'] || 0, true)
                            "
                          >
                            {{ row['2dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['2dao_other'] || 0, false)
                            "
                          >
                            {{ row['2dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['3dao_131'] || 0, true)
                            "
                          >
                            {{ row['3dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['3dao_other'] || 0, false)
                            "
                          >
                            {{ row['3dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['8dao_131'] || 0, true)
                            "
                          >
                            {{ row['8dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['8dao_other'] || 0, false)
                            "
                          >
                            {{ row['8dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['4dao_131'] || 0, true)
                            "
                          >
                            {{ row['4dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['4dao_other'] || 0, false)
                            "
                          >
                            {{ row['4dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['5dao_131'] || 0, true)
                            "
                          >
                            {{ row['5dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['5dao_other'] || 0, false)
                            "
                          >
                            {{ row['5dao_other'] || 0 }}
                          </td>
                          <!-- L3F27 数据 -->
                          <td
                            :class="
                              getCodeCellClass(row['6dao_131'] || 0, true)
                            "
                          >
                            {{ row['6dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['6dao_other'] || 0, false)
                            "
                          >
                            {{ row['6dao_other'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['7dao_131'] || 0, true)
                            "
                          >
                            {{ row['7dao_131'] || 0 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(row['7dao_other'] || 0, false)
                            "
                          >
                            {{ row['7dao_other'] || 0 }}
                          </td>
                          <!-- F30/F31 -->
                          <td
                            :class="{
                              'non-zero-highlight': (row.f30 || 0) !== 0,
                            }"
                          >
                            {{ row.f30 || 0 }}
                          </td>
                          <td
                            :class="{
                              'non-zero-highlight': (row.f31 || 0) !== 0,
                            }"
                          >
                            {{ row.f31 || 0 }}
                          </td>
                          <!-- 合计三列 -->
                          <td
                            class="total-cell"
                            :class="{
                              'non-zero-highlight':
                                (row.mainColorTotal || 0) !== 0,
                            }"
                          >
                            {{ row.mainColorTotal || 0 }}
                          </td>
                          <td
                            class="total-cell"
                            :class="{
                              'non-zero-highlight': (row.otherTotal || 0) !== 0,
                            }"
                          >
                            {{ row.otherTotal || 0 }}
                          </td>
                          <td
                            class="total-cell"
                            :class="{
                              'non-zero-highlight': (row.total || 0) !== 0,
                            }"
                          >
                            {{ row.total || 0 }}
                          </td>
                        </tr>
                      </tbody>
                      <tfoot>
                        <tr class="total-row">
                          <td class="total-label">合 计</td>
                          <!-- F24 - 通用列 -->
                          <td
                            :class="{
                              'non-zero-highlight': totalFooter.L3F24 !== 0,
                            }"
                          >
                            {{ totalFooter.L3F24 }}
                          </td>
                          <!-- L3F25 数据合计 - 主色列 -->
                          <td
                            :class="
                              getCodeCellClass(totalFooter.l3f25_meb_131, true)
                            "
                          >
                            {{ totalFooter.l3f25_meb_131 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(
                                totalFooter.l3f25_meb_other,
                                false,
                              )
                            "
                          >
                            {{ totalFooter.l3f25_meb_other }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter.l3f25_mqb_131, true)
                            "
                          >
                            {{ totalFooter.l3f25_mqb_131 }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(
                                totalFooter.l3f25_mqb_other,
                                false,
                              )
                            "
                          >
                            {{ totalFooter.l3f25_mqb_other }}
                          </td>
                          <!-- L3F26 数据合计 -->
                          <td
                            :class="
                              getCodeCellClass(totalFooter['1dao_131'], true)
                            "
                          >
                            {{ totalFooter['1dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['1dao_other'], false)
                            "
                          >
                            {{ totalFooter['1dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['2dao_131'], true)
                            "
                          >
                            {{ totalFooter['2dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['2dao_other'], false)
                            "
                          >
                            {{ totalFooter['2dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['3dao_131'], true)
                            "
                          >
                            {{ totalFooter['3dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['3dao_other'], false)
                            "
                          >
                            {{ totalFooter['3dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['8dao_131'], true)
                            "
                          >
                            {{ totalFooter['8dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['8dao_other'], false)
                            "
                          >
                            {{ totalFooter['8dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['4dao_131'], true)
                            "
                          >
                            {{ totalFooter['4dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['4dao_other'], false)
                            "
                          >
                            {{ totalFooter['4dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['5dao_131'], true)
                            "
                          >
                            {{ totalFooter['5dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['5dao_other'], false)
                            "
                          >
                            {{ totalFooter['5dao_other'] }}
                          </td>
                          <!-- L3F27 数据合计 -->
                          <td
                            :class="
                              getCodeCellClass(totalFooter['6dao_131'], true)
                            "
                          >
                            {{ totalFooter['6dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['6dao_other'], false)
                            "
                          >
                            {{ totalFooter['6dao_other'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['7dao_131'], true)
                            "
                          >
                            {{ totalFooter['7dao_131'] }}
                          </td>
                          <td
                            :class="
                              getCodeCellClass(totalFooter['7dao_other'], false)
                            "
                          >
                            {{ totalFooter['7dao_other'] }}
                          </td>
                          <!-- F30/F31 通用列 -->
                          <td
                            :class="{
                              'non-zero-highlight': totalFooter.f30 !== 0,
                            }"
                          >
                            {{ totalFooter.f30 }}
                          </td>
                          <td
                            :class="{
                              'non-zero-highlight': totalFooter.f31 !== 0,
                            }"
                          >
                            {{ totalFooter.f31 }}
                          </td>
                          <!-- 合计三列 -->
                          <td
                            class="total-cell"
                            :class="
                              getCodeCellClass(totalFooter.mainColorTotal, true)
                            "
                          >
                            {{ totalFooter.mainColorTotal }}
                          </td>
                          <td
                            class="total-cell"
                            :class="
                              getCodeCellClass(totalFooter.otherTotal, false)
                            "
                          >
                            {{ totalFooter.otherTotal }}
                          </td>
                          <td
                            class="total-cell"
                            :class="{
                              'non-zero-highlight':
                                totalFooter.grandTotal !== 0,
                            }"
                          >
                            {{ totalFooter.grandTotal }}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div
                    class="detail-mapping-note"
                    style="margin-top: 12px; color: #606266; font-size: 13px"
                  >
                    注：F24/F30/F31按占位统计，不分Code；其它按Code131和非131统计。
                  </div>
                </el-card>
              </div>
            </template>

            <!-- 大屏显示 -->
            <template v-if="currentPage === 'dashboard'">
              <div class="dashboard-screen-container">
                <div class="dashboard-screen-title">
                  注蜡车间（注蜡前）实时余量
                </div>
                <div class="dashboard-screen-table-wrapper">
                  <table class="dashboard-screen-table">
                    <thead>
                      <tr>
                        <th rowspan="2" style="width: 160px; min-width: 150px">
                          车型
                        </th>
                        <th
                          rowspan="2"
                          :style="{
                            width: dashboardColumnsConfig[0].width + 'px',
                            minWidth: dashboardColumnsConfig[0].width + 'px',
                          }"
                        >
                          <span class="header-main">L3F24</span>
                          <br />
                          <span class="header-sub">连廊上层</span>
                        </th>
                        <th
                          colspan="2"
                          :style="{
                            width:
                              dashboardColumnsConfig[1].width +
                              dashboardColumnsConfig[2].width +
                              'px',
                            minWidth:
                              dashboardColumnsConfig[1].width +
                              dashboardColumnsConfig[2].width +
                              'px',
                          }"
                        >
                          L3F25
                        </th>
                        <th
                          colspan="6"
                          :style="{
                            width:
                              dashboardColumnsConfig[3].width +
                              dashboardColumnsConfig[4].width +
                              dashboardColumnsConfig[5].width +
                              dashboardColumnsConfig[6].width +
                              dashboardColumnsConfig[7].width +
                              dashboardColumnsConfig[8].width +
                              'px',
                            minWidth:
                              dashboardColumnsConfig[3].width +
                              dashboardColumnsConfig[4].width +
                              dashboardColumnsConfig[5].width +
                              dashboardColumnsConfig[6].width +
                              dashboardColumnsConfig[7].width +
                              dashboardColumnsConfig[8].width +
                              'px',
                          }"
                        >
                          L3F26
                        </th>
                        <th
                          colspan="2"
                          :style="{
                            width:
                              dashboardColumnsConfig[9].width +
                              dashboardColumnsConfig[10].width +
                              'px',
                            minWidth:
                              dashboardColumnsConfig[9].width +
                              dashboardColumnsConfig[10].width +
                              'px',
                          }"
                        >
                          L3F27
                        </th>
                        <th
                          rowspan="2"
                          :style="{
                            width: dashboardColumnsConfig[11].width + 'px',
                            minWidth: dashboardColumnsConfig[11].width + 'px',
                          }"
                        >
                          <span class="header-main">L3F28</span>
                          <br />
                          <span class="header-sub">门板机器人区域</span>
                        </th>
                        <th
                          rowspan="2"
                          :style="{
                            width: dashboardColumnsConfig[12].width + 'px',
                            minWidth: dashboardColumnsConfig[12].width + 'px',
                          }"
                        >
                          <span class="header-main">L3F30</span>
                          <br />
                          <span class="header-sub">打磨至储存线</span>
                        </th>
                        <th
                          rowspan="2"
                          :style="{
                            width: dashboardColumnsConfig[13].width + 'px',
                            minWidth: dashboardColumnsConfig[13].width + 'px',
                          }"
                        >
                          <span class="header-main">L3F31</span>
                          <br />
                          <span class="header-sub">报交及点修</span>
                        </th>
                        <th rowspan="2" style="width: 100px; min-width: 90px">
                          按车型
                        </th>
                        <th
                          colspan="1"
                          rowspan="2"
                          style="width: 90px; min-width: 100px"
                        >
                          按平台
                        </th>
                      </tr>
                      <tr>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[1].width + 'px',
                            minWidth: dashboardColumnsConfig[1].width + 'px',
                          }"
                        >
                          连廊MEB
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[2].width + 'px',
                            minWidth: dashboardColumnsConfig[2].width + 'px',
                          }"
                        >
                          连廊MQB
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[3].width + 'px',
                            minWidth: dashboardColumnsConfig[3].width + 'px',
                          }"
                        >
                          1道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[4].width + 'px',
                            minWidth: dashboardColumnsConfig[4].width + 'px',
                          }"
                        >
                          2道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[5].width + 'px',
                            minWidth: dashboardColumnsConfig[5].width + 'px',
                          }"
                        >
                          3道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[6].width + 'px',
                            minWidth: dashboardColumnsConfig[6].width + 'px',
                          }"
                        >
                          8道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[7].width + 'px',
                            minWidth: dashboardColumnsConfig[7].width + 'px',
                          }"
                        >
                          4道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[8].width + 'px',
                            minWidth: dashboardColumnsConfig[8].width + 'px',
                          }"
                        >
                          5道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[9].width + 'px',
                            minWidth: dashboardColumnsConfig[9].width + 'px',
                          }"
                        >
                          6道
                        </th>
                        <th
                          :style="{
                            width: dashboardColumnsConfig[10].width + 'px',
                            minWidth: dashboardColumnsConfig[10].width + 'px',
                          }"
                        >
                          7道
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="empty-slot-row">
                        <th style="width: 150px; min-width: 150px">剩余空位</th>
                        <td
                          v-for="col in dashboardColumnsConfig"
                          :key="col.label"
                          :class="{
                            'empty-highlight':
                              getDashboardEmptySlots(col) !== 0,
                          }"
                        >
                          {{ getDashboardEmptySlots(col) }}
                        </td>
                        <td
                          colspan="2"
                          style="width: 240px; min-width: 240px"
                          :class="{ 'empty-highlight': totalEmptySlots !== 0 }"
                        >
                          {{ totalEmptySlots }}
                        </td>
                      </tr>
                      <template
                        v-for="platform in platformGroupsArray"
                        :key="platform.name"
                      >
                        <tr
                          v-for="(model, mIdx) in platform.models"
                          :key="model.code"
                          :class="[
                            getRowClass(platform.name, mIdx),
                            'model-row-' + getModelColorIndex(model.code),
                          ]"
                        >
                          <td
                            class="model-name"
                            style="width: 150px; min-width: 150px"
                          >
                            {{ model.name }} ({{ model.code }})
                          </td>
                          <td
                            v-for="col in dashboardColumnsConfig"
                            :key="col.label"
                            :class="{
                              'non-zero-highlight':
                                getDashboardCellValue(model.code, col) !== 0,
                              'zero-bg':
                                getDashboardCellValue(model.code, col) === 0,
                            }"
                            :style="{
                              width: col.width + 'px',
                              minWidth: col.width + 'px',
                            }"
                          >
                            {{ getDashboardCellValue(model.code, col) }}
                          </td>
                          <td
                            class="model-total-cell"
                            style="width: 120px; min-width: 120px"
                            :class="{
                              'non-zero-highlight':
                                getModelTotalAcrossColumns(model.code) !== 0,
                              'zero-bg':
                                getModelTotalAcrossColumns(model.code) === 0,
                            }"
                          >
                            {{ getModelTotalAcrossColumns(model.code) }}
                          </td>
                          <td
                            v-if="mIdx === 0"
                            :rowspan="platform.models.length"
                            class="platform-total-cell"
                            style="width: 120px; min-width: 120px"
                            :class="{
                              'non-zero-highlight':
                                getDashboardPlatformTotal(platform.name) !== 0,
                              'zero-bg':
                                getDashboardPlatformTotal(platform.name) === 0,
                            }"
                          >
                            {{ getDashboardPlatformTotal(platform.name) }}
                          </td>
                        </tr>
                      </template>
                    </tbody>
                    <tfoot>
                      <tr class="total-row">
                        <td
                          class="total-label"
                          style="width: 150px; min-width: 150px"
                        >
                          合 计
                        </td>
                        <td
                          v-for="col in dashboardColumnsConfig"
                          :key="col.label"
                          :class="{
                            'non-zero-highlight': getColumnTotal(col) !== 0,
                            'zero-bg': getColumnTotal(col) === 0,
                          }"
                          :style="{
                            width: col.width + 'px',
                            minWidth: col.width + 'px',
                          }"
                        >
                          {{ getColumnTotal(col) }}
                        </td>
                        <td
                          colspan="2"
                          style="width: 240px; min-width: 240px"
                          :class="{
                            'non-zero-highlight': grandTotal !== 0,
                            'zero-bg': grandTotal === 0,
                          }"
                        >
                          {{ grandTotal }}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </template>

            <!-- 自定义查询页面 -->
            <template v-if="currentPage === 'search'">
              <div class="search-page-wrapper">
                <el-card class="query-table-card" shadow="hover">
                  <template #header>
                    <div class="query-header">
                      <el-icon>
                        <Edit />
                      </el-icon>
                      <span>自定义查询（共10行，输入后自动计算）</span>
                      <div class="header-actions">
                        <el-button
                          type="primary"
                          size="small"
                          @click="clearQueryTable"
                        >
                          清空表格
                        </el-button>
                        <el-button
                          size="small"
                          @click="saveQueryTableToStorage"
                        >
                          手动保存
                        </el-button>
                      </div>
                    </div>
                  </template>
                  <div class="query-table-scroll">
                    <el-table
                      :data="queryTableData"
                      stripe
                      border
                      style="width: 100%"
                      :header-cell-style="{
                        background: '#f5f7fa',
                        color: '#303133',
                        fontWeight: '600',
                      }"
                      :cell-style="getCellStyle"
                    >
                      <el-table-column label="序号" width="60" align="center">
                        <template #default="scope">
                          {{ scope.$index + 1 }}
                        </template>
                      </el-table-column>
                      <el-table-column label="Code" width="100" align="center">
                        <template #default="scope">
                          <el-input
                            v-model="scope.row.code"
                            placeholder="例如: 000"
                            size="small"
                            @input="onQueryInputChange"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column label="车型" width="100" align="center">
                        <template #default="scope">
                          <el-input
                            v-model="scope.row.model"
                            placeholder="例如: 2N"
                            size="small"
                            @input="onQueryInputChange"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F24" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f24 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f24 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="251" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f251 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f251 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="252" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f252 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f252 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F26" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f26 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f26 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F27" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f27 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f27 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F28" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f28 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f28 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F30" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f30 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f30 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="L3F31" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'count-value',
                              { 'highlight-value': scope.row.l3f31 > 0 },
                            ]"
                          >
                            {{ scope.row.l3f31 }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="合计" width="150" align="center">
                        <template #default="scope">
                          <span
                            :class="[
                              'total-value',
                              { 'highlight-total': scope.row.total > 0 },
                            ]"
                          >
                            {{ scope.row.total }}
                          </span>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                  <div class="query-total-row">
                    <span>总计：</span>
                    <span>
                      L3F24:
                      <strong>{{ queryTotal.l3f24 || 0 }}</strong>
                    </span>
                    <span>
                      251:
                      <strong>{{ queryTotal.l3f251 || 0 }}</strong>
                    </span>
                    <span>
                      252:
                      <strong>{{ queryTotal.l3f252 || 0 }}</strong>
                    </span>
                    <span>
                      L3F26:
                      <strong>{{ queryTotal.l3f26 || 0 }}</strong>
                    </span>
                    <span>
                      L3F27:
                      <strong>{{ queryTotal.l3f27 || 0 }}</strong>
                    </span>
                    <span>
                      L3F28:
                      <strong>{{ queryTotal.l3f28 || 0 }}</strong>
                    </span>
                    <span>
                      L3F30:
                      <strong>{{ queryTotal.l3f30 || 0 }}</strong>
                    </span>
                    <span>
                      L3F31:
                      <strong>{{ queryTotal.l3f31 || 0 }}</strong>
                    </span>
                    <span>
                      合计:
                      <strong>{{ queryTotal.total || 0 }}</strong>
                    </span>
                  </div>
                  <div class="query-note-row">
                    <el-icon>
                      <InfoFilled />
                    </el-icon>
                    <span>注：各平台包含车型说明</span>
                  </div>
                  <div class="note-line">
                    <span class="note-indent">• MEB平台：DM (CMP21)</span>
                  </div>
                  <div class="note-line">
                    <span class="note-indent">
                      • MQB平台：2N (NF)、IM (Pro)、IE (ProPHEV)
                    </span>
                  </div>
                  <div class="note-line">
                    <span class="note-indent">
                      • MLB平台：VS (A5L)、VH (A5L)、SS (A7L)
                    </span>
                  </div>
                  <div class="note-line">
                    <span class="note-indent">
                      • ADP平台：YM (E7X)、XV (E5)
                    </span>
                  </div>
                  <div class="note-line">
                    <span class="note-indent">
                      •
                      Code映射：00=000，12=121，13=131，14=141，Other=110/101/001/111
                    </span>
                  </div>
                </el-card>
              </div>
            </template>

            <!-- 注蜡总览页面 -->
            <template v-if="currentPage === 'waxOverview'">
              <div class="wax-overview-container">
                <div class="dashboard-screen-title" style="margin-bottom: 20px">
                  注蜡车间（注蜡线）实时余量
                </div>
                <div
                  class="dashboard-screen-table-wrapper"
                  style="margin-top: 16px"
                >
                  <table class="dashboard-screen-table wax-overview-table">
                    <thead>
                      <tr>
                        <th>车型</th>
                        <th
                          v-for="group in Object.keys(waxOverviewGroups)"
                          :key="group"
                        >
                          {{ waxOverviewGroups[group].label }}
                        </th>
                        <th>按车型</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="empty-slot-row">
                        <th>剩余空位</th>
                        <td
                          v-for="group in Object.keys(waxOverviewGroups)"
                          :key="group"
                          :class="{
                            'empty-highlight':
                              getWaxGroupEmptySlots(group) !== 0,
                          }"
                        >
                          {{ getWaxGroupEmptySlots(group) }}
                        </td>
                        <td
                          :class="{
                            'empty-highlight': waxOverviewTotalEmptySlots !== 0,
                          }"
                        >
                          {{ waxOverviewTotalEmptySlots }}
                        </td>
                      </tr>
                      <template
                        v-for="platform in platformGroupsArray"
                        :key="platform.name"
                      >
                        <tr
                          v-for="model in platform.models"
                          :key="model.code"
                          :class="'model-row-' + getModelColorIndex(model.code)"
                        >
                          <td class="model-name">
                            {{ model.name }} ({{ model.code }})
                          </td>
                          <td
                            v-for="group in Object.keys(waxOverviewGroups)"
                            :key="group"
                            :class="{
                              'non-zero-highlight':
                                getWaxGroupModelCount(group, model.code) !== 0,
                              'zero-bg':
                                getWaxGroupModelCount(group, model.code) === 0,
                            }"
                          >
                            {{ getWaxGroupModelCount(group, model.code) }}
                          </td>
                          <td
                            :class="{
                              'non-zero-highlight':
                                getWaxAllModelTotal(model.code) !== 0,
                              'zero-bg': getWaxAllModelTotal(model.code) === 0,
                            }"
                          >
                            {{ getWaxAllModelTotal(model.code) }}
                          </td>
                        </tr>
                      </template>
                    </tbody>
                    <tfoot>
                      <tr class="total-row">
                        <th>合计</th>
                        <td
                          v-for="group in Object.keys(waxOverviewGroups)"
                          :key="group"
                          :class="{
                            'non-zero-highlight':
                              getWaxGroupModelsTotal(group) !== 0,
                            'zero-bg': getWaxGroupModelsTotal(group) === 0,
                          }"
                        >
                          {{ getWaxGroupModelsTotal(group) }}
                        </td>
                        <td
                          :class="{
                            'non-zero-highlight': waxOverviewGrandTotal !== 0,
                            'zero-bg': waxOverviewGrandTotal === 0,
                          }"
                        >
                          {{ waxOverviewGrandTotal }}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                <div class="wax-overview-summary">
                  <!--
  <span>总设备容量：{{ waxOverviewTotalDevices }}</span>
  <span>当前占用：{{ waxOverviewGrandTotal }}</span>
  <span>总空位：{{ waxOverviewTotalEmptySlots }}</span>
  -->
                  <div class="wax-note">
                    注：F09无BodyID，按有雪橇号&gt;0计算，车型列不统计
                  </div>
                </div>
              </div>
            </template>
          </el-card>
        </el-main>

        <!-- 缩略图面板 -->
        <transition name="slide-thumbnail">
          <el-aside
            v-if="currentPage === 'default' && showThumbnailPanel"
            class="thumbnail-panel"
            style="flex: 1; width: 10%"
          >
            <el-card class="thumbnail-card-container" shadow="hover">
              <template #header>
                <div class="thumbnail-header">
                  <div class="thumbnail-header-left">
                    <el-icon>
                      <Monitor />
                    </el-icon>
                    <span>区域概览</span>
                  </div>
                  <div class="thumbnail-header-right">
                    <el-button
                      type="primary"
                      @click="toggleThumbnailPanel"
                      class="thumbnail-hide-btn"
                      title="隐藏缩略图面板"
                      size="small"
                      style="
                        display: inline-flex !important;
                        background: #409eff !important;
                        color: white !important;
                        border: 1px solid #409eff !important;
                        z-index: 9999 !important;
                        position: relative !important;
                      "
                    >
                      <el-icon
                        style="margin-right: 4px; color: white !important"
                      >
                        <ArrowRight />
                      </el-icon>
                      隐藏
                    </el-button>
                  </div>
                </div>
              </template>
              <div class="thumbnail-content">
                <div
                  v-for="areaNum in areaKeys"
                  :key="`thumbnail-area${areaNum}`"
                  class="area-thumbnail-card"
                  :class="`area-thumbnail-${areaNum}`"
                  @click="scrollToArea(areaNum)"
                  :title="`点击定位到${getAreaDisplayName(areaNum)}（${areaNum}）区域`"
                >
                  <div class="thumbnail-area-header">
                    <div class="thumbnail-area-badge">
                      {{ getAreaDisplayName(areaNum) }}
                    </div>
                    <div class="thumbnail-device-count">
                      {{ getAreaDevices(areaNum).length }}台设备
                    </div>
                  </div>
                </div>
                <div
                  class="thumbnail-footer-buttons"
                  style="
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    width: 100%;
                    text-align: center;
                  "
                >
                  <el-button
                    type="primary"
                    @click="showAreaDiagram"
                    class="thumbnail-footer-btn"
                    size="small"
                    style="
                      width: 110px;
                      margin: 0 auto;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                    "
                  >
                    <el-icon style="margin-right: 4px; font-size: 12px">
                      <Location />
                    </el-icon>
                    <span style="font-size: 12px">区域示意图</span>
                  </el-button>
                </div>
              </div>
            </el-card>
          </el-aside>
        </transition>
        <div
          v-if="currentPage === 'default' && !showThumbnailPanel"
          class="thumbnail-show-btn-container"
        >
          <el-button
            type="primary"
            @click="toggleThumbnailPanel"
            class="thumbnail-show-btn"
            title="显示区域概览"
          >
            <el-icon>
              <ArrowLeft />
            </el-icon>
            <span class="btn-text">区域概览</span>
          </el-button>
        </div>
      </el-container>

      <!-- 示意图对话框 -->
      <el-dialog
        v-model="showAreaDiagramDialog"
        title="8区域实际布局示意图"
        :width="'90%'"
        :center="false"
        :close-on-click-modal="false"
        :destroy-on-close="true"
        draggable
      >
        <template #header>
          <div class="diagram-dialog-header">
            <el-icon>
              <Location />
            </el-icon>
            <span>8区域实际布局示意图</span>
          </div>
        </template>
        <div class="area-diagram-container">
          <div class="diagram-content">
            <div class="diagram-layout">
              <div class="layout-diagram-container">
                <div class="background-image-container">
                  <img
                    src="@/assets/skid_layout.png"
                    alt="布局示意图"
                    class="layout-background-image"
                    @load="onImageLoad"
                    @error="onImageError"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-dialog>

      <!-- 未连接设备详情对话框 -->
      <el-dialog
        v-model="showDisconnectedDevicesDialog"
        title="未连接设备详情"
        width="80%"
        :before-close="hideDisconnectedDevices"
      >
        <div class="disconnected-devices-content">
          <el-alert
            title="以下设备当前未连接到系统"
            type="warning"
            :closable="false"
            show-icon
            style="margin-bottom: 20px"
          />
          <el-table
            :data="disconnectedDevices"
            stripe
            style="width: 100%"
            max-height="400"
          >
            <el-table-column
              prop="plc"
              label="PLC设备"
              width="120"
              align="center"
            />
            <el-table-column
              prop="tag"
              label="设备标签"
              width="120"
              align="center"
            />
            <el-table-column
              prop="areaName"
              label="所在区域"
              width="150"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  size="small"
                  type="info"
                  effect="dark"
                  @click="scrollToArea(scope.row.area)"
                  style="cursor: pointer"
                >
                  {{ scope.row.areaName }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="rbIndex"
              label="滚床编号"
              width="120"
              align="center"
            />
            <el-table-column
              prop="connectionStatus"
              label="连接状态"
              width="120"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  :type="
                    scope.row.connectionStatus === 'waiting'
                      ? 'warning'
                      : 'danger'
                  "
                  size="small"
                  effect="dark"
                >
                  {{
                    scope.row.connectionStatus === 'waiting'
                      ? '等待连接'
                      : '连接失败'
                  }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="lastUpdateTime"
              label="最后更新时间"
              align="center"
            >
              <template #default="scope">
                <span v-if="scope.row.lastUpdateTime">
                  {{
                    new Date(scope.row.lastUpdateTime).toLocaleString('zh-CN')
                  }}
                </span>
                <span v-else class="no-data">从未连接</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="hideDisconnectedDevices">关闭</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  onUnmounted,
  computed,
  nextTick,
  watch,
} from 'vue'
import { ElMessage, ElNotification, ElMessageBox } from 'element-plus'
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
  TrendCharts,
  DataAnalysis,
  PieChart,
  DataBoard,
  Location,
  ArrowRight,
  ArrowLeft,
  Search,
  Upload,
  Close,
  InfoFilled,
  Edit,
} from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import deviceConfig from '../config/deviceConfig.json'

// ==================== 全局常量 ====================
const fullAreaOrderList = [
  241, 251, 252, 261, 262, 263, 268, 264, 265, 276, 277, 280, 300, 301, 302,
  303, 304, 310, 311, 312, 313, 314, 315, 316, 317, 609, 611, 612, 613, 614,
  615, 621, 622, 623, 624, 631, 632, 633, 634,
]
const areaLabelMap = {
  609: 'F09注蜡出口',
  611: 'FHK1 进口',
  612: 'FHK1 预热前',
  613: 'FHK1 通道',
  614: 'FHK1 出口',
  615: 'Purplr 离线口',
  621: 'FHK2 进口',
  622: 'FHK2 预热前',
  623: 'FHK2 通道',
  624: 'FHK2 出口',
  631: 'FHK3 进口',
  632: 'FHK3 预热前',
  633: 'FHK3 通道',
  634: 'FHK3 出口',
  241: 'F24',
  251: 'F25_1道',
  252: 'F25_2道',
  261: '1道',
  262: '2道',
  263: '3道',
  268: '8道',
  264: '4道',
  265: '5道',
  276: '6道',
  277: '7道',
  280: 'F28',
  300: '30打磨',
  301: '30喷房',
  302: '30挥发区',
  303: '30烘房',
  304: '30储存线',
  310: '31报交',
  311: '31点修存储',
  312: 'spare',
  313: '31出口',
  314: '返工线',
  315: '31连接线',
  316: '31进口',
  317: '31_12.7米存储线',
}
const carTypeMap = {
  '2N': 'NF',
  IM: 'Pro',
  IE: 'ProPHEV',
  VS: 'A5L',
  VH: 'A5L',
  SS: 'A7L',
  YM: 'E7X',
  XV: 'E5',
  DM: 'CMP21',
}
const platformGroupsArray = [
  {
    name: 'MQB',
    models: [
      { code: '2N', name: 'NF' },
      { code: 'IM', name: 'Pro' },
      { code: 'IE', name: 'ProPHEV' },
    ],
  },
  {
    name: 'MLB',
    models: [
      { code: 'VS', name: 'A5L' },
      { code: 'VH', name: 'A5L' },
      { code: 'SS', name: 'A7L' },
    ],
  },
  {
    name: 'ADP',
    models: [
      { code: 'YM', name: 'E7X' },
      { code: 'XV', name: 'E5' },
    ],
  },
  { name: 'MEB', models: [{ code: 'DM', name: 'CMP21' }] },
]
const dashboardColumnsConfig = [
  { label: 'L3F24', areaCodes: [241], width: 100 },
  { label: '251', areaCodes: [251], width: 100 },
  { label: '252', areaCodes: [252], width: 100 },
  { label: '1道', areaCodes: [261], width: 100 },
  { label: '2道', areaCodes: [262], width: 100 },
  { label: '3道', areaCodes: [263], width: 100 },
  { label: '8道', areaCodes: [268], width: 100 },
  { label: '4道', areaCodes: [264], width: 100 },
  { label: '5道', areaCodes: [265], width: 100 },
  { label: '6道', areaCodes: [276], width: 100 },
  { label: '7道', areaCodes: [277], width: 100 },
  { label: 'L3F28', areaCodes: [280], width: 100 },
  { label: 'L3F30', areaCodes: [300, 301, 302, 303, 304], width: 100 },
  {
    label: 'L3F31',
    areaCodes: [310, 311, 312, 313, 314, 315, 316, 317],
    width: 100,
  },
]
const templateCodeMasterList = ['000', '121', '131', '141', 'other']
const templateCodeLabelMap = {
  '000': '00',
  121: '12',
  131: '13',
  141: '14',
  other: 'Other',
}
const getCodeGroup = (rawCode) =>
  !rawCode
    ? 'other'
    : ['000', '121', '131', '141'].includes(rawCode)
      ? rawCode
      : 'other'
const getCodeLabel = (code) => templateCodeLabelMap[code] || code
const templateModelMasterList = [
  '2N',
  'IM',
  'IE',
  'VS',
  'VH',
  'SS',
  'YM',
  'XV',
  'DM',
]
const templateModelList = computed(() => templateModelMasterList.slice())
const templateCodeList = computed(() => templateCodeMasterList.slice())

const waxOverviewGroups = {
  FHK1: { label: 'FHK1', areas: [611, 612, 613, 614, 615] },
  FHK2: { label: 'FHK2', areas: [621, 622, 623, 624] },
  FHK3: { label: 'FHK3', areas: [631, 632, 633, 634] },
  F09: { label: 'F09', areas: [609] },
}

// ==================== 工具函数 ====================
function formatDuration(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 获取某个FHK组内所有车型数量相加的总和（而不是已占位总数）
function getWaxGroupModelsTotal(groupKey) {
  // F09特殊处理：返回按雪橇号统计的总占用数
  if (groupKey === 'F09') {
    return waxGroupStats.value['F09']?.totalOccupied || 0
  }
  let total = 0
  for (const modelCode of templateModelMasterList) {
    total += getWaxGroupModelCount(groupKey, modelCode)
  }
  return total
}

function getCarTypeName(modelCode) {
  return carTypeMap[modelCode] || modelCode || '未知车型'
}

function getAreaDisplayName(areaCode) {
  return areaLabelMap[areaCode] || `区域${areaCode}`
}

function parseBodyIdString(value) {
  if (!value || typeof value !== 'string') return null
  const raw = value.trim()
  if (raw.length < 30) return null
  const modelCode = raw.slice(14, 16).toUpperCase()
  const platformCode = raw.slice(23, 26).toUpperCase()
  const rawCode = raw.slice(26, 29)
  const code = rawCode.replace(/\D/g, '') || rawCode
  return {
    raw,
    fis: raw.slice(0, 14),
    modelCode,
    colorCode: raw.slice(19, 23),
    platformCode,
    code,
  }
}

// ==================== 响应式数据 ====================
const wsUrl = ref('172.21.12.73/ws/emosweb')
const socket = ref(null)
const connectionStatus = ref('disconnected')
const heartbeatCount = ref(0)
const messageCount = ref(0)
const connectionStartTime = ref(null)
const connectionDuration = ref('00:00:00')
const deviceData = ref([])
const tableLoading = ref(false)
const showControlPanel = ref(false)
const showAreaDiagramDialog = ref(false)
const showThumbnailPanel = ref(false)

/*默认启动页面。"default"	注蜡车间总览（默认启动页）
"dashboard"	10.8米存储区总览
"waxOverview"	0米注蜡区总览
"template"	各区域统计数据
"search"	搜索查询*/
const currentPage = ref('dashboard')
const searchQuery = ref('')
const searchResults = ref([])
const showSearchResults = ref(false)
const searchLoading = ref(false)
const batchSearchFile = ref(null)
const batchSearchResults = ref([])
const showBatchSearchResults = ref(false)
const showSearchSection = ref(false)
const showDisconnectedDevicesDialog = ref(false)
const isPad = ref(false)
const scaleRate = ref(1)
const DESIGN_WIDTH = 2560
const DESIGN_HEIGHT = 1600
const deviceRowMap = ref(new Map())
const deviceParams = ref([...Object.values(deviceConfig.config).flat()])
deviceParams.value.forEach((p) => {
  if (p.area !== undefined) p.area = Number(p.area)
})
const areaGroupedData = ref({})

// 车型颜色索引
const modelColorIndexMap = {}
let nextColorIdx = 0
const getModelColorIndex = (modelCode) => {
  if (!(modelCode in modelColorIndexMap)) {
    modelColorIndexMap[modelCode] = nextColorIdx % 9
    nextColorIdx++
  }
  return modelColorIndexMap[modelCode]
}

// ==================== 优化：增量聚合数据结构 ====================
const areaStats = reactive({}) // 与 areaBodyIdSummaries 结构相同，但增量更新
const fisIndex = new Map() // fis -> device row
const skidIndex = new Map() // skidNo -> device row

function incrementAreaStats(areaNum, parsed) {
  if (!areaStats[areaNum]) {
    areaStats[areaNum] = {
      totalParsed: 0,
      modelCounts: {},
      codeCountsGrouped: { '000': 0, 121: 0, 131: 0, 141: 0, other: 0 },
      platformCounts: { MEB: 0, MQB: 0, ADP: 0, MLB: 0, OTHER: 0 },
      modelDetails: {},
    }
  }
  const summary = areaStats[areaNum]
  summary.totalParsed++
  summary.modelCounts[parsed.modelCode] =
    (summary.modelCounts[parsed.modelCode] || 0) + 1
  const platform = (parsed.platformCode || '').toUpperCase()
  if (['MEB', 'MQB', 'ADP', 'MLB'].includes(platform)) {
    summary.platformCounts[platform] =
      (summary.platformCounts[platform] || 0) + 1
  } else {
    summary.platformCounts.OTHER = (summary.platformCounts.OTHER || 0) + 1
  }
  const codeGroup = getCodeGroup(parsed.code)
  summary.codeCountsGrouped[codeGroup] =
    (summary.codeCountsGrouped[codeGroup] || 0) + 1
  if (!summary.modelDetails[parsed.modelCode]) {
    summary.modelDetails[parsed.modelCode] = {
      count: 0,
      codeCountsGrouped: { '000': 0, 121: 0, 131: 0, 141: 0, other: 0 },
    }
  }
  const modelDetail = summary.modelDetails[parsed.modelCode]
  modelDetail.count++
  modelDetail.codeCountsGrouped[codeGroup] =
    (modelDetail.codeCountsGrouped[codeGroup] || 0) + 1
}

function decrementAreaStats(areaNum, parsed) {
  const summary = areaStats[areaNum]
  if (!summary) return
  summary.totalParsed--
  summary.modelCounts[parsed.modelCode] =
    (summary.modelCounts[parsed.modelCode] || 0) - 1
  if (summary.modelCounts[parsed.modelCode] <= 0)
    delete summary.modelCounts[parsed.modelCode]
  const platform = (parsed.platformCode || '').toUpperCase()
  if (['MEB', 'MQB', 'ADP', 'MLB'].includes(platform)) {
    summary.platformCounts[platform] =
      (summary.platformCounts[platform] || 0) - 1
    if (summary.platformCounts[platform] <= 0)
      delete summary.platformCounts[platform]
  } else {
    summary.platformCounts.OTHER = (summary.platformCounts.OTHER || 0) - 1
    if (summary.platformCounts.OTHER <= 0) delete summary.platformCounts.OTHER
  }
  const codeGroup = getCodeGroup(parsed.code)
  summary.codeCountsGrouped[codeGroup] =
    (summary.codeCountsGrouped[codeGroup] || 0) - 1
  if (summary.codeCountsGrouped[codeGroup] <= 0)
    delete summary.codeCountsGrouped[codeGroup]
  const modelDetail = summary.modelDetails[parsed.modelCode]
  if (modelDetail) {
    modelDetail.count--
    modelDetail.codeCountsGrouped[codeGroup] =
      (modelDetail.codeCountsGrouped[codeGroup] || 0) - 1
    if (modelDetail.count <= 0) delete summary.modelDetails[parsed.modelCode]
  }
  if (summary.totalParsed === 0) delete areaStats[areaNum]
}

function updateSearchIndex(deviceRow, newParsed, oldParsed) {
  if (oldParsed && oldParsed.fis) fisIndex.delete(oldParsed.fis)
  if (newParsed && newParsed.fis) fisIndex.set(newParsed.fis, deviceRow)
  if (deviceRow.skidNo) skidIndex.set(deviceRow.skidNo, deviceRow)
}

function updateDeviceParsed(deviceRow, newParsed) {
  const oldParsed = deviceRow.bodyIdParsed
  // 快速比较关键字段，无变化则跳过聚合更新
  if (
    oldParsed &&
    newParsed &&
    oldParsed.modelCode === newParsed.modelCode &&
    oldParsed.code === newParsed.code &&
    oldParsed.platformCode === newParsed.platformCode &&
    oldParsed.fis === newParsed.fis
  ) {
    deviceRow.bodyIdParsed = newParsed
    return
  }
  // 移除旧统计
  if (oldParsed && deviceRow.area) {
    decrementAreaStats(deviceRow.area, oldParsed)
  }
  deviceRow.bodyIdParsed = newParsed
  // 增加新统计
  if (newParsed && deviceRow.area) {
    incrementAreaStats(deviceRow.area, newParsed)
  }
  // 更新搜索索引
  updateSearchIndex(deviceRow, newParsed, oldParsed)
}

// ==================== 设备初始化与分组 ====================
function initializeDeviceTable() {
  deviceData.value = []
  deviceRowMap.value.clear()
  // 清空增量聚合数据
  Object.keys(areaStats).forEach((k) => delete areaStats[k])
  fisIndex.clear()
  skidIndex.clear()
  deviceParams.value.forEach((param, idx) => {
    const deviceKey = `${param.plc}_${param.tag}`
    const skidKey = param.tagSkidNo ? `${param.plc}_${param.tagSkidNo}` : null
    const deviceRow = {
      id: deviceKey,
      plc: param.plc,
      tag: param.tag,
      tagSkidNo: param.tagSkidNo,
      value: null,
      skidNo: null,
      type: param.type,
      connectionStatus: 'waiting',
      lastUpdateTime: null,
      hasData: false,
      updateCount: 0,
      timestamp: null,
      quality: null,
      source: null,
      serverTimestamp: null,
      bodyIdParsed: null,
      carName: null,
      RBindex: param.RBindex || null,
      area: param.area,
      sequence: param.sequence || null,
    }
    deviceData.value.push(deviceRow)
    deviceRowMap.value.set(deviceKey, idx)
    if (skidKey) deviceRowMap.value.set(skidKey, idx)
  })
}

function findDeviceRow(plc, tag) {
  const key = `${plc}_${tag}`
  const idx = deviceRowMap.value.get(key)
  return idx !== undefined ? { row: deviceData.value[idx], index: idx } : null
}

function groupDevicesByArea() {
  areaGroupedData.value = {}
  deviceParams.value.forEach((device) => {
    let area = Number(device.area) || 1
    if (!areaGroupedData.value[area]) areaGroupedData.value[area] = []
    areaGroupedData.value[area].push(device)
  })
  Object.values(areaGroupedData.value).forEach((arr) =>
    arr.sort((a, b) => (a.sequence || 0) - (b.sequence || 0)),
  )
}

function getAreaDevices(areaNumber) {
  return areaGroupedData.value[areaNumber] || []
}

// ======== pad-only 缩放控制 ========
const isTouchDevice = () => {
  return (
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0 ||
    'ontouchstart' in window ||
    'ontouchend' in window
  )
}

const isPadDevice = () => {
  const ua = navigator.userAgent.toLowerCase()
  const isIpad =
    ua.includes('ipad') || (ua.includes('macintosh') && isTouchDevice())
  const isTabletScreen =
    isTouchDevice() && window.innerWidth >= 600 && window.innerWidth <= 1900
  return isIpad || isTabletScreen || ua.includes('tablet')
}

const scaleStyle = computed(() => {
  if (!isPad.value) return {}
  return {
    width: `${DESIGN_WIDTH}px`,
    height: `${DESIGN_HEIGHT}px`,
    transform: `scale(${scaleRate.value})`,
    transformOrigin: 'top left',
    position: 'absolute',
    top: '0',
    left: '0',
    overflow: 'hidden',
  }
})

const updateScaleRate = () => {
  isPad.value = isPadDevice()
  if (!isPad.value) {
    scaleRate.value = 1
    return
  }
  const vp = window.visualViewport || null
  const windowWidth =
    (vp && vp.width) ||
    window.innerWidth ||
    document.documentElement.clientWidth
  const windowHeightRaw =
    (vp && vp.height) ||
    window.innerHeight ||
    document.documentElement.clientHeight
  const offsetTop = (vp && vp.offsetTop) || 0
  const windowHeight = Math.max(0, windowHeightRaw - offsetTop)
  const widthScale = windowWidth / DESIGN_WIDTH
  const heightScale = windowHeight / DESIGN_HEIGHT
  let scale = Math.min(1, widthScale, heightScale)
  scale = Math.max(0.35, scale)
  scaleRate.value = scale
}

function getAreaDevicesWithData(areaNumber) {
  const devices = getAreaDevices(areaNumber)
  return devices.map(
    (device) => findDeviceRow(device.plc, device.tag)?.row || device,
  )
}

function isDeviceSlotOccupied(row) {
  if (!row) return false
  const skidNo = row.skidNo
  const fis = row.bodyIdParsed?.fis
  return !!(
    skidNo &&
    String(skidNo).trim() !== '' &&
    skidNo !== '0' &&
    fis &&
    String(fis).trim() !== ''
  )
}

// ==================== 基于 areaStats 的 computed（替代原全量 computed） ====================
const areaBodyIdSummaries = computed(() => areaStats) // 直接引用响应式对象

const globalModelCounts = computed(() => {
  const counts = {}
  for (const summary of Object.values(areaStats)) {
    for (const [model, cnt] of Object.entries(summary.modelCounts)) {
      counts[model] = (counts[model] || 0) + cnt
    }
  }
  return counts
})

const globalPlatformTotals = computed(() => {
  const platformMap = {
    MEB: ['DM'],
    MQB: ['2N', 'IM', 'IE'],
    MLB: ['VS', 'VH', 'SS'],
    ADP: ['YM', 'XV'],
  }
  const totals = { MEB: 0, MQB: 0, MLB: 0, ADP: 0 }
  for (const [platform, models] of Object.entries(platformMap)) {
    for (const model of models) {
      totals[platform] += globalModelCounts.value[model] || 0
    }
  }
  return totals
})

const globalCodeGroupCounts = computed(() => {
  const counts = { '000': 0, 121: 0, 131: 0, 141: 0, other: 0 }
  for (const summary of Object.values(areaStats)) {
    for (const [group, cnt] of Object.entries(summary.codeCountsGrouped)) {
      counts[group] = (counts[group] || 0) + cnt
    }
  }
  return counts
})

const dashboardModelColTotals = computed(() => {
  const result = {}
  for (const model of templateModelMasterList) {
    result[model] = {}
    for (const col of dashboardColumnsConfig) {
      let total = 0
      for (const area of col.areaCodes) {
        total += areaStats[area]?.modelCounts[model] || 0
      }
      result[model][col.label] = total
    }
  }
  return result
})

const dashboardColumnTotals = computed(() => {
  const totals = {}
  for (const col of dashboardColumnsConfig) {
    let sum = 0
    for (const model of templateModelMasterList) {
      sum += dashboardModelColTotals.value[model]?.[col.label] || 0
    }
    totals[col.label] = sum
  }
  return totals
})

const grandTotal = computed(() =>
  Object.values(dashboardColumnTotals.value).reduce((a, b) => a + b, 0),
)

const areaEmptySlotMap = computed(() => {
  const map = {}
  for (const areaNum of fullAreaOrderList) {
    const devices = getAreaDevices(areaNum)
    let occupied = 0
    for (const dev of devices) {
      const row = findDeviceRow(dev.plc, dev.tag)?.row
      if (isDeviceSlotOccupied(row)) occupied++
    }
    map[areaNum] = devices.length - occupied
  }
  return map
})

const waxGroupStats = computed(() => {
  const stats = {}
  for (const [groupKey, group] of Object.entries(waxOverviewGroups)) {
    const groupStats = {
      totalOccupied: 0,
      modelCounts: {},
      emptySlots: 0,
    }
    if (groupKey === 'F09') {
      const devices = getAreaDevices(609)
      let occupied = 0
      for (const dev of devices) {
        const row = findDeviceRow(dev.plc, dev.tag)?.row
        // F09特殊逻辑：只要有雪橇号就认为有车（无论是否能解析BodyID）
        if (
          row?.skidNo &&
          String(row.skidNo).trim() !== '' &&
          row.skidNo !== '0'
        ) {
          occupied++
        }
      }
      groupStats.totalOccupied = occupied
      groupStats.emptySlots = devices.length - occupied
    } else {
      for (const area of group.areas) {
        const summary = areaStats[area]
        if (summary) {
          groupStats.totalOccupied += summary.totalParsed
          groupStats.emptySlots += areaEmptySlotMap.value[area] || 0
          for (const [model, cnt] of Object.entries(summary.modelCounts)) {
            groupStats.modelCounts[model] =
              (groupStats.modelCounts[model] || 0) + cnt
          }
        }
      }
    }
    stats[groupKey] = groupStats
  }
  return stats
})

// 辅助函数（基于 areaStats）
function getPlatformLabelWithModels(platformCode) {
  const platformMap = {
    MEB: ['DM'],
    MQB: ['2N', 'IM', 'IE'],
    MLB: ['VS', 'VH', 'SS'],
    ADP: ['YM', 'XV'],
  }
  const models = platformMap[platformCode] || []
  const modelCounts = models
    .map((model) => {
      const count = globalModelCounts.value[model] || 0
      return count > 0 ? `${model}:${count}` : null
    })
    .filter(Boolean)
  const baseLabel = `${platformCode}余量`
  return modelCounts.length
    ? `${baseLabel} (${modelCounts.join(', ')})`
    : baseLabel
}

function getPlatformTotal(platformName) {
  return globalPlatformTotals.value[platformName] || 0
}

const modelSummaryTotals = computed(() =>
  templateModelList.value.map((mc) => ({
    label: mc,
    count: globalModelCounts.value[mc] || 0,
  })),
)
const codeSummaryTotals = computed(() =>
  templateCodeList.value.map((c) => ({
    code: c,
    label: getCodeLabel(c),
    count: globalCodeGroupCounts.value[c] || 0,
  })),
)

const codeOverviewColumnConfig = [
  { key: 'L3F24', label: 'L3F24', areas: [241], split: false, parent: null },

  {
    key: 'l3f25_meb_131',
    label: '连廊MEB 131',
    areas: [251],
    split: true,
    parent: 'L3F25',
  },
  {
    key: 'l3f25_meb_other',
    label: '连廊MEB 其它',
    areas: [251],
    split: true,
    parent: 'L3F25',
  },
  {
    key: 'l3f25_mqb_131',
    label: '连廊MQB 131',
    areas: [252],
    split: true,
    parent: 'L3F25',
  },
  {
    key: 'l3f25_mqb_other',
    label: '连廊MQB 其它',
    areas: [252],
    split: true,
    parent: 'L3F25',
  },

  {
    key: '1dao_131',
    label: '1道131',
    areas: [261],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '1dao_other',
    label: '1道其它',
    areas: [261],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '2dao_131',
    label: '2道131',
    areas: [262],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '2dao_other',
    label: '2道其它',
    areas: [262],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '3dao_131',
    label: '3道131',
    areas: [263],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '3dao_other',
    label: '3道其它',
    areas: [263],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '8dao_131',
    label: '8道131',
    areas: [268],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '8dao_other',
    label: '8道其它',
    areas: [268],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '4dao_131',
    label: '4道131',
    areas: [264],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '4dao_other',
    label: '4道其它',
    areas: [264],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '5dao_131',
    label: '5道131',
    areas: [265],
    split: true,
    parent: 'L3F26',
  },
  {
    key: '5dao_other',
    label: '5道其它',
    areas: [265],
    split: true,
    parent: 'L3F26',
  },

  {
    key: '6dao_131',
    label: '6道131',
    areas: [276],
    split: true,
    parent: 'L3F27',
  },
  {
    key: '6dao_other',
    label: '6道其它',
    areas: [276],
    split: true,
    parent: 'L3F27',
  },
  {
    key: '7dao_131',
    label: '7道131',
    areas: [277],
    split: true,
    parent: 'L3F27',
  },
  {
    key: '7dao_other',
    label: '7道其它',
    areas: [277],
    split: true,
    parent: 'L3F27',
  },

  {
    key: 'l3f28_131',
    label: 'L3F28 131',
    areas: [280],
    split: true,
    parent: null,
  },
  {
    key: 'l3f28_other',
    label: 'L3F28 其它',
    areas: [280],
    split: true,
    parent: null,
  },

  {
    key: 'f30',
    label: 'F30',
    areas: [300, 301, 302, 303, 304],
    split: false,
    parent: null,
  },
  {
    key: 'f31',
    label: 'F31',
    areas: [310, 311, 312, 313, 314, 315, 316, 317],
    split: false,
    parent: null,
  },
]

const codeOverviewColumnList = computed(() => {
  return codeOverviewColumnConfig.map((col) => ({
    key: col.key,
    label: col.label,
  }))
})

// codeOverviewRawCounts 计算属性 - 修复版
const codeOverviewRawCounts = computed(() => {
  // 只需要显示的5个车型代码
  const targetModels = ['IM', 'VS', 'VH', 'XV', 'DM']
  const result = {}

  // 初始化结果对象
  for (const modelCode of targetModels) {
    result[modelCode] = {}
    for (const col of codeOverviewColumnConfig) {
      result[modelCode][col.key] = 0
    }
  }

  // ========== 调试信息 ==========
  console.group('🔍 Code总览数据调试')
  console.log('deviceData 总数量:', deviceData.value.length)

  const devicesWithParsed = deviceData.value.filter((row) => row.bodyIdParsed)
  console.log('有BodyId解析的设备数量:', devicesWithParsed.length)

  const modelCounts = {}
  for (const row of deviceData.value) {
    const parsed = row.bodyIdParsed
    if (parsed && parsed.modelCode) {
      modelCounts[parsed.modelCode] = (modelCounts[parsed.modelCode] || 0) + 1
    }
  }
  console.log('各车型数量统计:', modelCounts)
  console.log('目标车型:', targetModels)
  // ========== 调试信息结束 ==========

  for (const row of deviceData.value) {
    const parsed = row.bodyIdParsed
    if (!parsed) continue

    const modelCode = parsed.modelCode
    if (!modelCode || !targetModels.includes(modelCode)) continue

    // 关键修复：确保 area 是数字类型
    const areaRaw = row.area
    const area = Number(areaRaw)
    const deviceCode = parsed.code || ''

    console.log(
      `匹配到目标车型: ${modelCode}, area原始值=${areaRaw}, 转换后=${area}, code=${deviceCode}`,
    )

    let matched = false
    for (const col of codeOverviewColumnConfig) {
      // 修复：使用 Number() 转换后比较
      const areaMatch = col.areas.some((a) => Number(a) === area)
      if (!areaMatch) continue

      if (!col.split) {
        matched = true
        result[modelCode][col.key] += 1
        console.log(`  匹配列: ${col.key}, 新值=${result[modelCode][col.key]}`)
        break
      }

      //zzz
      if (deviceCode === '131' && col.key.endsWith('_131')) {
        matched = true
        result[modelCode][col.key] += 1
        console.log(
          `  匹配131列: ${col.key}, 新值=${result[modelCode][col.key]}`,
        )
        break
      }
      if (deviceCode && deviceCode !== '131' && col.key.endsWith('_other')) {
        matched = true
        result[modelCode][col.key] += 1
        console.log(
          `  匹配other列: ${col.key}, 新值=${result[modelCode][col.key]}`,
        )
        break
      }
      //zzz
      // 当前列 area 匹配但 code 分类不匹配，继续检查该 area 的下一个列
    }
    if (!matched) {
      console.log(`  未匹配到区域配置! area=${area}`)
    }
  }

  console.log('最终统计结果:', JSON.parse(JSON.stringify(result)))
  console.groupEnd()

  return result
})

// codeOverviewRows 计算属性 - 分别统计主色、Other和总和
const codeOverviewRows = computed(() => {
  const targetModels = ['IM', 'VS', 'VH', 'XV', 'DM']
  const modelDisplayNames = {
    IM: 'Pro (IM)',
    VS: 'A5L (VS)',
    VH: 'A5L (VH)',
    XV: 'E5 (XV)',
    DM: 'CMP21 (DM)',
  }

  // 主色字段（131）
  const mainColorFields = [
    'l3f25_meb_131',
    'l3f25_mqb_131',
    '1dao_131',
    '2dao_131',
    '3dao_131',
    '8dao_131',
    '4dao_131',
    '5dao_131',
    '6dao_131',
    '7dao_131',
  ]

  // 非主色字段（other）- Code ≠ 131
  const otherFields = [
    'l3f25_meb_other',
    'l3f25_mqb_other',
    '1dao_other',
    '2dao_other',
    '3dao_other',
    '8dao_other',
    '4dao_other',
    '5dao_other',
    '6dao_other',
    '7dao_other',
  ]

  // 特殊字段（F24、F30、F31）- 现在计入主色合计
  const specialFields = ['L3F24', 'f30', 'f31']

  return targetModels.map((modelCode) => {
    const rowCounts = codeOverviewRawCounts.value[modelCode] || {}
    const row = {
      modelLabel:
        modelDisplayNames[modelCode] ||
        getCarTypeName(modelCode) + ` (${modelCode})`,
      modelCode,
      mainColorTotal: 0,
      otherTotal: 0,
      specialTotal: 0,
      total: 0,
    }

    // 获取各字段值
    for (const col of codeOverviewColumnConfig) {
      row[col.key] = rowCounts[col.key] || 0
    }

    // 统计主色合计（包含 F24、F30、F31）
    const mainFromFields = mainColorFields.reduce(
      (sum, field) => sum + (row[field] || 0),
      0,
    )
    const specialTotal = specialFields.reduce(
      (sum, field) => sum + (row[field] || 0),
      0,
    )
    row.mainColorTotal = mainFromFields + specialTotal

    // 统计非主色合计
    row.otherTotal = otherFields.reduce(
      (sum, field) => sum + (row[field] || 0),
      0,
    )

    // 特殊字段合计（现在计入主色，这里保留为0或可删除）
    row.specialTotal = 0

    // 总计
    row.total = row.mainColorTotal + row.otherTotal

    return row
  })
})

// 合计行计算属性（新增）
const totalFooter = computed(() => {
  const targetModels = ['IM', 'VS', 'VH', 'XV', 'DM']
  const totals = {
    L3F24: 0,
    l3f25_meb_131: 0,
    l3f25_meb_other: 0,
    l3f25_mqb_131: 0,
    l3f25_mqb_other: 0,
    '1dao_131': 0,
    '1dao_other': 0,
    '2dao_131': 0,
    '2dao_other': 0,
    '3dao_131': 0,
    '3dao_other': 0,
    '8dao_131': 0,
    '8dao_other': 0,
    '4dao_131': 0,
    '4dao_other': 0,
    '5dao_131': 0,
    '5dao_other': 0,
    '6dao_131': 0,
    '6dao_other': 0,
    '7dao_131': 0,
    '7dao_other': 0,
    f30: 0,
    f31: 0,
    mainColorTotal: 0,
    otherTotal: 0,
    grandTotal: 0,
  }

  // 先累加各字段
  for (const modelCode of targetModels) {
    const rowCounts = codeOverviewRawCounts.value[modelCode] || {}
    for (const key of Object.keys(totals)) {
      if (
        key !== 'mainColorTotal' &&
        key !== 'otherTotal' &&
        key !== 'grandTotal'
      ) {
        totals[key] += rowCounts[key] || 0
      }
    }
  }

  // 计算主色合计（包含 F24、F30、F31）
  const mainFields = [
    'l3f25_meb_131',
    'l3f25_mqb_131',
    '1dao_131',
    '2dao_131',
    '3dao_131',
    '8dao_131',
    '4dao_131',
    '5dao_131',
    '6dao_131',
    '7dao_131',
  ]
  const specialFields = ['L3F24', 'f30', 'f31']

  totals.mainColorTotal =
    mainFields.reduce((sum, field) => sum + (totals[field] || 0), 0) +
    specialFields.reduce((sum, field) => sum + (totals[field] || 0), 0)

  // 计算非主色合计
  const otherFields = [
    'l3f25_meb_other',
    'l3f25_mqb_other',
    '1dao_other',
    '2dao_other',
    '3dao_other',
    '8dao_other',
    '4dao_other',
    '5dao_other',
    '6dao_other',
    '7dao_other',
  ]
  totals.otherTotal = otherFields.reduce(
    (sum, field) => sum + (totals[field] || 0),
    0,
  )

  // 总计
  totals.grandTotal = totals.mainColorTotal + totals.otherTotal

  return totals
})

// codeOverviewSummaryCards 计算属性 - 按区域分组显示主色和非主色数量
const codeOverviewSummaryCards = computed(() => {
  const targetModels = ['IM', 'VS', 'VH', 'XV', 'DM']

  // 定义各区域组
  const areaGroups = {
    L3F25: {
      label: 'L3F25',
      mainColorFields: ['l3f25_meb_131', 'l3f25_mqb_131'],
      otherFields: ['l3f25_meb_other', 'l3f25_mqb_other'],
    },
    L3F26: {
      label: 'L3F26',
      mainColorFields: [
        '1dao_131',
        '2dao_131',
        '3dao_131',
        '8dao_131',
        '4dao_131',
        '5dao_131',
      ],
      otherFields: [
        '1dao_other',
        '2dao_other',
        '3dao_other',
        '8dao_other',
        '4dao_other',
        '5dao_other',
      ],
    },
    L3F27: {
      label: 'L3F27',
      mainColorFields: ['6dao_131', '7dao_131'],
      otherFields: ['6dao_other', '7dao_other'],
    },
    F30: {
      label: 'F30',
      mainColorFields: ['f30'],
      otherFields: [],
      isSingle: true,
    },
    F31: {
      label: 'F31',
      mainColorFields: ['f31'],
      otherFields: [],
      isSingle: true,
    },
  }

  // 计算每个区域组的主色和非主色数量
  const results = []

  for (const [key, group] of Object.entries(areaGroups)) {
    let mainColorTotal = 0
    let otherTotal = 0

    for (const modelCode of targetModels) {
      const rowCounts = codeOverviewRawCounts.value[modelCode] || {}

      // 统计主色数量
      for (const field of group.mainColorFields) {
        mainColorTotal += rowCounts[field] || 0
      }

      // 统计非主色数量
      for (const field of group.otherFields) {
        otherTotal += rowCounts[field] || 0
      }
    }

    results.push({
      label: group.label,
      mainColor: mainColorTotal,
      other: otherTotal,
      isSingle: group.isSingle || false,
    })
  }

  return results
})

function getAreaTotalParsed(areaNum) {
  return areaStats[areaNum]?.totalParsed || 0
}
function getAreaPlatformCount(areaNum, platformCode) {
  return areaStats[areaNum]?.platformCounts[platformCode] || 0
}
function getAreaModelCodeCount(areaNum, modelCode, codeGroup) {
  return (
    areaStats[areaNum]?.modelDetails[modelCode]?.codeCountsGrouped[codeGroup] ||
    0
  )
}
function getAreaModelRowTotal(areaNum, modelCode) {
  return areaStats[areaNum]?.modelDetails[modelCode]?.count || 0
}
function getAreaCodeColumnTotal(areaNum, code) {
  return areaStats[areaNum]?.codeCountsGrouped[code] || 0
}

function getDashboardCellValue(modelCode, col) {
  return dashboardModelColTotals.value[modelCode]?.[col.label] || 0
}
function getModelTotalAcrossColumns(modelCode) {
  let total = 0
  for (const col of dashboardColumnsConfig)
    total += dashboardModelColTotals.value[modelCode]?.[col.label] || 0
  return total
}
function getDashboardPlatformTotal(platformName) {
  const platformMap = {
    MEB: ['DM'],
    MQB: ['2N', 'IM', 'IE'],
    MLB: ['VS', 'VH', 'SS'],
    ADP: ['YM', 'XV'],
  }
  let sum = 0
  for (const model of platformMap[platformName] || [])
    sum += getModelTotalAcrossColumns(model)
  return sum
}
function getColumnTotal(col) {
  return dashboardColumnTotals.value[col.label] || 0
}
function getDashboardEmptySlots(col) {
  let total = 0
  for (const area of col.areaCodes) total += areaEmptySlotMap.value[area] || 0
  return total
}
const totalEmptySlots = computed(() => {
  let total = 0
  for (const col of dashboardColumnsConfig) total += getDashboardEmptySlots(col)
  return total
})

function getWaxGroupModelCount(groupKey, modelCode) {
  if (groupKey === 'F09') return 0 // F09 无法读取 bodyId，无法按车型统计

  const group = waxOverviewGroups[groupKey]
  if (!group) return 0

  let total = 0
  for (const area of group.areas) {
    total += getAreaModelRowTotal(area, modelCode)
  }
  return total
}

function getWaxGroupTotal(groupKey) {
  return waxGroupStats.value[groupKey]?.totalOccupied || 0
}
function getWaxAllModelTotal(modelCode) {
  let total = 0
  for (const groupKey of Object.keys(waxOverviewGroups))
    total += getWaxGroupModelCount(groupKey, modelCode)
  return total
}
function getWaxGroupEmptySlots(groupKey) {
  return waxGroupStats.value[groupKey]?.emptySlots || 0
}
const waxOverviewGrandTotal = computed(() => {
  let total = 0

  // 计算非F09组（按车型统计）
  for (const modelCode of templateModelMasterList) {
    for (const groupKey of Object.keys(waxOverviewGroups)) {
      if (groupKey !== 'F09') {
        total += getWaxGroupModelCount(groupKey, modelCode)
      }
    }
  }

  // 加上F09组（按雪橇号统计）
  total += waxGroupStats.value['F09']?.totalOccupied || 0

  return total
})
const waxOverviewTotalEmptySlots = computed(() => {
  let total = 0
  for (const groupKey of Object.keys(waxOverviewGroups))
    total += getWaxGroupEmptySlots(groupKey)
  return total
})
const waxOverviewTotalDevices = computed(() => {
  let total = 0
  for (const groupKey of Object.keys(waxOverviewGroups)) {
    for (const area of waxOverviewGroups[groupKey].areas)
      total += getAreaDevices(area).length
  }
  return total
})

function getRowClass(platformName, modelIndex) {
  if (platformName === 'MQB')
    return modelIndex === 0
      ? 'mqb-row-first'
      : modelIndex === 1
        ? 'mqb-row-second'
        : 'mqb-row-third'
  if (platformName === 'MLB')
    return modelIndex === 0
      ? 'mlb-row-first'
      : modelIndex === 1
        ? 'mlb-row-second'
        : 'mlb-row-third'
  if (platformName === 'ADP')
    return modelIndex === 0 ? 'adp-row-first' : 'adp-row-second'
  return 'meb-row'
}
function getAreaDeviceRowClass(device) {
  // 检查是否有滚床编号（RBindex）
  const hasRBindex = device?.RBindex && String(device.RBindex).trim() !== ''

  // 没有滚床编号：显示灰色
  if (!hasRBindex) {
    return 'area-device-no-data'
  }

  // 有滚床编号：尝试获取车型
  const modelCode = device?.bodyIdParsed?.modelCode
  if (modelCode) {
    return 'area-device-model-' + getModelColorIndex(modelCode)
  }

  // 有滚床编号但无车型数据：使用浅灰色（区别于深灰色）
  return 'area-device-has-rb-no-model'
}

const connectionStatusText = computed(() =>
  connectionStatus.value === 'connected'
    ? '已连接'
    : connectionStatus.value === 'connecting'
      ? '连接中...'
      : '未连接',
)
const deviceConnectionStats = computed(() => {
  const total = deviceData.value.length
  const connected = deviceData.value.filter(
    (device) => device.connectionStatus === 'online',
  ).length
  const disconnected = total - connected
  return { total, connected, disconnected }
})
const disconnectedDevices = computed(() => {
  return deviceData.value
    .filter((device) => device.connectionStatus !== 'online')
    .map((device) => ({
      plc: device.plc,
      tag: device.tag,
      area: device.area,
      areaName: areaLabelMap[device.area] || `区域${device.area}`,
      connectionStatus: device.connectionStatus,
      lastUpdateTime: device.lastUpdateTime,
      rbIndex: device.RBindex || '-',
    }))
})
const areaKeys = computed(() =>
  Object.keys(areaGroupedData.value)
    .map((k) => Number(k))
    .filter((k) => !isNaN(k))
    .sort((a, b) => a - b),
)
const sortedAreaKeys = computed(() => [...areaKeys.value].sort((a, b) => a - b))

// ==================== WebSocket 逻辑（优化订阅速度） ====================
let heartbeatTimer = null
let durationTimer = null

function startHeartbeat() {
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  heartbeatTimer = setInterval(() => {
    if (socket.value && socket.value.readyState === WebSocket.OPEN) {
      const heartbeatMsg = JSON.stringify({ type: 'info', info: 'alive' })
      socket.value.send(heartbeatMsg)
      heartbeatCount.value++
      console.log('发送心跳保活信号:', heartbeatCount.value)
    } else {
      clearInterval(heartbeatTimer)
    }
  }, 30000) // 优化：心跳间隔延长到30秒
}

function startDurationTimer() {
  if (durationTimer) clearInterval(durationTimer)
  durationTimer = setInterval(() => {
    if (connectionStartTime.value) {
      const duration = new Date() - connectionStartTime.value
      connectionDuration.value = formatDuration(duration)
    }
  }, 1000)
}

function stopDurationTimer() {
  if (durationTimer) {
    clearInterval(durationTimer)
    durationTimer = null
  }
  connectionDuration.value = '00:00:00'
}

function sendDeviceSubscription(param) {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    const subscriptionRequest = {
      id: param.id || '',
      type: param.type || 'advise',
      plc: param.plc,
      tag: param.tag,
    }
    socket.value.send(JSON.stringify(subscriptionRequest))
    if (param.tagSkidNo) {
      const skidSubscription = {
        id: param.id || '',
        type: param.type || 'advise',
        plc: param.plc,
        tag: param.tagSkidNo,
      }
      socket.value.send(JSON.stringify(skidSubscription))
    }
  }
}

function onSocketOpen() {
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
  // 优化：批量发送订阅，间隔从100ms减少到10ms，加速订阅
  deviceParams.value.forEach((param, idx) => {
    setTimeout(() => sendDeviceSubscription(param), idx * 10)
  })
  startHeartbeat()
}

function onSocketMessage(event) {
  messageCount.value++
  try {
    const data = JSON.parse(event.data)
    if (data.tag && data.tag.includes('.')) {
      const tagParts = data.tag.split('.')
      const extractedPlc = tagParts[0]
      const extractedTag = '.' + tagParts.slice(1).join('.')
      const deviceResult = findDeviceRow(extractedPlc, extractedTag)
      if (deviceResult) {
        const { row } = deviceResult
        const currentTime = new Date()
        if (row.tag === extractedTag) {
          const newValue = data.value || 'N/A'
          if (row.value !== newValue) {
            row.value = newValue
            const newParsed = parseBodyIdString(row.value)
            updateDeviceParsed(row, newParsed)
          }
          row.lastUpdateTime = currentTime
          row.connectionStatus = 'online'
          row.updateCount++
          row.quality = data.quality || null
          row.source = data.source || null
          row.serverTimestamp = data.ts || null
          if (!row.hasData) {
            row.hasData = true
            row.timestamp = currentTime
          }
        } else if (row.tagSkidNo === extractedTag) {
          const newSkidNo = data.value || null
          if (row.skidNo !== newSkidNo) {
            row.skidNo = newSkidNo
            // 更新搜索索引（雪橇号变化）
            updateSearchIndex(row, row.bodyIdParsed, row.bodyIdParsed)
          }
          row.lastUpdateTime = currentTime
          row.connectionStatus = 'online'
          row.updateCount++
        }
      } else {
        console.warn(
          `收到未配置的设备数据 - PLC: ${extractedPlc}, Tag: ${extractedTag}`,
        )
      }
    } else {
      console.error('服务器返回的数据格式异常:', data)
    }
  } catch (error) {
    console.error('数据解析失败:', error)
  }
}

function onSocketClose(event) {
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

function onSocketError(error) {
  console.error('WebSocket发生错误:', error)
  connectionStatus.value = 'disconnected'
  tableLoading.value = false
  ElMessage.error('WebSocket连接发生错误')
}

function connectWebSocket() {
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

function disconnectWebSocket() {
  if (socket.value) {
    socket.value.close()
    socket.value = null
  }
  connectionStatus.value = 'disconnected'
  stopDurationTimer()
  ElMessage.info('已断开WebSocket连接')
}

// ==================== UI 交互函数（搜索优化） ====================
function clearData() {
  deviceData.value.forEach((row) => {
    // 从聚合和索引中移除
    if (row.bodyIdParsed && row.area)
      decrementAreaStats(row.area, row.bodyIdParsed)
    if (row.bodyIdParsed?.fis) fisIndex.delete(row.bodyIdParsed.fis)
    if (row.skidNo) skidIndex.delete(row.skidNo)
    row.value = null
    row.skidNo = null
    row.connectionStatus = 'waiting'
    row.lastUpdateTime = null
    row.hasData = false
    row.updateCount = 0
    row.timestamp = null
    row.quality = null
    row.source = null
    row.serverTimestamp = null
    row.bodyIdParsed = null
    row.carName = null
  })
  messageCount.value = 0
  ElMessage.success('数据已清空，设备状态已重置')
}

function refreshData() {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
    deviceParams.value.forEach((param, index) => {
      setTimeout(() => sendDeviceSubscription(param), index * 10)
    })
    ElMessage.success('已重新发送订阅请求')
  } else {
    ElMessage.warning('请先连接WebSocket服务器')
  }
}

function toggleThumbnailPanel() {
  showThumbnailPanel.value = !showThumbnailPanel.value
  ElMessage.info(`概览: ${showThumbnailPanel.value ? '显示' : '隐藏'}`)
}

function scrollToArea(areaNumber) {
  const targetElement = document.querySelector(
    `.area-card-wrapper[data-area="${areaNumber}"]`,
  )
  if (targetElement) {
    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
    targetElement.classList.add('area-highlight-flash')
    setTimeout(
      () => targetElement.classList.remove('area-highlight-flash'),
      2500,
    )
  } else {
    ElMessage.warning(`未找到区域${areaNumber}`)
  }
}

function showAreaDiagram() {
  showAreaDiagramDialog.value = true
  ElMessage.success('8区域布局示意图已打开')
}

function onImageLoad() {
  console.log('布局示意图加载成功')
}
function onImageError() {
  console.log('布局示意图加载失败')
  ElMessage.warning('布局示意图加载失败，请检查图片文件')
}

// 优化后的搜索函数（使用索引）
function searchVehicle() {
  if (!searchQuery.value.trim()) {
    ElMessage.warning('请输入FIS号或雪橇号')
    return
  }
  searchLoading.value = true
  searchResults.value = []
  showSearchResults.value = false
  const query = searchQuery.value.trim().toUpperCase()
  let matchedRows = []
  // 精确匹配优先
  if (fisIndex.has(query)) {
    matchedRows = [fisIndex.get(query)]
  } else if (skidIndex.has(query)) {
    matchedRows = [skidIndex.get(query)]
  } else {
    // 模糊匹配：遍历索引 keys
    matchedRows = Array.from(fisIndex.entries())
      .filter(([fis]) => fis.includes(query))
      .map(([, row]) => row)
    if (matchedRows.length === 0) {
      matchedRows = Array.from(skidIndex.entries())
        .filter(([skid]) => skid.includes(query))
        .map(([, row]) => row)
    }
  }
  const results = matchedRows.map((device) => {
    const areaName = areaLabelMap[device.area] || `区域${device.area}`
    return {
      fis: device.bodyIdParsed?.fis || '-',
      skidNo: device.skidNo || '-',
      area: device.area,
      areaName: areaName,
      plc: device.plc,
      tag: device.tag,
      modelCode: device.bodyIdParsed?.modelCode || '-',
      platformCode: device.bodyIdParsed?.platformCode || '-',
      colorCode: device.bodyIdParsed?.colorCode || '-',
      rbIndex: device.RBindex || '-',
    }
  })
  searchResults.value = results
  showSearchResults.value = true
  searchLoading.value = false
  if (results.length === 0) {
    ElMessage.info('未找到匹配的车辆信息')
  } else {
    ElMessage.success(`找到 ${results.length} 条匹配记录`)
  }
}

function clearSearch() {
  searchQuery.value = ''
  searchResults.value = []
  showSearchResults.value = false
}

function handleBatchSearchFile(file) {
  batchSearchFile.value = file
  return false
}

function batchSearchVehicles() {
  if (!batchSearchFile.value) {
    ElMessage.warning('请先选择要上传的表格文件')
    return
  }
  const file = batchSearchFile.value
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet)
      const searchTerms = jsonData
        .map((row) => {
          const fis =
            row.FIS号 || row.FIS || row['FIS No'] || row.fis || row.BODYID
          const skidNo =
            row.雪橇号 || row.雪橇 || row['Skid No'] || row.SKIDID || row.skid
          return {
            fis: fis?.toString().toUpperCase(),
            skidNo: skidNo?.toString().toUpperCase(),
          }
        })
        .filter((item) => item.fis || item.skidNo)
      if (searchTerms.length === 0) {
        ElMessage.warning('表格中未找到有效的FIS号或雪橇号数据')
        return
      }
      const results = []
      searchTerms.forEach((term) => {
        let matchedRows = []
        if (term.fis && fisIndex.has(term.fis))
          matchedRows = [fisIndex.get(term.fis)]
        else if (term.skidNo && skidIndex.has(term.skidNo))
          matchedRows = [skidIndex.get(term.skidNo)]
        else {
          if (term.fis)
            matchedRows = Array.from(fisIndex.entries())
              .filter(([fis]) => fis.includes(term.fis))
              .map(([, row]) => row)
          if (matchedRows.length === 0 && term.skidNo)
            matchedRows = Array.from(skidIndex.entries())
              .filter(([skid]) => skid.includes(term.skidNo))
              .map(([, row]) => row)
        }
        if (matchedRows.length > 0) {
          matchedRows.forEach((device) => {
            const areaName = areaLabelMap[device.area] || `区域${device.area}`
            results.push({
              searchTerm: term.fis || term.skidNo,
              fis: device.bodyIdParsed?.fis || '-',
              skidNo: device.skidNo || '-',
              area: device.area,
              areaName: areaName,
              plc: device.plc,
              tag: device.tag,
              modelCode: device.bodyIdParsed?.modelCode || '-',
              platformCode: device.bodyIdParsed?.platformCode || '-',
              colorCode: device.bodyIdParsed?.colorCode || '-',
              rbIndex: device.RBindex || '-',
            })
          })
        } else {
          results.push({
            searchTerm: term.fis || term.skidNo,
            fis: '-',
            skidNo: '-',
            area: '-',
            areaName: '未找到',
            plc: '-',
            tag: '-',
            modelCode: '-',
            platformCode: '-',
            colorCode: '-',
            rbIndex: '-',
          })
        }
      })
      batchSearchResults.value = results
      showBatchSearchResults.value = true
      ElMessage.success(
        `批量搜索完成，共处理 ${searchTerms.length} 条记录，找到 ${results.filter((r) => r.area !== '-').length} 条匹配结果`,
      )
    } catch (error) {
      console.error('解析表格文件失败:', error)
      ElMessage.error('解析表格文件失败，请检查文件格式')
    }
  }
  reader.readAsArrayBuffer(file.raw)
}

function clearBatchSearch() {
  batchSearchFile.value = null
  batchSearchResults.value = []
  showBatchSearchResults.value = false
}

function showDisconnectedDevices() {
  showDisconnectedDevicesDialog.value = true
}
function hideDisconnectedDevices() {
  showDisconnectedDevicesDialog.value = false
}
function toggleSearchSection() {
  showSearchSection.value = !showSearchSection.value
}

// 列宽配置
function saveColumnWidths() {
  const widths = dashboardColumnsConfig.map((col) => ({
    label: col.label,
    width: col.width,
  }))
  localStorage.setItem('dashboardColumnWidths', JSON.stringify(widths))
  ElMessage.success('列宽配置已保存')
}
function resetColumnWidths() {
  const defaultWidths = [
    { label: 'L3F24', width: 120 },
    { label: '251', width: 120 },
    { label: '252', width: 120 },
    { label: '1道', width: 100 },
    { label: '2道', width: 100 },
    { label: '3道', width: 100 },
    { label: '8道', width: 100 },
    { label: '4道', width: 100 },
    { label: '5道', width: 100 },
    { label: '6道', width: 100 },
    { label: '7道', width: 100 },
    { label: 'L3F28', width: 120 },
    { label: 'L3F30', width: 120 },
    { label: 'L3F31', width: 120 },
  ]
  defaultWidths.forEach((defaultConfig, index) => {
    if (dashboardColumnsConfig[index])
      dashboardColumnsConfig[index].width = defaultConfig.width
  })
  localStorage.removeItem('dashboardColumnWidths')
  ElMessage.success('列宽已重置为默认值')
}
function loadColumnWidths() {
  const saved = localStorage.getItem('dashboardColumnWidths')
  if (saved) {
    try {
      const widths = JSON.parse(saved)
      widths.forEach((savedConfig) => {
        const col = dashboardColumnsConfig.find(
          (c) => c.label === savedConfig.label,
        )
        if (col) col.width = savedConfig.width
      })
    } catch (e) {
      console.warn('加载列宽配置失败:', e)
    }
  }
}

// 查询表格逻辑
const queryTableData = ref([])
function initQueryTable() {
  return Array(10)
    .fill()
    .map(() => ({
      code: '',
      model: '',
      l3f24: 0,
      l3f251: 0,
      l3f252: 0,
      l3f26: 0,
      l3f27: 0,
      l3f28: 0,
      l3f30: 0,
      l3f31: 0,
      total: 0,
    }))
}
function loadQueryTableFromStorage() {
  const saved = localStorage.getItem('waxQueryTable')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length === 10) {
        queryTableData.value = parsed.map((row) => ({
          code: row.code || '',
          model: row.model || '',
          l3f24: 0,
          l3f251: 0,
          l3f252: 0,
          l3f26: 0,
          l3f27: 0,
          l3f28: 0,
          l3f30: 0,
          l3f31: 0,
          total: 0,
        }))
        updateQueryTableCounts()
        return
      }
    } catch (e) {
      console.warn('加载查询表格失败', e)
    }
  }
  queryTableData.value = initQueryTable()
}
function saveQueryTableToStorage() {
  const toSave = queryTableData.value.map((row) => ({
    code: row.code,
    model: row.model,
  }))
  localStorage.setItem('waxQueryTable', JSON.stringify(toSave))
  ElMessage.success('表格内容已保存')
}
function onQueryInputChange() {
  updateQueryTableCounts()
  const toSave = queryTableData.value.map((row) => ({
    code: row.code,
    model: row.model,
  }))
  localStorage.setItem('waxQueryTable', JSON.stringify(toSave))
}

// ✅ 在这里添加 queryTotal 定义（在 updateQueryTableCounts 之前）
const queryTotal = computed(() => {
  let l3f24 = 0,
    l3f251 = 0,
    l3f252 = 0,
    l3f26 = 0,
    l3f27 = 0,
    l3f28 = 0,
    l3f30 = 0,
    l3f31 = 0
  if (queryTableData.value && queryTableData.value.length) {
    queryTableData.value.forEach((row) => {
      l3f24 += row.l3f24 || 0
      l3f251 += row.l3f251 || 0
      l3f252 += row.l3f252 || 0
      l3f26 += row.l3f26 || 0
      l3f27 += row.l3f27 || 0
      l3f28 += row.l3f28 || 0
      l3f30 += row.l3f30 || 0
      l3f31 += row.l3f31 || 0
    })
  }
  return {
    l3f24,
    l3f251,
    l3f252,
    l3f26,
    l3f27,
    l3f28,
    l3f30,
    l3f31,
    total: l3f24 + l3f251 + l3f252 + l3f26 + l3f27 + l3f28 + l3f30 + l3f31,
  }
})

function updateQueryTableCounts() {
  const areaGroups = {
    l3f24: [241],
    l3f251: [251],
    l3f252: [252],
    l3f26: [261, 262, 263, 268, 264, 265],
    l3f27: [276, 277],
    l3f28: [280],
    l3f30: [300, 301, 302, 303, 304],
    l3f31: [310, 311, 312, 313, 314, 315, 316, 317],
  }

  queryTableData.value.forEach((row) => {
    const codeInput = row.code.trim().toUpperCase()
    const modelInput = row.model.trim().toUpperCase()
    let l3f24 = 0,
      l3f251 = 0,
      l3f252 = 0,
      l3f26 = 0,
      l3f27 = 0,
      l3f28 = 0,
      l3f30 = 0,
      l3f31 = 0
    if (codeInput || modelInput) {
      deviceData.value.forEach((device) => {
        const parsed = device.bodyIdParsed
        if (!parsed || !parsed.modelCode) return
        const deviceCode = parsed.code || ''
        const deviceModel = parsed.modelCode.toUpperCase()
        const area = device.area
        let codeMatch = true,
          modelMatch = true
        if (codeInput) codeMatch = deviceCode === codeInput
        if (modelInput) modelMatch = deviceModel === modelInput
        if (codeMatch && modelMatch) {
          if (areaGroups.l3f24.includes(area)) l3f24++
          else if (areaGroups.l3f251.includes(area)) l3f251++
          else if (areaGroups.l3f252.includes(area)) l3f252++
          else if (areaGroups.l3f26.includes(area)) l3f26++
          else if (areaGroups.l3f27.includes(area)) l3f27++
          else if (areaGroups.l3f28.includes(area)) l3f28++
          else if (areaGroups.l3f30.includes(area)) l3f30++
          else if (areaGroups.l3f31.includes(area)) l3f31++
        }
      })
    }
    row.l3f24 = l3f24
    row.l3f251 = l3f251
    row.l3f252 = l3f252
    row.l3f26 = l3f26
    row.l3f27 = l3f27
    row.l3f28 = l3f28
    row.l3f30 = l3f30
    row.l3f31 = l3f31
    row.total = l3f24 + l3f251 + l3f252 + l3f26 + l3f27 + l3f28 + l3f30 + l3f31
  })
}

function clearQueryTable() {
  queryTableData.value = initQueryTable()
  localStorage.removeItem('waxQueryTable')
  ElMessage.success('表格已清空')
}
function getCellStyle({ row, column }) {
  const label = column.label
  if (
    (label === 'L3F24' && row.l3f24 > 0) ||
    (label === '251' && row.l3f251 > 0) ||
    (label === '252' && row.l3f252 > 0) ||
    (label === 'L3F26' && row.l3f26 > 0) ||
    (label === 'L3F27' && row.l3f27 > 0) ||
    (label === 'L3F28' && row.l3f28 > 0) ||
    (label === 'L3F30' && row.l3f30 > 0) ||
    (label === 'L3F31' && row.l3f31 > 0)
  ) {
    return { backgroundColor: '#fff7e6', fontWeight: '600', color: '#fa8c16' }
  }
  if (label === '合计' && row.total > 0)
    return { backgroundColor: '#fff2f0', fontWeight: '700', color: '#ff4d4f' }
  return {}
}
// 获取卡片背景色类名
function getCardBgClass(index) {
  const bgClasses = [
    'card-bg-purple', // L3F25
    'card-bg-blue', // L3F26
    'card-bg-green', // L3F27
    'card-bg-orange', // F30
    'card-bg-pink', // F31
  ]
  return bgClasses[index % bgClasses.length]
}
// 获取 Code 单元格样式类名
function getCodeCellClass(value, is131) {
  const baseClass = value !== 0 ? 'non-zero-highlight' : ''
  const codeTypeClass = is131 ? 'code-131-data' : 'code-other-data'
  return [baseClass, codeTypeClass].filter(Boolean).join(' ')
}

// 监听
watch(
  deviceData,
  () => {
    if (currentPage.value === 'search') updateQueryTableCounts()
  },
  { deep: true },
)
watch(currentPage, (newPage) => {
  if (newPage === 'search') updateQueryTableCounts()
  nextTick(() => {
    const cardBody = document.querySelector('.data-card .el-card__body')
    if (cardBody)
      cardBody.style.overflow = newPage === 'search' ? 'visible' : ''
  })
})

// 键盘快捷键
function handleKeydown(event) {
  if (event.ctrlKey && event.key.toLowerCase() === 'm') {
    event.preventDefault()
    showControlPanel.value = !showControlPanel.value
    ElMessage.info(
      `UI切换: ${showControlPanel.value ? '显示' : '隐藏'}详细面板`,
    )
  }
}

// 生命周期
onMounted(() => {
  initializeDeviceTable()
  groupDevicesByArea()
  loadColumnWidths()
  loadQueryTableFromStorage()
  document.addEventListener('keydown', handleKeydown)
  setTimeout(() => connectWebSocket(), 1000)
})
onUnmounted(() => {
  if (socket.value) socket.value.close()
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  if (durationTimer) clearInterval(durationTimer)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* ==================== 基础样式 ==================== */
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.system-header {
  background: linear-gradient(135deg, #273746 0%, #764ba2 100%);
  color: white;
  height: 50px;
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

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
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
  display: flex;
  gap: 8px;
  align-items: center;
}

.device-stats-tag {
  margin-left: 8px;
}

.main-container {
  flex: 1;
  padding: 5px;
  gap: 2px;
}

.control-panel {
  background: transparent;
  transition:
    width 0.3s ease,
    opacity 0.3s ease;
  overflow: hidden;
}

.control-card {
  height: fit-content;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.data-card {
  height: calc(100vh - 75px);
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e4e7ed;
}

.data-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 3px 8px 8px 8px;
  overflow: hidden;
  min-height: 0;
}

.data-card .el-card__header {
  padding: 8px 12px;
  min-height: 35px;
  flex-shrink: 0;
  border-bottom: 1px solid #e4e7ed;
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
  color: #165dff;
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

.data-dashboard {
  margin-bottom: 10px;
  padding: 0 4px;
}

.page-switcher {
  display: flex;
  gap: 12px;
  padding: 12px 10px;
  flex-wrap: wrap;
}

.dashboard-row {
  margin: 0 -10px;
}

.dashboard-card {
  border-radius: 12px;
  transition: all 0.3s ease;
  border: none;
  height: 100px;
  cursor: pointer;
}

.dashboard-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.dashboard-item {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 8px;
}

.dashboard-icon {
  margin-right: 12px;
  padding: 8px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.dashboard-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-height: 0;
}

.dashboard-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 1px;
  font-weight: 500;
  line-height: 1.1;
  white-space: nowrap;
}

.dashboard-value {
  font-size: 32px;
  font-weight: bold;
  margin: 0 0 1px;
  line-height: 1;
  color: inherit;
}

.dashboard-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  line-height: 1.1;
  white-space: nowrap;
}

/* 卡片颜色 */
.purple-card {
  background: linear-gradient(135deg, #fd31e2 0%, #fd31e2 100%);
  color: white;
}

.success-card {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.WAX-card {
  background: linear-gradient(135deg, #047228 0%, #047228 100%);
  color: white;
}

.normal-card {
  background: linear-gradient(135deg, #1d4ed8 0%, #1d4ed8 100%);
  color: white;
}

.total-card {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.info-card {
  background: linear-gradient(135deg, #ed31ae 0%, #ed31ae 100%);
  color: white;
}

/* 表格区域 */
.area-cards-container {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  overflow-y: auto;
  max-height: calc(100vh - 300px);
  margin-top: 16px;
  min-height: 0;
}

.area-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}

.area-card-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s ease;
}

.area-card-wrapper:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.area-card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 10px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.area-name {
  font-size: 16px;
  font-weight: 600;
}

.device-count {
  font-size: 13px;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 20px;
}

.area-table-wrapper {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0;
  max-height: calc(100vh - 420px);
}

.area-device-table {
  width: 100%;
  min-width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.area-device-table th,
.area-device-table td {
  border: 1px solid #ebeef5;
  padding: 8px 6px;
  text-align: center;
  white-space: nowrap;
}

.area-device-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #303133;
}

.area-device-table tr:hover {
  background: #f5f7fa;
}

.area-device-table tr.area-device-model-0 {
  background: rgba(240, 249, 255, 0.35);
}

.area-device-table tr.area-device-model-1 {
  background: rgba(245, 240, 255, 0.35);
}

.area-device-table tr.area-device-model-2 {
  background: rgba(255, 244, 232, 0.35);
}

.area-device-table tr.area-device-model-3 {
  background: rgba(240, 255, 240, 0.35);
}

.area-device-table tr.area-device-model-4 {
  background: rgba(255, 248, 240, 0.35);
}

.area-device-table tr.area-device-model-5 {
  background: rgba(248, 245, 255, 0.35);
}

.area-device-table tr.area-device-model-6 {
  background: rgba(240, 245, 252, 0.35);
}

.area-device-table tr.area-device-model-7 {
  background: rgba(255, 245, 238, 0.35);
}

.area-device-table tr.area-device-model-8 {
  background: rgba(245, 252, 248, 0.35);
}

.area-device-table tr.area-device-no-data {
  background: #f0f0f0;
  color: #f1eeee;
}

/* ==================== 10.8米存储区 和 0米注蜡区 统一表格样式 ==================== */
.dashboard-screen-container {
  padding: 28px 24px 16px;
  background: #f5f7fa;
  border-radius: 0;
  overflow-x: auto;
  min-height: calc(100vh - 60px);
}

.dashboard-screen-title {
  font-size: 32px;
  font-weight: 700;
  text-align: center;
  padding-left: 0px;
  margin-bottom: 28px;
  color: #1d2129;
  letter-spacing: 0.02em;
}

.dashboard-screen-table-wrapper {
  overflow-x: auto;
  border-radius: 16px;
  border: none;
  background: #ffffff;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08);
}

.dashboard-screen-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 20px;
  min-width: 1400px;
}

.dashboard-screen-table th,
.dashboard-screen-table td {
  border: 1px solid #a7a9ac;
  padding: 8px 8px;
  text-align: center;
  vertical-align: middle;
  white-space: normal;
  word-break: break-word;
  line-height: 1.3;
}

.dashboard-screen-table th {
  background: #e8f3ff;
  font-weight: 700;
  color: #1d2129;
}

.dashboard-screen-table th .header-main {
  font-size: 18px;
  font-weight: 700;
  display: block;
}

.dashboard-screen-table th .header-sub {
  font-size: 11px;
  font-weight: 1000;
  color: #1a1918;
  display: block;
  margin-top: -30px;
}

.dashboard-screen-table .model-name {
  font-weight: 700;
  text-align: left;
  padding-left: 18px;
  font-size: 20px;
  color: #1d2129;
}

.dashboard-screen-table .model-total-cell {
  font-weight: 700;
  background-color: #fff7e6;
}

.dashboard-screen-table .platform-total-cell {
  background: #e8f3ff;
  font-weight: 700;
}

.dashboard-screen-table tfoot tr {
  background: #fff7e6;
  font-weight: 700;
}

.dashboard-screen-table .total-row .total-label {
  background: #fff7e6;
  font-weight: 700;
  text-align: center;
  font-size: 22px;
}

.dashboard-screen-table td.non-zero-highlight {
  background-color: #fef8e2 !important;
  color: #c82424 !important;
  font-weight: 600;
}

.dashboard-screen-table td.zero-bg {
  background-color: #f8f9fa !important;
  color: #909399 !important;
}

.mqb-row-first,
.mqb-row-second,
.mqb-row-third {
  background-color: #f0f9ff;
}

.mlb-row-first,
.mlb-row-second,
.mlb-row-third {
  background-color: #fff4e8;
}

.adp-row-first,
.adp-row-second {
  background-color: #f0fff0;
}

.meb-row {
  background-color: #f5f0ff;
}

/* 0米注蜡区表格宽度控制（仅覆盖宽度，字体继承） */
.wax-overview-table {
  width: auto !important;
  min-width: 640px;
  table-layout: fixed !important;
  border-collapse: collapse;
}

.wax-overview-table th,
.wax-overview-table td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-sizing: border-box;
  font-size: 20px !important;
  /* 与10.8米表格保持一致 */
}

.wax-overview-table th:nth-child(1),
.wax-overview-table td:nth-child(1) {
  width: 200px !important;
  min-width: 200px !important;
}

.wax-overview-table th:nth-child(2),
.wax-overview-table td:nth-child(2),
.wax-overview-table th:nth-child(3),
.wax-overview-table td:nth-child(3),
.wax-overview-table th:nth-child(4),
.wax-overview-table td:nth-child(4),
.wax-overview-table th:nth-child(5),
.wax-overview-table td:nth-child(5) {
  width: 80px !important;
  min-width: 80px !important;
}

.wax-overview-table th:nth-child(6),
.wax-overview-table td:nth-child(6) {
  width: 120px !important;
  min-width: 120px !important;
}

/* 车型行背景色（统一用于所有表格） */
.model-row-0 {
  background-color: rgba(180, 220, 255, 0.3) !important;
}

.model-row-1 {
  background-color: rgba(210, 190, 255, 0.3) !important;
}

.model-row-2 {
  background-color: rgba(255, 210, 180, 0.3) !important;
}

.model-row-3 {
  background-color: rgba(180, 255, 180, 0.3) !important;
}

.model-row-4 {
  background-color: rgba(255, 220, 180, 0.3) !important;
}

.model-row-5 {
  background-color: rgba(210, 200, 255, 0.3) !important;
}

.model-row-6 {
  background-color: rgba(180, 210, 240, 0.3) !important;
}

.model-row-7 {
  background-color: rgba(255, 220, 200, 0.3) !important;
}

.model-row-8 {
  background-color: rgba(200, 240, 230, 0.3) !important;
}

/* ==================== 分区域统计数据页面样式 ==================== */
.template-page {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  max-height: calc(100vh - 180px);
}

.template-detail-card {
  background: #f7f8fa;
  border-radius: 16px;
  border: 1px solid #e4e7ed;
  margin-top: 5px;
}

.detail-card-title {
  font-size: 25px;
  font-weight: 600;
  color: #383c43;
  margin-bottom: 12px;
  margin-top: 5px;
}

.detail-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.detail-tag-list .el-tag {
  background: #e5edf5;
  border: none;
  color: #165dff;
  font-weight: 500;
}

.detail-mapping-note {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

.template-area-card {
  background: #f7f8fa;
  border-radius: 16px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.template-area-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 8px;
}

.area-label {
  font-size: 16px;
  font-weight: 700;
  color: #1d2129;
}

.area-nickname {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.area-total {
  font-size: 20px;
  font-weight: 800;
  color: #e48e0e;
}

.template-area-platform-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.platform-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  color: #ffffff;
  background: #165dff;
}

.platform-meb {
  background: #165dff;
}

.platform-mqb {
  background: #00b42a;
}

.platform-mlb {
  background: #cd8440;
}

.platform-adp {
  background: #ab2590;
}

.template-area-card-meta {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  color: #909399;
  font-size: 12px;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.template-area-subtitle {
  font-size: 13px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 12px;
}

.template-area-matrix {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.template-area-matrix th,
.template-area-matrix td {
  border: 1px solid #e4e7ed;
  padding: 8px 6px;
  text-align: center;
}

.template-area-matrix th {
  background: #e8f3ff;
  color: #1d2129;
  font-weight: 600;
}

.template-area-matrix tbody tr.model-row-0 {
  background: rgba(240, 249, 255, 0.35);
}

.template-area-matrix tbody tr.model-row-1 {
  background: rgba(245, 240, 255, 0.35);
}

.template-area-matrix tbody tr.model-row-2 {
  background: rgba(255, 244, 232, 0.35);
}

.template-area-matrix tbody tr.model-row-3 {
  background: rgba(240, 255, 240, 0.35);
}

.template-area-matrix tbody tr.model-row-4 {
  background: rgba(255, 248, 240, 0.35);
}

.template-area-matrix tbody tr.model-row-5 {
  background: rgba(248, 245, 255, 0.35);
}

.template-area-matrix tbody tr.model-row-6 {
  background: rgba(240, 245, 252, 0.35);
}

.template-area-matrix tbody tr.model-row-7 {
  background: rgba(255, 245, 238, 0.35);
}

.template-area-matrix tbody tr.model-row-8 {
  background: rgba(245, 252, 248, 0.35);
}

.template-area-matrix tbody tr:hover {
  background: #e8f3ff;
}

.template-area-matrix td.non-zero-highlight {
  background-color: #fef2dc !important;
  color: #ff7d00 !important;
  font-weight: 600;
}

.template-area-matrix td.zero-bg {
  background-color: #f8f9fa !important;
  color: #909399 !important;
}

.matrix-model-cell {
  text-align: left;
  font-weight: 500;
  color: #1d2129;
}

.matrix-total-row {
  background: #fff7e6;
  font-weight: 700;
  color: #1d2129;
}

.matrix-total-cell {
  font-weight: 700;
  color: #165dff;
}

/* ==================== 缩略图面板 ==================== */
.thumbnail-panel {
  background: transparent;
  padding: 0px 5px 5px 0px;
  transition: all 0.3s ease;
  min-width: 100px;
  max-width: 200px;
}

.thumbnail-card-container {
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
  border-radius: 2px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  background: white;
}

.thumbnail-card-container .el-card__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px 10px 0 0;
  color: white;
  font-weight: 600;
  padding: 12px 16px;
  border-bottom: none;
}

.thumbnail-header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  width: 100% !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  color: white !important;
}

.thumbnail-hide-btn {
  color: white !important;
  padding: 8px 12px !important;
  min-height: 32px !important;
  border-radius: 6px !important;
  transition: all 0.3s ease !important;
  background: rgba(255, 255, 255, 0.15) !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.thumbnail-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 4px;
}

.area-thumbnail-card {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
  min-height: 65px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.area-thumbnail-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  border-color: #409eff;
  background: #f8f9fa;
}

.thumbnail-area-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.thumbnail-area-badge {
  background: #409eff;
  color: white;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
}

.thumbnail-device-count {
  font-size: 10px;
  color: #64748b;
  font-weight: 500;
}

.thumbnail-footer-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
  width: 100%;
}

.thumbnail-footer-btn {
  width: 120px !important;
  height: 32px !important;
  font-size: 12px !important;
  padding: 6px 12px !important;
  border-radius: 6px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin: 0 auto !important;
}

.thumbnail-show-btn-container {
  position: fixed;
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
  z-index: 1000;
  transition: all 0.3s ease;
}

.thumbnail-show-btn {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  padding: 12px 8px !important;
  min-height: 80px !important;
  border-radius: 8px 0 0 8px !important;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  color: white !important;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
}

/* ==================== 搜索页面样式 ==================== */
.search-page-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
  min-height: 0;
  height: 100%;
}

.query-table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  background: #fffbe6;
  border-left: 6px solid #faad14;
}

.query-table-scroll {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  min-height: 0;
  margin-bottom: 16px;
}

.query-table-scroll .el-table {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.query-table-scroll .el-table__body-wrapper {
  flex: 1;
  min-height: 0;
  overflow-y: auto !important;
}

.count-value,
.total-value {
  font-weight: 600;
  color: #303133;
}

.total-value {
  color: #f9f7f7;
}

.query-total-row {
  margin-top: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
  display: flex;
  gap: 24px;
  font-weight: 600;
  font-size: 14px;
}

.query-total-row span:first-child {
  color: #303133;
}

.query-total-row span:not(:first-child) {
  color: #f56c6c;
}

.highlight-value {
  color: #fa8c16 !important;
  font-weight: 700 !important;
}

.highlight-total {
  color: #ff4d4f !important;
  font-weight: 700 !important;
}

.query-total-row .highlight {
  color: #ff4d4f !important;
  font-weight: 700;
}

.query-note-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px 0 8px 0;
  color: #409eff;
  font-weight: 600;
  font-size: 13px;
}

.note-line {
  margin: 4px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

.note-indent {
  display: inline-block;
  margin-left: 24px;
}

/* ==================== 动画 ==================== */
.area-highlight-flash {
  animation: area-flash-highlight 2s ease-in-out;
  position: relative;
  z-index: 10;
}

@keyframes area-flash-highlight {
  0% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.8);
    transform: scale(1);
    background-color: inherit;
  }

  15% {
    box-shadow:
      0 0 0 5px rgba(139, 92, 246, 0.4),
      0 0 20px 5px rgba(139, 92, 246, 0.3);
    transform: scale(1.02);
    background-color: rgba(139, 92, 246, 0.05);
  }

  30% {
    box-shadow:
      0 0 0 8px rgba(139, 92, 246, 0.2),
      0 0 30px 10px rgba(139, 92, 246, 0.2);
    transform: scale(1.01);
    background-color: rgba(139, 92, 246, 0.03);
  }

  50% {
    box-shadow:
      0 0 0 10px rgba(139, 92, 246, 0.1),
      0 0 40px 15px rgba(139, 92, 246, 0.1);
    transform: scale(1);
    background-color: rgba(139, 92, 246, 0.02);
  }

  75% {
    box-shadow:
      0 0 0 5px rgba(139, 92, 246, 0.05),
      0 0 20px 8px rgba(139, 92, 246, 0.05);
    transform: scale(1);
    background-color: rgba(139, 92, 246, 0.01);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0);
    transform: scale(1);
    background-color: inherit;
  }
}

/* ==================== 响应式适配 ==================== */
@media (max-width: 900px) {
  .area-cards-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-icon {
    display: none;
  }
}

@media (max-width: 768px) {
  .dashboard-card {
    height: 75px;
  }

  .dashboard-value {
    font-size: 20px;
  }

  .system-title {
    font-size: 16px;
  }
}

/* ==================== 统一剩余空位行样式（两个表格通用） ==================== */
/* 背景色 */
.empty-slot-row,
.empty-slot-row th,
.empty-slot-row td {
  background-color: #f0f0f0 !important;
}

/* 第一列文字样式（10.8米表格和0米注蜡区总览） */
.dashboard-screen-table .empty-slot-row th:first-child,
.wax-overview-table .empty-slot-row th:first-child,
.wax-overview-table .empty-slot-row td:first-child {
  text-align: left !important;
  padding-left: 18px !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  vertical-align: middle !important;
}

/* Code总览表格样式 */
.code-overview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  min-width: 1600px;
}

.code-overview-table th,
.code-overview-table td {
  border: 1px solid #e4e7ed;
  padding: 8px 6px;
  text-align: center;
  vertical-align: middle;
}

.code-overview-table th {
  background: #e8f3ff;
  font-weight: 700;
  color: #1d2129;
  white-space: nowrap;
}

/* 车型列单元格（与0米注蜡model-name风格一致） */
.code-overview-table .model-cell {
  background: #fafafa;
  font-weight: 500;
  text-align: left;
  padding-left: 12px;
  color: #1d2129;
}

.code-overview-table .total-cell {
  background: #fff7e6;
  font-weight: 600;
  color: #e6a23c;
}

.code-overview-table tr:hover td {
  background: #f5f7fa;
}

/* 合计行样式 */
.code-overview-table tfoot tr.total-row {
  font-weight: 700;
}

.code-overview-table tfoot td.total-label {
  background: #e8f3ff;
  font-weight: 700;
  text-align: center;
}

/* 合计行 - 通用列（F24、F30、F31）高亮颜色 */
.code-overview-table tfoot td.non-zero-highlight {
  background-color: #fef8e2 !important;
  color: #c82424 !important;
}

/* 合计行 - 主色合计列高亮颜色（最深蓝色） */
.code-overview-table tfoot td.non-zero-highlight.code-131-data {
  background-color: #041c30 !important;
  color: #ffffff !important;
  box-shadow: 0 0 0 1px #031020 inset;
}

/* 合计行 - Other合计列高亮颜色（深橙色） */
.code-overview-table tfoot td.non-zero-highlight.code-other-data {
  background-color: #fce8cb97 !important;
  color: #ea4103 !important;
  box-shadow: 0 0 0 1px #fce8cb97 inset;
}

/* 合计行 - 最后一列（总计）高亮颜色（深金色） */
.code-overview-table tfoot td.total-cell.non-zero-highlight {
  background-color: #fce8cb97 !important;
  color: #ea4103 !important;
  font-weight: 700;
  box-shadow: 0 0 0 1px #fce8cb97 inset;
}

/* 合计行 - 合计三列样式 */
.code-overview-table tfoot td.total-cell {
  font-weight: 700;
}

/* Code总览表格 - 通用非零数值高亮（用于F24、F30、F31、合计列） */
.code-overview-table td.non-zero-highlight {
  background-color: #fef8e2 !important;
  color: #ea4103 !important;
  font-weight: 700;
}

/* Code总览表格 - 非零数值高亮 - 主色列（深蓝色） */
.code-overview-table td.non-zero-highlight.code-131-data {
  background-color: #0d3b5e !important;
  color: #ffffff !important;
  font-weight: 700;
  box-shadow: 0 0 0 1px #0a2d4a inset;
}

/* Code总览表格 - 非零数值高亮 - Other列（橙色） */
.code-overview-table td.non-zero-highlight.code-other-data {
  background-color: #fce8cb97 !important;
  color: #ea4103 !important;
  font-weight: 700;
  box-shadow: 0 0 0 1px #fce8cb97 inset;
}

/* 数据行 - 最后一列（总计）高亮颜色（金色） */
.code-overview-table td.total-cell.non-zero-highlight {
  background-color: #fce8cb97 !important;
  color: #ea4103 !important;
  font-weight: 700;
  box-shadow: 0 0 0 1px #fce8cb97 inset;
}

/* 主色列数据单元格基础样式 */
.code-overview-table td.code-131-data {
  transition: all 0.2s ease;
}

/* Other列数据单元格基础样式 */
.code-overview-table td.code-other-data {
  transition: all 0.2s ease;
}

/* 主色列表头样式 */
.code-overview-table .code-131-col {
  background-color: #e6f7ff !important;
  border-bottom: 2px solid #1890ff !important;
}

/* Other列表头样式 */
.code-overview-table .code-other-col {
  background-color: #fff7e6 !important;
  border-bottom: 2px solid #fa8c16 !important;
}

/* Code总览顶部卡片样式 - 与dashboard页面统一 */
.code-overview-top-row .dashboard-card {
  height: auto;
  min-height: 100px;
  transition: all 0.3s ease;
  border: none;
}

.code-overview-top-row .dashboard-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.code-overview-top-row .dashboard-value-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 4px 0;
}

.code-overview-top-row .main-color-value {
  font-size: 18px;
  font-weight: bold;
  color: #ffffff;
}

.code-overview-top-row .other-color-value {
  font-size: 18px;
  font-weight: bold;
  color: #ffffff;
}

.code-overview-top-row .dashboard-label {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.9);
}

.code-overview-top-row .dashboard-desc {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

/* 各卡片背景色 - 与dashboard页面统一 */
.code-overview-top-row .card-bg-purple {
  background: linear-gradient(135deg, #047228 0%, #047228 100%);
  /* 绿色 - 对应总余量卡片 */
}

.code-overview-top-row .card-bg-blue {
  background: linear-gradient(135deg, #1d4ed8 0%, #1d4ed8 100%);
  /* 深蓝色 - 对应MEB/MLB余量卡片 */
}

.code-overview-top-row .card-bg-green {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  /* 翠绿色 - 对应MQB余量卡片 */
}

.code-overview-top-row .card-bg-orange {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  /* 橙色 - 对应MLB余量卡片 */
}

.code-overview-top-row .card-bg-pink {
  background: linear-gradient(135deg, #ed31ae 0%, #ed31ae 100%);
  /* 粉色 - 对应ADP余量卡片 */
}

.code-overview-top-row .dashboard-value-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 4px 0;
}

.code-overview-top-row .main-color-value {
  font-size: 18px;
  font-weight: bold;
  color: #fbfdf9;
}

.code-overview-top-row .other-color-value {
  font-size: 18px;
  font-weight: bold;
  color: #f8f6f5;
}

.code-overview-top-row .dashboard-label {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}
</style>
