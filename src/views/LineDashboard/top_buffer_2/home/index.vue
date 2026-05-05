<template>
  <div class="app-container">
    <!-- 系统头部 -->
    <el-header class="system-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="system-title">
            <el-icon class="title-icon"><Connection /></el-icon>
            面漆二线储存线计数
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
              储存线滚床详细数据
            </el-button>
          </div>
          <div class="total-stat-label">（烘房出口1L270RB~储存线出口1D240RB）98个位置</div>
          <div class="total-stat-label">现有台数：</div>
          <div class="total-stat-value">{{ skidBasedTotalCount }}台</div>

          <div class="red-skid-count" style="color: red; font-weight: bold;">
            包含异常车辆: {{ redSkidNoCount }}台
          </div>

          <!-- 延时判断状态显示 -->

        </div>
        <div class="connection-status">
          <el-tag
            :type="connectionStatus === 'connected' ? 'success' : connectionStatus === 'connecting' ? 'warning' : 'danger'"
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
      <!-- 数据展示区域 -->
      <el-main class="data-display">
        <!-- 数据看板页面 -->
        <div v-if="currentPage === 'dashboard'" class="dashboard-page">
          <el-card class="data-card" shadow="hover">
            <!-- 详细统计数据看板 -->
            <div class="detailed-dashboard">
              <!-- 三厂详细统计 -->
              <el-card class="detailed-card factory3-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>三厂车型详细统计</span>
                  </div>
                </template>
                <div class="detailed-stats-container">
                  <!-- PA车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">PA车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('三厂', 'PA')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ factory3Detail.PA.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('三厂', 'PA', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ factory3Detail.PA.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('三厂', 'PA', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ factory3Detail.PA.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('三厂', 'PA', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ factory3Detail.PA.other }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- NF车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">NF车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('三厂', 'NF')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ factory3Detail.NF.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('三厂', 'NF', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ factory3Detail.NF.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('三厂', 'NF', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ factory3Detail.NF.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('三厂', 'NF', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ factory3Detail.NF.other }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- A5车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">A5车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('三厂', 'A5')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ factory3Detail.A5.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('三厂', 'A5', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ factory3Detail.A5.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('三厂', 'A5', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ factory3Detail.A5.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('三厂', 'A5', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ factory3Detail.A5.other }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- A7车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">A7车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('三厂', 'A7')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ factory3Detail.A7.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('三厂', 'A7', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ factory3Detail.A7.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('三厂', 'A7', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ factory3Detail.A7.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('三厂', 'A7', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ factory3Detail.A7.other }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-card>

              <!-- 二厂详细统计 -->
              <el-card class="detailed-card factory2-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>二厂车型详细统计</span>
                  </div>
                </template>
                <div class="detailed-stats-container single-model">
                  <!-- E5车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">E5车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('二厂', 'E5')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ factory2Detail.E5.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('二厂', 'E5', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ factory2Detail.E5.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('二厂', 'E5', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ factory2Detail.E5.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('二厂', 'E5', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ factory2Detail.E5.other }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-card>

              <!-- MEB详细统计 -->
              <el-card class="detailed-card meb-card" shadow="hover">
                <template #header>
                  <div class="detailed-card-header">
                    <span>MEB车型详细统计</span>
                  </div>
                </template>
                <div class="detailed-stats-container">
                  <!-- ID3车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">ID3车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('MEB', 'ID3')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ mebDetail.ID3.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('MEB', 'ID3', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ mebDetail.ID3.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('MEB', 'ID3', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ mebDetail.ID3.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('MEB', 'ID3', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ mebDetail.ID3.other }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- ID4车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">ID4车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('MEB', 'ID4')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ mebDetail.ID4.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('MEB', 'ID4', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ mebDetail.ID4.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('MEB', 'ID4', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ mebDetail.ID4.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('MEB', 'ID4', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ mebDetail.ID4.other }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- MP21车型 -->
                  <div class="model-stats-section">
                    <div class="model-title">MP21车型</div>
                    <div class="model-stats-grid">
                      <div class="model-stat-item" @click="showModelDetail('MEB', 'MP21')">
                        <div class="model-stat-label">总计</div>
                        <div class="model-stat-value">{{ mebDetail.MP21.total }}</div>
                      </div>
                      <div class="model-stat-item rework" @click="showModelDetail('MEB', 'MP21', 'rework')">
                        <div class="model-stat-label">返工</div>
                        <div class="model-stat-value">{{ mebDetail.MP21.rework }}</div>
                      </div>
                      <div class="model-stat-item black-roof" @click="showModelDetail('MEB', 'MP21', 'doubleBlackRoof')">
                        <div class="model-stat-label">二次黑顶</div>
                        <div class="model-stat-value">{{ mebDetail.MP21.doubleBlackRoof }}</div>
                      </div>
                      <div class="model-stat-item other" @click="showModelDetail('MEB', 'MP21', 'other')">
                        <div class="model-stat-label">其它</div>
                        <div class="model-stat-value">{{ mebDetail.MP21.other }}</div>
                      </div>
                    </div>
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
                <div class="header-title">
                  <el-icon><DataAnalysis /></el-icon>
                  <span>Area0区域监控 - {{ getAreaDevices(0).length }}设备</span>
                </div>
                <div class="header-actions">
                  <el-button size="small" type="primary" @click="switchPage('dashboard')">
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

            <!-- Area0详细数据表格 -->
            <div class="area-table-container">
              <div class="table-header">
                <h3 class="table-title">
                  <el-icon><Monitor /></el-icon>
                  面漆二线储存线设备数据监控表
                </h3>
                <div class="table-stats">
                  <el-tag size="small" type="success">在线设备: {{ getAreaSkidStats(0).online }}</el-tag>
                  <el-tag size="small" type="info">总设备: {{ getAreaSkidStats(0).deviceCount }}</el-tag>

                </div>
              </div>

              <div class="unified-scroll-container">
                <el-table
                  :data="getAreaDevices(0)"
                  size="small"
                  stripe
                  border
                  style="width: 100%;"
                  :row-class-name="(data) => getAreaDeviceValue(0, data.row)?.connectionStatus || 'waiting'"
                  class="fullscreen-area-table"
                  :fit="true"
                  :flexible="true"
                  v-loading="tableLoading"
                  :table-layout="'fixed'"
                >
                  <!-- PLC设备列 -->
                  <el-table-column prop="plc" label="PLC设备" align="center" width="120" fixed>
                    <template #default="scope">
                      <el-tag size="small" type="primary">{{ scope.row.plc }}</el-tag>
                    </template>
                  </el-table-column>

                  <!-- 滚床编号列 -->
                  <el-table-column prop="RBindex" label="滚床编号" align="center" width="150">
                    <template #default="scope">
                      <el-tag size="small" type="primary" v-if="scope.row.RBindex">
                        {{ scope.row.RBindex }}
                      </el-tag>
                      <span v-else class="text-gray-400">-</span>
                    </template>
                  </el-table-column>

                  <!-- FIS列 -->
                  <el-table-column prop="value" label="FIS" align="center" width="180">
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getAreaDeviceValue(0, scope.row)?.hasData ? getValueColorType(getAreaDeviceValue(0, scope.row)?.value) : 'info'"
                        :effect="getAreaDeviceValue(0, scope.row)?.updateCount > 0 ? 'dark' : 'plain'"
                        :title="`完整FIS数据: ${getAreaDeviceValue(0, scope.row)?.value || '未知'}\n服务器时间: ${getAreaDeviceValue(0, scope.row)?.serverTimestamp || '未知'}\n数据源: ${getAreaDeviceValue(0, scope.row)?.source || '未知'}`"
                      >
                        {{ getAreaDeviceValue(0, scope.row)?.value ?
                           (getAreaDeviceValue(0, scope.row)?.value.length > 14 ?
                            getAreaDeviceValue(0, scope.row)?.value.substring(0, 14) :
                            getAreaDeviceValue(0, scope.row)?.value) :
                           '0' }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <!-- 车型列 -->
                  <el-table-column prop="value" label="车型" align="center" width="120">
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getAreaDeviceValue(0, scope.row)?.hasData ? getValueColorType(getAreaDeviceValue(0, scope.row)?.value) : 'info'"
                        :effect="getAreaDeviceValue(0, scope.row)?.updateCount > 0 ? 'dark' : 'plain'"
                        :title="`完整数据: ${getAreaDeviceValue(0, scope.row)?.value || '未知'}\n第15-16位: ${getAreaDeviceValue(0, scope.row)?.value && getAreaDeviceValue(0, scope.row)?.value.length >= 16 ? getAreaDeviceValue(0, scope.row)?.value.substring(14, 16) : '数据不足16位'}\n转换后: ${getAreaDeviceValue(0, scope.row)?.value && getAreaDeviceValue(0, scope.row)?.value.length >= 16 ? convertCarType(getAreaDeviceValue(0, scope.row)?.value.substring(14, 16)) : 'N/A'}\n服务器时间: ${getAreaDeviceValue(0, scope.row)?.serverTimestamp || '未知'}\n数据源: ${getAreaDeviceValue(0, scope.row)?.source || '未知'}`"
                      >
                        {{
                          getAreaDeviceValue(0, scope.row)?.value
                            ? (getAreaDeviceValue(0, scope.row)?.value.length >= 16
                                ? (convertCarType(getAreaDeviceValue(0, scope.row)?.value.substring(14, 16)) || getAreaDeviceValue(0, scope.row)?.value.substring(14, 16))
                                : `长度不足(${getAreaDeviceValue(0, scope.row)?.value.length}/16)`)
                            : '0'
                        }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <!-- 返工列 -->
                  <el-table-column prop="value" label="返工" align="center" width="100">
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getAreaDeviceValue(0, scope.row)?.value &&
                               getAreaDeviceValue(0, scope.row)?.value.length >= 28 &&
                               getAreaDeviceValue(0, scope.row)?.value.charAt(27) === '1' ? 'danger' : 'success'"
                        :effect="getAreaDeviceValue(0, scope.row)?.updateCount > 0 ? 'dark' : 'plain'"
                        :title="`完整数据: ${getAreaDeviceValue(0, scope.row)?.value || '未知'}\n第28位: ${getAreaDeviceValue(0, scope.row)?.value && getAreaDeviceValue(0, scope.row)?.value.length >= 28 ? getAreaDeviceValue(0, scope.row)?.value.charAt(27) : '数据不足28位'}\n显示规则: 第28位为1时显示1, 其他显示0\n服务器时间: ${getAreaDeviceValue(0, scope.row)?.serverTimestamp || '未知'}\n数据源: ${getAreaDeviceValue(0, scope.row)?.source || '未知'}`"
                      >
                        {{
                          getAreaDeviceValue(0, scope.row)?.value &&
                          getAreaDeviceValue(0, scope.row)?.value.length >= 28
                            ? (getAreaDeviceValue(0, scope.row)?.value.charAt(27) === '1' ? '1' : '0')
                            : '0'
                        }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <!-- 二次黑顶列 -->
                  <el-table-column prop="value" label="二次黑顶" align="center" width="120">
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getAreaDeviceValue(0, scope.row)?.hasData ?
                               (getAreaDeviceValue(0, scope.row)?.value &&
                                getAreaDeviceValue(0, scope.row)?.value.length >= 28 &&
                                getAreaDeviceValue(0, scope.row)?.value.charAt(27) === '2' ? 'warning' : 'success') : 'info'"
                        :effect="getAreaDeviceValue(0, scope.row)?.updateCount > 0 ? 'dark' : 'plain'"
                        :title="`完整数据: ${getAreaDeviceValue(0, scope.row)?.value || '未知'}\n第28位: ${getAreaDeviceValue(0, scope.row)?.value && getAreaDeviceValue(0, scope.row)?.value.length >= 28 ? getAreaDeviceValue(0, scope.row)?.value.charAt(27) : '数据不足28位'}\n显示规则: 第28位为2时显示1, 为1或0时显示0\n服务器时间: ${getAreaDeviceValue(0, scope.row)?.serverTimestamp || '未知'}\n数据源: ${getAreaDeviceValue(0, scope.row)?.source || '未知'}`"
                      >
                        {{
                          getAreaDeviceValue(0, scope.row)?.value &&
                          getAreaDeviceValue(0, scope.row)?.value.length >= 28
                            ? (getAreaDeviceValue(0, scope.row)?.value.charAt(27) === '2' ? '1' : '0')
                            : '-'
                        }}
                      </el-tag>
                    </template>
                  </el-table-column>

                  <!-- 滑撬号码列 -->
                  <el-table-column prop="value" label="滑撬号码" align="center" width="120">
                    <template #default="scope">
                      <div style="display: flex; align-items: center; justify-content: center;">
                        <el-tag
                          size="small"
                          :type="getSkidNoTagType(0, scope.row)"
                          :effect="getAreaDeviceValue(0, scope.row)?.updateCount > 0 ? 'dark' : 'plain'"
                          :title="getSkidNoTooltip(0, scope.row)"
                        >
                          {{ getDataSkidNo(0, scope.row) }}
                        </el-tag>
                        <!-- 延时判断标记 -->
                        <el-icon
                          v-if="getAreaDeviceValue(0, scope.row)?.needsDelayCheck"
                          style="margin-left: 5px; color: orange;"
                          title="延时判断中..."
                        >
                          <Timer />
                        </el-icon>
                      </div>
                    </template>
                  </el-table-column>

                  <!-- 更新时间列 -->
                  <el-table-column prop="lastUpdateTime" label="更新时间" align="center" width="180">
                    <template #default="scope">
                      <div v-if="getAreaDeviceValue(0, scope.row)?.lastUpdateTime">
                        {{ formatTime(getAreaDeviceValue(0, scope.row)?.lastUpdateTime) }}
                      </div>
                      <div v-else class="text-gray-400">未更新</div>
                    </template>
                  </el-table-column>

                  <!-- 状态列 -->
                  <el-table-column prop="connectionStatus" label="状态" align="center" width="100" fixed="right">
                    <template #default="scope">
                      <el-tag
                        size="small"
                        :type="getStatusType(getAreaDeviceValue(0, scope.row)?.connectionStatus)"
                        effect="plain"
                      >
                        {{ getStatusText(getAreaDeviceValue(0, scope.row)?.connectionStatus) }}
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
      width="600px"
      :center="true"
      :close-on-click-modal="true"
      :destroy-on-close="true"
      draggable
    >
      <div class="model-detail-container" v-if="currentModelDetail">
        <div class="model-detail-header">
          <div class="model-info">
            <el-tag :type="getFactoryTagType(currentModelDetail.factory)">{{ currentModelDetail.factory }}</el-tag>
            <h3>{{ currentModelDetail.modelType }}</h3>
          </div>
          <div class="detail-total">
            总数量: <span class="total-value">{{ currentModelDetail.total }}</span>
          </div>
        </div>

        <div class="detail-stats">
          <div class="detail-stat-item total">
            <div class="stat-label">总计</div>
            <div class="stat-value">{{ currentModelDetail.total }}</div>
          </div>
          <div class="detail-stat-item rework">
            <div class="stat-label">返工</div>
            <div class="stat-value">{{ currentModelDetail.rework }}</div>
          </div>
          <div class="detail-stat-item black-roof">
            <div class="stat-label">二次黑顶</div>
            <div class="stat-value">{{ currentModelDetail.doubleBlackRoof }}</div>
          </div>
          <div class="detail-stat-item other">
            <div class="stat-label">其它</div>
            <div class="stat-value">{{ currentModelDetail.other }}</div>
          </div>
        </div>

        <!-- 验证公式 -->
        <div class="validation-formula">
          <div class="formula-item">
            <span class="formula-label">总计 = 返工 + 二次黑顶 + 其它</span>
            <span class="formula-value">{{ currentModelDetail.rework }} + {{ currentModelDetail.doubleBlackRoof }} + {{ currentModelDetail.other }} = {{ currentModelDetail.rework + currentModelDetail.doubleBlackRoof + currentModelDetail.other }}</span>
          </div>
          <el-tag :type="currentModelDetail.total === (currentModelDetail.rework + currentModelDetail.doubleBlackRoof + currentModelDetail.other) ? 'success' : 'danger'">
            {{ currentModelDetail.total === (currentModelDetail.rework + currentModelDetail.doubleBlackRoof + currentModelDetail.other) ? '✓ 数据正确' : '✗ 数据错误' }}
          </el-tag>
        </div>

        <!-- 详细设备列表 -->
        <div class="device-list" v-if="currentModelDetail.devices && currentModelDetail.devices.length > 0">
          <h4>设备明细 ({{ currentModelDetail.devices.length }}台)</h4>
          <el-table
            :data="currentModelDetail.devices"
            size="small"
            stripe
            border
            style="width: 100%"
            max-height="200"
          >
            <el-table-column prop="plc" label="PLC" width="80" />
            <el-table-column prop="RBindex" label="滚床编号" width="100" />
            <el-table-column prop="value" label="FIS" width="120">
              <template #default="scope">
                <span class="fis-value">{{ scope.row.value || '0' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="skidNo" label="滑撬号码" width="100">
              <template #default="scope">
                <span class="skid-no">{{ scope.row.skidNo || '0000' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="100">
              <template #default="scope">
                <el-tag size="small" :type="getTypeTagType(scope.row.type)">
                  {{ getTypeText(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="skidCount" label="台数" width="80" />
          </el-table>
        </div>
      </div>
    </el-dialog>

    <!-- 延时判断详情对话框 -->
    <el-dialog
      v-model="showDelayCheckDialog"
      title="延时判断详情"
      width="800px"
      :close-on-click-modal="true"
    >
      <div class="delay-check-details">
        <el-table :data="delayCheckDetails" border stripe size="small">
          <el-table-column prop="deviceKey" label="设备标识" width="150" />
          <el-table-column prop="originalSkidNo" label="原始滑撬号" width="100" />
          <el-table-column prop="currentSkidNo" label="当前滑撬号" width="100" />
          <el-table-column prop="skidNoChanged" label="是否变化" width="80">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.skidNoChanged ? 'warning' : 'success'">
                {{ scope.row.skidNoChanged ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="shouldBeRed" label="显示红色" width="80">
            <template #default="scope">
              <el-tag size="small" :type="scope.row.shouldBeRed ? 'danger' : 'success'">
                {{ scope.row.shouldBeRed ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="原因" />
          <el-table-column prop="checkTime" label="判断时间" width="150">
            <template #default="scope">
              {{ formatTime(scope.row.checkTime) }}
            </template>
          </el-table-column>
        </el-table>

        <div class="delay-stats" style="margin-top: 20px;">
          <el-tag type="info">总计: {{ delayCheckDetails.length }} 条记录</el-tag>
          <el-tag type="success">显示红色: {{ delayCheckDetails.filter(item => item.shouldBeRed).length }} 条</el-tag>
          <el-tag type="warning">滑撬号变化: {{ delayCheckDetails.filter(item => item.skidNoChanged).length }} 条</el-tag>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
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
  Warning
} from '@element-plus/icons-vue'
import deviceConfig from '../config/deviceConfig.json'

// ==================== 页面状态 ====================
const currentPage = ref('dashboard')
const showModelDetailDialog = ref(false)
const currentModelDetail = ref(null)
const modelDetailTitle = ref('')
const showDelayCheckDialog = ref(false)

// ==================== 延时判断系统 ====================
const delayCheckTimers = ref(new Map()) // 存储延时计时器
const delayCheckResults = ref(new Map()) // 存储延时判断结果
const deviceDelayStatus = ref(new Map()) // 设备延时状态

/**
 * 检查是否需要延时判断
 */
const checkNeedsDelayCheck = (deviceRow) => {
  if (!deviceRow.skidNoUpdateTime) {
    return false
  }

  const deviceKey = `${deviceRow.plc}_${deviceRow.tag}`
  const now = Date.now()
  const updateTime = new Date(deviceRow.skidNoUpdateTime).getTime()
  const timeSinceUpdate = now - updateTime

  // 如果滑撬号在500ms内更新过，需要延时判断
  const needsDelay = timeSinceUpdate < 500

  // 记录设备状态
  deviceDelayStatus.value.set(deviceKey, {
    needsDelay,
    updateTime: deviceRow.skidNoUpdateTime,
    skidNo: deviceRow.skidNo
  })

  return needsDelay
}

/**
 * 立即判断是否显示红色（无延时）
 */
const shouldShowSkidNoRedImmediate = (deviceRow) => {
  if (!deviceRow) {
    return false
  }

  // 获取滑撬号码数值
  const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)

  // 滑撬号码等于0，不显示红色
  if (skidNoValue === 0) {
    return false
  }

  // 获取FIS数据显示内容
  const fisDisplay = deviceRow.value ?
    (deviceRow.value.length > 14 ?
     deviceRow.value.substring(0, 14) :
     deviceRow.value) :
    '0'

  // 获取车型显示值
  let carTypeDisplay = '0'
  let typeCode = ''
  if (deviceRow.value) {
    if (deviceRow.value.length >= 16) {
      typeCode = deviceRow.value.substring(14, 16)
      carTypeDisplay = convertCarType(typeCode) || typeCode
    } else {
      carTypeDisplay = `长度不足(${deviceRow.value.length}/16)`
    }
  }

  // 条件判断
  const isFISEmpty = fisDisplay === '--------------'
  const isCarTypeDash = carTypeDisplay === '--'
  const isUnmappedType = deviceRow.value &&
                        deviceRow.value.length >= 16 &&
                        convertCarType(typeCode) === null

  const shouldBeRed = isFISEmpty || isCarTypeDash || isUnmappedType

  return shouldBeRed
}

/**
 * 设置延时判断计时器
 */
const setupDelayCheck = (deviceKey, deviceRow) => {
  // 清理之前的计时器
  clearDelayCheckTimer(deviceKey)

  console.log(`⏰ 设置延时判断计时器: ${deviceKey}, 滑撬号: ${deviceRow.skidNo}`)

  // 设置500ms后的延时判断
  const timer = setTimeout(() => {
    performDelayCheck(deviceKey, deviceRow)
  }, 500)

  delayCheckTimers.value.set(deviceKey, timer)

  // 记录当前状态
  delayCheckResults.value.set(deviceKey, {
    deviceKey,
    originalSkidNo: deviceRow.skidNo,
    originalUpdateTime: deviceRow.skidNoUpdateTime,
    checkingTime: new Date(),
    result: null // 等待判断
  })
}

/**
 * 清理延时计时器
 */
const clearDelayCheckTimer = (deviceKey) => {
  if (delayCheckTimers.value.has(deviceKey)) {
    clearTimeout(delayCheckTimers.value.get(deviceKey))
    delayCheckTimers.value.delete(deviceKey)
  }
}

/**
 * 执行延时判断
 */
const performDelayCheck = (deviceKey, originalDeviceRow) => {
  // 获取最新的设备数据
  const currentDeviceRow = findDeviceByKey(deviceKey)

  if (!currentDeviceRow) {
    delayCheckResults.value.delete(deviceKey)
    deviceDelayStatus.value.delete(deviceKey)
    return
  }

  // 检查滑撬号是否发生了变化
  const originalSkidNo = originalDeviceRow.skidNo
  const currentSkidNo = currentDeviceRow.row.skidNo
  const skidNoChanged = originalSkidNo !== currentSkidNo

  // 执行判断
  const shouldBeRed = shouldShowSkidNoRedImmediate(currentDeviceRow.row)

  // 保存结果
  delayCheckResults.value.set(deviceKey, {
    deviceKey,
    originalSkidNo,
    currentSkidNo,
    skidNoChanged,
    shouldBeRed,
    checkTime: new Date(),
    reason: getRedReason(currentDeviceRow.row)
  })

  console.log(`✅ 延时判断完成 ${deviceKey}:`, {
    原始滑撬号: originalSkidNo,
    当前滑撬号: currentSkidNo,
    是否变化: skidNoChanged,
    显示红色: shouldBeRed,
    原因: getRedReason(currentDeviceRow.row)
  })

  // 清理计时器和状态
  delayCheckTimers.value.delete(deviceKey)
  deviceDelayStatus.value.delete(deviceKey)
}

/**
 * 通过设备key查找设备
 */
const findDeviceByKey = (deviceKey) => {
  const [plc, tag] = deviceKey.split('_')
  return findDeviceRow(plc, tag)
}

/**
 * 获取显示红色的原因
 */
const getRedReason = (deviceRow) => {
  const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)

  if (skidNoValue === 0) {
    return '滑撬号码为0'
  }

  const fisDisplay = deviceRow.value ?
    (deviceRow.value.length > 14 ?
     deviceRow.value.substring(0, 14) :
     deviceRow.value) :
    '0'

  let carTypeDisplay = '0'
  let typeCode = ''
  if (deviceRow.value) {
    if (deviceRow.value.length >= 16) {
      typeCode = deviceRow.value.substring(14, 16)
      carTypeDisplay = convertCarType(typeCode) || typeCode
    }
  }

  const isFISEmpty = fisDisplay === '--------------'
  const isCarTypeDash = carTypeDisplay === '--'
  const isUnmappedType = deviceRow.value &&
                        deviceRow.value.length >= 16 &&
                        convertCarType(typeCode) === null

  const reasons = []
  if (isFISEmpty) reasons.push('FIS数据为空')
  if (isCarTypeDash) reasons.push('车型为"--"')
  if (isUnmappedType) reasons.push('车型代码未映射')

  return reasons.length > 0 ? reasons.join('，') : '正常'
}

/**
 * 显示延时判断详情
 */
const showDelayCheckInfo = () => {
  showDelayCheckDialog.value = true
}

/**
 * 获取延时判断详情数据
 */
const delayCheckDetails = computed(() => {
  return Array.from(delayCheckResults.value.values())
    .filter(item => item.checkTime) // 只显示已经完成的判断
    .sort((a, b) => new Date(b.checkTime) - new Date(a.checkTime))
})

/**
 * 获取正在延时判断的设备数量
 */
const delayedCheckCount = computed(() => {
  return delayCheckTimers.value.size
})

// ==================== 优化的全量统计计算器类 ====================

class OptimizedFullStatsCalculator {
  constructor() {
    // 📊 响应式统计结果
    this.stats = reactive({
      factory2: 0,
      factory2Detail: {
        E5: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        }
      },
      factory3: 0,
      factory3Detail: {
        PA: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        },
        NF: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        },
        A5: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        },
        A7: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        }
      },
      meb: 0,
      mebDetail: {
        ID3: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        },
        ID4: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        },
        MP21: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        }
      },
      total: 0,
      online: 0,
      areas: new Map()
    })

    this.config = {
      debounceDelay: 500,
      cacheTimeout: 2000,
      batchUpdateThreshold: 5
    }

    this.calculationState = {
      isCalculating: false,
      lastCalculation: 0,
      pendingUpdates: new Set(),
      debounceTimer: null
    }

    this.performanceStats = {
      totalCalculations: 0,
      totalTime: 0,
      avgTime: 0,
      lastCalculationTime: 0
    }

    this.initializeAreaStats()
  }

  /**
   * 🎯 初始化区域统计
   */
  initializeAreaStats() {
    for (let i = 0; i <= 7; i++) {
      this.stats.areas.set(i, {
        factory2: 0,
        factory2Detail: {
          E5: {
            total: 0,
            rework: 0,
            doubleBlackRoof: 0,
            other: 0,
            devices: []
          }
        },
        factory3: 0,
        factory3Detail: {
          PA: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] },
          NF: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] },
          A5: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] },
          A7: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] }
        },
        meb: 0,
        mebDetail: {
          ID3: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] },
          ID4: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] },
          MP21: { total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: [] }
        },
        total: 0,
        online: 0,
        deviceCount: 0
      })
    }
  }

  /**
   * 🎯 设备数据更新入口
   */
  onDeviceDataChange(deviceKey) {
    this.calculationState.pendingUpdates.add(deviceKey)

    if (this.calculationState.pendingUpdates.size >= this.config.batchUpdateThreshold) {
      this.triggerImmediateCalculation()
      return
    }

    this.scheduleCalculation()
  }

  /**
   * ⏰ 调度计算（防抖机制）
   */
  scheduleCalculation() {
    if (this.calculationState.debounceTimer) {
      clearTimeout(this.calculationState.debounceTimer)
    }

    this.calculationState.debounceTimer = setTimeout(() => {
      this.executeCalculation()
    }, this.config.debounceDelay)
  }

  /**
   * 🚀 立即触发计算
   */
  triggerImmediateCalculation() {
    if (this.calculationState.debounceTimer) {
      clearTimeout(this.calculationState.debounceTimer)
      this.calculationState.debounceTimer = null
    }
    this.executeCalculation()
  }

  /**
   * 💡 执行计算（核心优化算法）
   */
  async executeCalculation() {
    if (this.calculationState.isCalculating) {
      return
    }

    const now = Date.now()
    if (now - this.calculationState.lastCalculation < this.config.cacheTimeout &&
        this.calculationState.pendingUpdates.size === 0) {
      return this.stats
    }

    const startTime = performance.now()
    this.calculationState.isCalculating = true

    try {
      this.clearDeviceDetails()

      const results = this.calculateAllStatsInOnePass()
      this.updateReactiveStats(results)
      this.calculationState.pendingUpdates.clear()
      this.calculationState.lastCalculation = now

      const endTime = performance.now()
      this.recordPerformance(endTime - startTime)

      return this.stats

    } catch (error) {
      console.error('❌ 统计计算失败:', error)
      throw error
    } finally {
      this.calculationState.isCalculating = false
      this.calculationState.debounceTimer = null
    }
  }

  /**
   * 🧹 清空设备明细数组
   */
  clearDeviceDetails() {
    this.stats.factory2Detail.E5.devices = []

    this.stats.factory3Detail.PA.devices = []
    this.stats.factory3Detail.NF.devices = []
    this.stats.factory3Detail.A5.devices = []
    this.stats.factory3Detail.A7.devices = []

    this.stats.mebDetail.ID3.devices = []
    this.stats.mebDetail.ID4.devices = []
    this.stats.mebDetail.MP21.devices = []
  }

  /**
   * 🎯 核心算法：一次遍历计算所有统计
   */
  calculateAllStatsInOnePass() {
    const results = {
      factory2: 0,
      factory2Detail: {
        E5: {
          total: 0,
          rework: 0,
          doubleBlackRoof: 0,
          other: 0,
          devices: []
        }
      },
      factory3: 0,
      factory3Detail: {
        PA: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        NF: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        A5: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        A7: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
      },
      meb: 0,
      mebDetail: {
        ID3: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        ID4: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        MP21: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
      },
      total: 0,
      online: 0,
      areas: new Map()
    }

    for (let areaNum = 0; areaNum <= 7; areaNum++) {
      results.areas.set(areaNum, {
        factory2: 0,
        factory2Detail: {
          E5: {
            total: 0,
            rework: 0,
            doubleBlackRoof: 0,
            other: 0,
            devices: []
          }
        },
        factory3: 0,
        factory3Detail: {
          PA: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
          NF: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
          A5: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
          A7: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
        },
        meb: 0,
        mebDetail: {
          ID3: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
          ID4: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
          MP21: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
        },
        total: 0,
        online: 0,
        deviceCount: 0
      })
    }

    // 基于车身ID数据计算
    deviceData.value?.forEach((device, index) => {
      if (!device || !deviceParams.value[index]) return

      const param = deviceParams.value[index]
      const area = param.area !== undefined ? param.area : 0
      const areaStats = results.areas.get(area)

      if (areaStats) {
        areaStats.deviceCount++
      }

      if (device.connectionStatus === 'online') {
        results.online++
        if (areaStats) {
          areaStats.online++
        }
      }

      // 基于value值计算
      const hasValue = device.value && parseFloat(device.value) > 0

      if (hasValue && device.value && param.factor) {
        const numValue = parseFloat(device.value)

        if (!isNaN(numValue) && numValue > 0) {
          const carType = getCarTypeFromValue(device.value)
          const workType = getWorkTypeFromValue(device.value)
          const type = workType.type

          // 使用factor计算skidCount
          const skidCount = calculateSkidCount(param.factor, device.value, param.weight)

          if (skidCount > 0) {
            const deviceInfo = {
              plc: param.plc,
              RBindex: param.RBindex || '-',
              value: device.value,
              skidNo: device.skidNo,
              type: type,
              skidCount: skidCount,
              timestamp: device.lastUpdateTime,
              area: area
            }

            let addedToFactory = false

            if (['PA', 'A5', 'A7', 'NF'].includes(carType)) {
              results.factory3 += skidCount
              if (areaStats) areaStats.factory3 += skidCount
              addedToFactory = true

              const modelStat = results.factory3Detail[carType]
              if (modelStat) {
                modelStat.total += skidCount
                if (type === 'rework') {
                  modelStat.rework += skidCount
                } else if (type === 'doubleBlackRoof') {
                  modelStat.doubleBlackRoof += skidCount
                } else {
                  modelStat.other += skidCount
                }
                modelStat.devices.push(deviceInfo)
              }

              if (areaStats) {
                const areaModelStat = areaStats.factory3Detail[carType]
                if (areaModelStat) {
                  areaModelStat.total += skidCount
                  if (type === 'rework') {
                    areaModelStat.rework += skidCount
                  } else if (type === 'doubleBlackRoof') {
                    areaModelStat.doubleBlackRoof += skidCount
                  } else {
                    areaModelStat.other += skidCount
                  }
                }
              }
            }
            else if (carType === 'E5') {
              results.factory2 += skidCount
              results.factory2Detail.E5.total += skidCount

              if (type === 'rework') {
                results.factory2Detail.E5.rework += skidCount
              } else if (type === 'doubleBlackRoof') {
                results.factory2Detail.E5.doubleBlackRoof += skidCount
              } else {
                results.factory2Detail.E5.other += skidCount
              }

              results.factory2Detail.E5.devices.push(deviceInfo)

              if (areaStats) {
                areaStats.factory2 += skidCount
                areaStats.factory2Detail.E5.total += skidCount
                if (type === 'rework') {
                  areaStats.factory2Detail.E5.rework += skidCount
                } else if (type === 'doubleBlackRoof') {
                  areaStats.factory2Detail.E5.doubleBlackRoof += skidCount
                } else {
                  areaStats.factory2Detail.E5.other += skidCount
                }
              }
              addedToFactory = true
            }
            else if (['ID3', 'ID4', 'MP21'].includes(carType)) {
              results.meb += skidCount
              if (areaStats) areaStats.meb += skidCount
              addedToFactory = true

              const modelStat = results.mebDetail[carType]
              if (modelStat) {
                modelStat.total += skidCount
                if (type === 'rework') {
                  modelStat.rework += skidCount
                } else if (type === 'doubleBlackRoof') {
                  modelStat.doubleBlackRoof += skidCount
                } else {
                  modelStat.other += skidCount
                }
                modelStat.devices.push(deviceInfo)
              }

              if (areaStats) {
                const areaModelStat = areaStats.mebDetail[carType]
                if (areaModelStat) {
                  areaModelStat.total += skidCount
                  if (type === 'rework') {
                    areaModelStat.rework += skidCount
                  } else if (type === 'doubleBlackRoof') {
                    areaModelStat.doubleBlackRoof += skidCount
                  } else {
                    areaModelStat.other += skidCount
                  }
                }
              }
            }

            if (addedToFactory) {
              results.total += skidCount
              if (areaStats) areaStats.total += skidCount
            }
          }
        }
      }
    })

    this.roundResults(results)

    return results
  }

  /**
   * 🔢 数值修正
   */
  roundResults(results) {
    results.factory2 = Math.round(results.factory2)
    results.factory2Detail.E5.total = Math.round(results.factory2Detail.E5.total)
    results.factory2Detail.E5.rework = Math.round(results.factory2Detail.E5.rework)
    results.factory2Detail.E5.doubleBlackRoof = Math.round(results.factory2Detail.E5.doubleBlackRoof)
    results.factory2Detail.E5.other = Math.round(results.factory2Detail.E5.other)

    results.factory3 = Math.round(results.factory3)
    Object.keys(results.factory3Detail).forEach(model => {
      results.factory3Detail[model].total = Math.round(results.factory3Detail[model].total)
      results.factory3Detail[model].rework = Math.round(results.factory3Detail[model].rework)
      results.factory3Detail[model].doubleBlackRoof = Math.round(results.factory3Detail[model].doubleBlackRoof)
      results.factory3Detail[model].other = Math.round(results.factory3Detail[model].other)
    })

    results.meb = Math.round(results.meb)
    Object.keys(results.mebDetail).forEach(model => {
      results.mebDetail[model].total = Math.round(results.mebDetail[model].total)
      results.mebDetail[model].rework = Math.round(results.mebDetail[model].rework)
      results.mebDetail[model].doubleBlackRoof = Math.round(results.mebDetail[model].doubleBlackRoof)
      results.mebDetail[model].other = Math.round(results.mebDetail[model].other)
    })

    results.total = Math.round(results.total)

    results.areas.forEach(areaStats => {
      areaStats.factory2 = Math.round(areaStats.factory2)
      areaStats.factory2Detail.E5.total = Math.round(areaStats.factory2Detail.E5.total)
      areaStats.factory2Detail.E5.rework = Math.round(areaStats.factory2Detail.E5.rework)
      areaStats.factory2Detail.E5.doubleBlackRoof = Math.round(areaStats.factory2Detail.E5.doubleBlackRoof)
      areaStats.factory2Detail.E5.other = Math.round(areaStats.factory2Detail.E5.other)

      areaStats.factory3 = Math.round(areaStats.factory3)
      Object.keys(areaStats.factory3Detail).forEach(model => {
        areaStats.factory3Detail[model].total = Math.round(areaStats.factory3Detail[model].total)
        areaStats.factory3Detail[model].rework = Math.round(areaStats.factory3Detail[model].rework)
        areaStats.factory3Detail[model].doubleBlackRoof = Math.round(areaStats.factory3Detail[model].doubleBlackRoof)
        areaStats.factory3Detail[model].other = Math.round(areaStats.factory3Detail[model].other)
      })

      areaStats.meb = Math.round(areaStats.meb)
      Object.keys(areaStats.mebDetail).forEach(model => {
        areaStats.mebDetail[model].total = Math.round(areaStats.mebDetail[model].total)
        areaStats.mebDetail[model].rework = Math.round(areaStats.mebDetail[model].rework)
        areaStats.mebDetail[model].doubleBlackRoof = Math.round(areaStats.mebDetail[model].doubleBlackRoof)
        areaStats.mebDetail[model].other = Math.round(areaStats.mebDetail[model].other)
      })

      areaStats.total = Math.round(areaStats.total)
    })
  }

  /**
   * 📡 更新响应式统计数据
   */
  updateReactiveStats(newResults) {
    this.stats.factory2 = newResults.factory2
    this.stats.factory2Detail = {...newResults.factory2Detail}
    this.stats.factory3 = newResults.factory3
    this.stats.factory3Detail = {...newResults.factory3Detail}
    this.stats.meb = newResults.meb
    this.stats.mebDetail = {...newResults.mebDetail}
    this.stats.total = newResults.total
    this.stats.online = newResults.online

    newResults.areas.forEach((areaStats, areaNum) => {
      this.stats.areas.set(areaNum, {...areaStats})
    })
  }

  /**
   * 📈 性能统计记录
   */
  recordPerformance(executionTime) {
    this.performanceStats.totalCalculations++
    this.performanceStats.totalTime += executionTime
    this.performanceStats.avgTime = this.performanceStats.totalTime / this.performanceStats.totalCalculations
    this.performanceStats.lastCalculationTime = executionTime
  }

  /**
   * 🏃‍♂️ 强制立即计算
   */
  forceCalculation() {
    this.calculationState.lastCalculation = 0
    return this.executeCalculation()
  }

  /**
   * 🔍 获取区域统计
   */
  getAreaStats(areaNumber) {
    return this.stats.areas.get(areaNumber) || {
      factory2: 0, factory3: 0, meb: 0, total: 0, online: 0, deviceCount: 0,
      factory2Detail: {
        E5: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
      },
      factory3Detail: {
        PA: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        NF: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        A5: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        A7: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
      },
      mebDetail: {
        ID3: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        ID4: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []},
        MP21: {total: 0, rework: 0, doubleBlackRoof: 0, other: 0, devices: []}
      }
    }
  }

  /**
   * 🔍 获取车型详细统计
   */
  getModelDetail(factory, modelType) {
    let detail = null

    if (factory === '二厂' && modelType === 'E5') {
      detail = {
        factory: '二厂',
        modelType: 'E5',
        total: this.stats.factory2Detail.E5.total,
        rework: this.stats.factory2Detail.E5.rework,
        doubleBlackRoof: this.stats.factory2Detail.E5.doubleBlackRoof,
        other: this.stats.factory2Detail.E5.other,
        devices: [...this.stats.factory2Detail.E5.devices]
      }
    } else if (factory === '三厂') {
      if (this.stats.factory3Detail[modelType]) {
        detail = {
          factory: '三厂',
          modelType: modelType,
          total: this.stats.factory3Detail[modelType].total,
          rework: this.stats.factory3Detail[modelType].rework,
          doubleBlackRoof: this.stats.factory3Detail[modelType].doubleBlackRoof,
          other: this.stats.factory3Detail[modelType].other,
          devices: [...this.stats.factory3Detail[modelType].devices]
        }
      }
    } else if (factory === 'MEB') {
      if (this.stats.mebDetail[modelType]) {
        detail = {
          factory: 'MEB',
          modelType: modelType,
          total: this.stats.mebDetail[modelType].total,
          rework: this.stats.mebDetail[modelType].rework,
          doubleBlackRoof: this.stats.mebDetail[modelType].doubleBlackRoof,
          other: this.stats.mebDetail[modelType].other,
          devices: [...this.stats.mebDetail[modelType].devices]
        }
      }
    }

    return detail
  }
}

// ==================== 滑撬号码统计计算 ====================

/**
 * 计算滑撬号码大于1的总台数
 */
const calculateSkidBasedTotalCount = () => {
  let total = 0

  deviceData.value?.forEach(device => {
    if (device.skidNo) {
      const skidNoValue = parseSkidNoToNumber(device.skidNo)
      if (skidNoValue > 1) {
        total += 1 // 每个滑撬号码大于1的计为1台
      }
    }
  })

  return Math.round(total)
}

/**
 * 计算异常滑撬数量（使用延时判断）
 */
const calculateRedSkidNoCount = () => {
  let redCount = 0

  deviceData.value?.forEach(device => {
    const deviceRow = getAreaDeviceValue(0, device)
    if (deviceRow) {
      const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)
      if (skidNoValue !== 0) {
        // 检查是否需要延时判断
        const needsDelay = checkNeedsDelayCheck(deviceRow)

        // 如果不需要延时，立即判断
        if (!needsDelay) {
          const shouldBeRed = shouldShowSkidNoRedImmediate(deviceRow)
          if (shouldBeRed) {
            redCount += 1
          }
        }
        // 如果需要延时，检查延时判断结果
        else {
          const deviceKey = `${deviceRow.plc}_${deviceRow.tag}`
          const delayResult = delayCheckResults.value.get(deviceKey)
          if (delayResult && delayResult.shouldBeRed) {
            redCount += 1
          }
        }
      }
    }
  })

  return Math.round(redCount)
}

const redSkidNoCount = computed(() => calculateRedSkidNoCount())

// ==================== 响应式数据定义 ====================
const wsUrl = ref('172.21.12.73/ws/emosweb')
const socket = ref(null)
const connectionStatus = ref('disconnected')
const heartbeatCount = ref(0)
const messageCount = ref(0)
const connectionStartTime = ref(null)
const connectionDuration = ref('00:00:00')
const deviceData = ref([])
const tableLoading = ref(false)

// 设备行标识映射表
const deviceRowMap = ref(new Map())

// 设备参数配置
const deviceParams = ref([
  ...Object.values(deviceConfig.config).flat()
])

// 8区域数据分组
const areaGroupedData = ref({})

// ==================== 统计计算器实例 ====================
const statsCalculator = new OptimizedFullStatsCalculator()

// 📊 统计数据绑定
const factory2Count = computed(() => statsCalculator.stats.factory2)
const factory3Count = computed(() => statsCalculator.stats.factory3)
const mebCount = computed(() => statsCalculator.stats.meb)
const totalCount = computed(() => statsCalculator.stats.total)

// 详细统计数据绑定
const factory2Detail = computed(() => statsCalculator.stats.factory2Detail)
const factory3Detail = computed(() => statsCalculator.stats.factory3Detail)
const mebDetail = computed(() => statsCalculator.stats.mebDetail)

// 📊 滑撬号码统计
const skidBasedTotalCount = computed(() => calculateSkidBasedTotalCount())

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

// ==================== 滑撬号码颜色判断方法 ====================

/**
 * 判断滑撬号码是否需要显示为红色
 */
const shouldShowSkidNoRed = (areaNumber, device) => {
  const deviceRow = getAreaDeviceValue(areaNumber, device)

  if (!deviceRow) {
    return false
  }

  // 检查是否需要延时判断
  if (deviceRow.needsDelayCheck) {
    return false // 延时判断期间不显示红色
  }

  // 执行判断
  return shouldShowSkidNoRedImmediate(deviceRow)
}

/**
 * 获取滑撬号码标签类型
 */
const getSkidNoTagType = (areaNumber, device) => {
  const shouldBeRed = shouldShowSkidNoRed(areaNumber, device)

  if (shouldBeRed) {
    return 'danger' // 显示红色
  }

  const deviceRow = getAreaDeviceValue(areaNumber, device)
  if (deviceRow && deviceRow.hasData) {
    const skidNo = getDataSkidNo(areaNumber, device)
    const skidNoValue = parseSkidNoToNumber(skidNo)
    return skidNoValue !== 0 ? 'success' : 'info'
  }

  return 'info'
}

/**
 * 获取滑撬号码提示信息
 */
const getSkidNoTooltip = (areaNumber, device) => {
  const deviceRow = getAreaDeviceValue(areaNumber, device)
  const skidNo = getDataSkidNo(areaNumber, device)
  const skidNoValue = parseSkidNoToNumber(skidNo)

  let tooltip = `滑撬号码: ${skidNo}\n`
  tooltip += `是否计入台数: ${isSkidCountable(areaNumber, device) ? '是' : '否'}\n`
  tooltip += `最后更新时间: ${deviceRow?.skidNoUpdateTime ? formatTime(deviceRow.skidNoUpdateTime) : '未更新'}\n`

  // 检查延时状态
  if (deviceRow?.needsDelayCheck) {
    tooltip += `\n⏰ 状态: 延时判断中...\n`
    const now = Date.now()
    const updateTime = new Date(deviceRow.skidNoUpdateTime).getTime()
    const remainingTime = 500 - (now - updateTime)
    tooltip += `剩余时间: ${Math.max(0, remainingTime)}ms\n`
    tooltip += `将在 ${new Date(updateTime + 500).toLocaleTimeString()} 完成判断`
  } else {
    // 获取FIS数据显示内容
    const fisDisplay = deviceRow?.value ?
      (deviceRow.value.length > 14 ?
       deviceRow.value.substring(0, 14) :
       deviceRow.value) :
      '0'

    // 获取车型显示值和类型代码
    let carTypeDisplay = '0'
    let typeCode = ''
    let isMapped = false
    if (deviceRow?.value) {
      if (deviceRow.value.length >= 16) {
        typeCode = deviceRow.value.substring(14, 16)
        const convertedType = convertCarType(typeCode)
        carTypeDisplay = convertedType || typeCode
        isMapped = convertedType !== null
      } else {
        carTypeDisplay = `长度不足(${deviceRow.value.length}/16)`
      }
    }

    const isFISEmpty = fisDisplay === '--------------'
    const isCarTypeDash = carTypeDisplay === '--'
    const isUnmappedType = deviceRow?.value &&
                          deviceRow.value.length >= 16 &&
                          convertCarType(typeCode) === null

    tooltip += `\n--- 条件判断 ---\n`
    tooltip += `滑撬号码不等于0: ${skidNoValue !== 0 ? '是' : '否'}\n`
    tooltip += `滑撬号码: ${skidNo}\n`
    tooltip += `FIS原始数据: ${deviceRow?.value || '无数据'}\n`
    tooltip += `FIS显示数据: "${fisDisplay}"\n`
    tooltip += `FIS第15-16位代码: "${typeCode}"\n`
    tooltip += `车型显示数据: "${carTypeDisplay}"\n`
    tooltip += `车型是否映射: ${isMapped ? '是' : '否'}\n`
    tooltip += `FIS为空(14个连字符): ${isFISEmpty ? '是' : '否'}\n`
    tooltip += `车型为"--": ${isCarTypeDash ? '是' : '否'}\n`
    tooltip += `车型代码未映射: ${isUnmappedType ? '是' : '否'}\n`

    const shouldBeRed = isFISEmpty || isCarTypeDash || isUnmappedType
    if (shouldBeRed) {
      tooltip += `\n⚠️ 显示红色原因: 滑撬号码(${skidNo})不等于0 且 `
      const reasons = []
      if (isFISEmpty) reasons.push('FIS数据为空(14个连字符)')
      if (isCarTypeDash) reasons.push('车型数据为"--"')
      if (isUnmappedType) reasons.push('车型代码未映射')
      tooltip += reasons.join(' 且 ')
    } else {
      tooltip += `\n✅ 状态: 正常`
    }
  }

  return tooltip
}

// ==================== 页面控制方法 ====================

/**
 * 切换页面
 */
const switchPage = (page) => {
  currentPage.value = page
  if (page === 'area0') {
    ElMessage.success('已切换到Area0监控页面')
  } else {
    ElMessage.success('已切换到数据看板页面')
  }
}

/**
 * 显示车型详细数据
 */
const showModelDetail = (factory, modelType, type = null) => {
  const detail = statsCalculator.getModelDetail(factory, modelType)
  if (detail) {
    currentModelDetail.value = detail
    modelDetailTitle.value = `${factory}${modelType}车型详细数据`
    showModelDetailDialog.value = true

    if (type) {
      console.log(`显示${factory}${modelType}的${type}类型数据`)
    }
  } else {
    ElMessage.warning(`未找到${factory}${modelType}车型的数据`)
  }
}

/**
 * 获取工厂标签类型
 */
const getFactoryTagType = (factory) => {
  switch (factory) {
    case '二厂':
      return 'warning'
    case '三厂':
      return 'danger'
    case 'MEB':
      return 'success'
    default:
      return 'info'
  }
}

/**
 * 获取类型标签类型
 */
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

/**
 * 获取类型显示文本
 */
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

/**
 * 导出数据
 */
const exportData = () => {
  const area0Devices = getAreaDevices(0)
  const exportData = area0Devices.map(device => {
    const deviceValue = getAreaDeviceValue(0, device)
    return {
      PLC设备: device.plc,
      滚床编号: device.RBindex || '-',
      FIS数据: deviceValue?.value || '0',
      车型: deviceValue?.value && deviceValue.value.length >= 16
          ? convertCarType(deviceValue.value.substring(14, 16))
          : '未知',
      返工: deviceValue?.value && deviceValue.value.length >= 28
          ? (deviceValue.value.charAt(27) === '1' ? '1' : '0')
          : '0',
      二次黑顶: deviceValue?.value && deviceValue.value.length >= 28
          ? (deviceValue.value.charAt(27) === '2' ? '1' : '0')
          : '-',
      滑撬号码: getDataSkidNo(0, device),
      是否计入台数: isSkidCountable(0, device) ? '是' : '否',
      状态: getStatusText(deviceValue?.connectionStatus),
      最后更新时间: deviceValue?.lastUpdateTime
          ? formatTime(deviceValue.lastUpdateTime)
          : '未更新'
    }
  })

  // 创建CSV内容
  const csvContent = [
    Object.keys(exportData[0]).join(','),
    ...exportData.map(row => Object.values(row).join(','))
  ].join('\n')

  // 创建下载链接
  const blob = new Blob(['\uFEFF' + csvContent], {type: 'text/csv;charset=utf-8;'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `Area0_设备数据_${new Date().toISOString().split('T')[0]}.csv`
  link.click()

  ElMessage.success('数据已导出为CSV文件')
}

// ==================== 表格数据初始化方法 ====================

/**
 * 初始化设备数据表格
 */
const initializeDeviceTable = () => {
  console.log('正在初始化设备数据表格...')
  console.log('设备参数总数:', deviceParams.value.length)

  deviceData.value = []
  deviceRowMap.value.clear()

  // 检查配置文件
  let validConfigCount = 0
  deviceParams.value.forEach((param, index) => {
    // 验证配置
    if (param.DataSkidNo) {
      validConfigCount++
      if (index < 3) {
        console.log(`设备${index}配置正确:`, {
          plc: param.plc,
          RBindex: param.RBindex,
          tag: param.tag,
          DataSkidNo: param.DataSkidNo
        })
      }
    } else {
      console.error(`❌ 设备${index} (${param.RBindex}) 缺少DataSkidNo配置!`)
    }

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
      skidNoUpdateTime: null
    }

    deviceData.value.push(deviceRow)
    deviceRowMap.value.set(deviceKey, index)
  })

  console.log(`✅ 表格初始化完成，共创建 ${deviceData.value.length} 个设备监控行`)
  console.log(`📊 正确配置DataSkidNo的设备: ${validConfigCount}/${deviceData.value.length}`)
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
      index: rowIndex
    }
  }

  return null
}

/**
 * 根据DataSkidNo查找设备
 */
const findDeviceByDataSkidNo = (plc, dataSkidNoTag) => {
  // 处理可能的标签格式问题
  const normalizedTag = dataSkidNoTag.startsWith('.') ? dataSkidNoTag.substring(1) : dataSkidNoTag
  const fullTag = '.' + normalizedTag

  // 查找匹配的设备
  for (let i = 0; i < deviceData.value.length; i++) {
    const device = deviceData.value[i]

    // 直接匹配DataSkidNo字段
    if (device.plc === plc && device.DataSkidNo === fullTag) {
      return {
        row: device,
        index: i
      }
    }
  }

  // 如果没有精确匹配，尝试模糊匹配
  for (let i = 0; i < deviceData.value.length; i++) {
    const device = deviceData.value[i]
    if (device.plc === plc && device.DataSkidNo &&
        device.DataSkidNo.includes(normalizedTag)) {
      console.log(`🔍 模糊匹配到设备: ${device.RBindex}, DataSkidNo: ${device.DataSkidNo}`)
      return {
        row: device,
        index: i
      }
    }
  }

  return null
}

/**
 * 获取滑撬号码（格式化4位数）
 */
const getDataSkidNo = (areaNumber, device) => {
  const deviceRow = getAreaDeviceValue(areaNumber, device)
  if (deviceRow && deviceRow.skidNo !== null && deviceRow.skidNo !== undefined) {
    // 移除非数字字符，只保留数字
    const cleanSkidNo = deviceRow.skidNo.toString().replace(/\D/g, '')
    // 如果完全是0或空，显示0000
    if (!cleanSkidNo || parseInt(cleanSkidNo) === 0) {
      return '0000'
    }
    // 格式化为4位数
    return cleanSkidNo.padStart(4, '0')
  }
  return '0000'
}

/**
 * 判断滑撬号码是否计入台数（大于1算1台）
 */
const isSkidCountable = (areaNumber, device) => {
  const deviceRow = getAreaDeviceValue(areaNumber, device)
  if (deviceRow && deviceRow.skidNo) {
    const skidNoValue = parseSkidNoToNumber(deviceRow.skidNo)
    return skidNoValue > 1
  }
  return false
}

/**
 * 解析滑撬号码为数字
 */
const parseSkidNoToNumber = (skidNo) => {
  if (!skidNo) return 0

  // 移除非数字字符
  const cleanValue = skidNo.toString().replace(/\D/g, '')

  // 尝试解析为数字
  const numericValue = parseInt(cleanValue)

  return isNaN(numericValue) ? 0 : numericValue
}

/**
 * 根据区域和设备获取实时数据值
 */
const getAreaDeviceValue = (areaNumber, device) => {
  const deviceRow = findDeviceRow(device.plc, device.tag)
  if (deviceRow) {
    const { row } = deviceRow

    // 检查是否需要延时判断
    const needsDelayCheck = checkNeedsDelayCheck(row)

    return {
      ...row,
      skidNo: row.skidNo || '0000',
      skidNoUpdateTime: row.skidNoUpdateTime,
      needsDelayCheck,
      shouldShowRed: needsDelayCheck ? false : shouldShowSkidNoRedImmediate(row)
    }
  }
  return {
    value: null,
    skidNo: '0000',
    skidNoUpdateTime: null,
    connectionStatus: 'waiting',
    hasData: false,
    updateCount: 0,
    needsDelayCheck: false,
    shouldShowRed: false
  }
}

/**
 * 按区域分组设备数据并按sequence排序
 */
const groupDevicesByArea = () => {
  console.log('正在按区域分组设备数据...')

  areaGroupedData.value = {}

  deviceParams.value.forEach(device => {
    const area = device.area !== undefined ? device.area : 0

    if (!areaGroupedData.value[area]) {
      areaGroupedData.value[area] = []
    }

    areaGroupedData.value[area].push(device)
  })

  Object.keys(areaGroupedData.value).forEach(area => {
    areaGroupedData.value[area].sort((a, b) => {
      const seqA = a.sequence || 0
      const seqB = b.sequence || 0
      return seqA - seqB
    })
  })

  console.log('区域分组完成：', areaGroupedData.value)
  console.log(`共分为${Object.keys(areaGroupedData.value).length}个区域`)

  Object.keys(areaGroupedData.value).forEach(area => {
    console.log(`区域${area}: ${areaGroupedData.value[area].length}个设备`)
  })
}

/**
 * 获取指定区域的设备数据
 */
const getAreaDevices = (areaNumber) => {
  return areaGroupedData.value[areaNumber] || []
}

/**
 * 获取区域统计
 */
const getAreaSkidStats = (areaNumber) => {
  return statsCalculator.getAreaStats(areaNumber)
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
  console.log('✅ WebSocket连接已建立')
  connectionStatus.value = 'connected'
  connectionStartTime.value = new Date()
  tableLoading.value = false
  startDurationTimer()

  ElNotification({
    title: '连接成功',
    message: 'WebSocket连接已建立，开始订阅设备数据',
    type: 'success'
  })

  // 记录所有发送的消息
  const originalSend = socket.value.send
  socket.value.send = function(data) {
    console.log(`📤 WebSocket发送消息:`, JSON.parse(data))
    return originalSend.call(this, data)
  }

  // 分批发送订阅，避免堵塞
  const batchSize = 10
  const totalDevices = deviceParams.value.length

  console.log(`📤 开始分批订阅 ${totalDevices} 个设备...`)

  for (let i = 0; i < totalDevices; i += batchSize) {
    setTimeout(() => {
      const batch = deviceParams.value.slice(i, i + batchSize)
      batch.forEach(param => {
        sendDeviceSubscription(param)
      })
      console.log(`📦 发送第 ${Math.floor(i/batchSize) + 1} 批订阅 (${batch.length}个设备)`)
    }, i * 200)
  }

  startHeartbeat()
}

/**
 * WebSocket消息接收处理
 */
const onSocketMessage = (event) => {
  messageCount.value++

  try {
    const data = JSON.parse(event.data)

    console.log('📨 收到WebSocket消息:', {
      tag: data.tag,
      value: data.value,
      length: data.value?.length
    })

    if (data.tag && data.tag.includes('.')) {
      const tagParts = data.tag.split('.')
      const extractedPlc = tagParts[0]
      const extractedTag = '.' + tagParts.slice(1).join('.')

      console.log(`🔍 解析数据 - PLC: "${extractedPlc}", Tag: "${extractedTag}", 值: "${data.value}"`)

      // 检查是否是滑撬号码数据
      const isSkidNoData = data.tag.includes('SkidNo') ||
                          data.tag.includes('SKID') ||
                          data.tag.includes('skid')

      const currentTime = new Date()

      if (isSkidNoData) {
        // 处理滑撬号码数据
        console.log(`🎯 处理滑撬号码数据...`)
        const deviceResult = findDeviceByDataSkidNo(extractedPlc, extractedTag)

        if (deviceResult) {
          const { row } = deviceResult
          const deviceKey = `${row.plc}_${row.tag}`
          const oldValue = row.skidNo
          const newValue = data.value || '0000'

          row.skidNo = newValue
          row.skidNoUpdateTime = currentTime

          console.log(`✅ 更新滑撬号码 - ${row.plc} (${row.RBindex}): ${oldValue || 'null'} -> ${newValue}`)

          // 设置延时判断计时器
          if (parseSkidNoToNumber(newValue) !== 0) {
            console.log(`⏰ 设置延时判断计时器: ${deviceKey}`)
            setupDelayCheck(deviceKey, row)
          }
        } else {
          console.warn(`⚠️  未找到匹配的滑撬号码设备! PLC: ${extractedPlc}, Tag: ${extractedTag}`)
        }
      } else {
        // 处理车身ID数据
        const deviceResult = findDeviceRow(extractedPlc, extractedTag)

        if (deviceResult) {
          const { row } = deviceResult
          row.value = data.value || 'N/A'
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

          console.log(`✅ 更新车身ID - ${row.plc} (${row.RBindex}): ${row.value.substring(0, 20)}...`)

          const deviceKey = `${extractedPlc}_${extractedTag}`
          statsCalculator.onDeviceDataChange(deviceKey)
        }
      }
    }

  } catch (error) {
    console.error('❌ 数据解析失败:', error)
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
    type: 'warning'
  })

  // 清理所有延时计时器
  delayCheckTimers.value.forEach((timer, key) => {
    clearTimeout(timer)
  })
  delayCheckTimers.value.clear()
  deviceDelayStatus.value.clear()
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
    // 主数据订阅
    const mainRequest = {
      id: param.id || "",
      type: param.type || "advise",
      plc: param.plc,
      tag: param.tag
    }

    console.log(`📤 发送主数据订阅请求:`, {
      plc: param.plc,
      tag: param.tag,
      RBindex: param.RBindex
    })

    socket.value.send(JSON.stringify(mainRequest))

    // 滑撬号码订阅
    if (param.DataSkidNo) {
      setTimeout(() => {
        const skidNoRequest = {
          id: param.id || "",
          type: param.type || "advise",
          plc: param.plc,
          tag: param.DataSkidNo
        }

        console.log(`🚀 正在发送滑撬号码订阅请求:`, skidNoRequest)

        try {
          socket.value.send(JSON.stringify(skidNoRequest))
          console.log(`✅ 滑撬号码订阅已发送: ${param.plc} - ${param.DataSkidNo}`)
        } catch (error) {
          console.error(`❌ 发送滑撬号码订阅失败:`, error)
        }
      }, 50)
    } else {
      console.error(`❌ 设备 ${param.RBindex} 没有配置DataSkidNo!`)
    }
  } else {
    console.warn(`⚠️  WebSocket未连接，状态: ${socket.value?.readyState}`)
  }
}

// ==================== 新增工具函数 ====================

/**
 * 🔧 从数据值中获取工作类型（返工、二次黑顶、其它）
 */
const getWorkTypeFromValue = (value) => {
  if (!value || value.length < 28) {
    return {type: 'other', code: '0'}
  }

  const typeCode = value.charAt(27)

  if (typeCode === '1') {
    return {type: 'rework', code: '1'}
  } else if (typeCode === '2') {
    return {type: 'doubleBlackRoof', code: '2'}
  } else {
    return {type: 'other', code: '0'}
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
        type: "info",
        info: "alive"
      })
      socket.value.send(heartbeatMsg)
      heartbeatCount.value++
      console.log('发送心跳保活信号:', heartbeatCount.value)
    } else {
      clearInterval(heartbeatTimer)
    }
  }, 2000)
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

// ==================== 计算和颜色方法 ====================

/**
 * 计算雪橇数量
 */
const calculateSkidCount = (factor, value, weight) => {
  const numValue = parseFloat(value)
  const weightNum = parseFloat(weight || 0)

  if (isNaN(numValue) || numValue <= 0) {
    return 0
  }

  if (weightNum === 2) {
    return 1
  }

  if (numValue < 5999 && weightNum === 1) {
    return 1
  }

  if (factor && typeof factor === 'object') {
    if (numValue > 5999) {
      const factorE5 = parseFloat(factor.e5 || 0)
      return isNaN(factorE5) ? 0 : 1 * factorE5
    } else {
      const factorNorm = parseFloat(factor.norm || 0)
      return isNaN(factorNorm) ? 0 : 1 * factorNorm
    }
  }

  const factorNum = parseFloat(factor)
  return isNaN(factorNum) ? 0 : 1 * factorNum
}

/**
 * 根据数据值获取颜色类型
 */
const getValueColorType = (value) => {
  const numValue = parseFloat(value)
  if (isNaN(numValue)) return 'info'

  if (numValue > 5999) {
    return 'warning'
  } else if (numValue > 0) {
    return 'success'
  } else if (numValue === 0) {
    return 'info'
  } else {
    return 'danger'
  }
}

/**
 * 根据两位数据转换车型
 */
const convertCarType = (typeCode) => {
  if (!typeCode || typeCode.length !== 2) {
    return null // 返回null，表示无法识别车型
  }

  const typeMap = {
    // 三厂车型
    '2M': 'PA',
    '2N': 'PA',
    '2E': 'PA',
    'IM': 'NF',
    'IE': 'NF',
    'SS': 'A7',
    'VS': 'A5',
    'VH': 'A5',

    // MEB车型
    '3M': 'ID4',
    'HM': 'ID3',
    'HC': 'ID3',
    'DM': 'MP21',

    // 二厂车型
    'XV': 'E5'
  }

  const mappedType = typeMap[typeCode]
  return mappedType || null // 无法识别的返回null
}

/**
 * 🚗 从数据值中提取车型信息
 */
const getCarTypeFromValue = (value) => {
  if (!value || value.length < 16) {
    return '未知'
  }

  const typeCode = value.substring(14, 16)
  const carType = convertCarType(typeCode)
  return carType || typeCode // 如果无法识别，返回原始代码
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
    second: '2-digit'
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
 */
const clearData = () => {
  deviceData.value.forEach(row => {
    row.value = null
    row.connectionStatus = 'waiting'
    row.lastUpdateTime = null
    row.hasData = false
    row.updateCount = 0
    row.timestamp = null
    row.quality = null
    row.source = null
    row.serverTimestamp = null
    row.skidNo = '0000'
    row.skidNoUpdateTime = null
  })
  messageCount.value = 0

  statsCalculator.forceCalculation()

  ElMessage.success('数据已清空，设备状态已重置')
}

/**
 * 刷新数据
 */
const refreshData = () => {
  if (socket.value && socket.value.readyState === WebSocket.OPEN) {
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

/**
 * 验证设备配置
 */
const validateDeviceConfigs = () => {
  console.log('🔍 验证设备配置...')

  const total = deviceParams.value.length
  let withDataSkidNo = 0
  let withoutDataSkidNo = 0

  deviceParams.value.forEach((param, index) => {
    if (param.DataSkidNo) {
      withDataSkidNo++
      if (index < 5) {
        console.log(`✅ 设备${index}: ${param.RBindex} 有DataSkidNo配置`)
      }
    } else {
      withoutDataSkidNo++
      console.error(`❌ 设备${index}: ${param.RBindex} 缺少DataSkidNo配置!`)
    }
  })

  console.log(`📊 配置统计: ${withDataSkidNo}/${total} 有DataSkidNo配置`)
  console.log(`📊 配置统计: ${withoutDataSkidNo}/${total} 缺少DataSkidNo配置`)
}

// ==================== 生命周期钩子 ====================
onMounted(() => {
  console.log('WebSocket数据采集演示系统已加载')
  initializeDeviceTable()
  validateDeviceConfigs()
  groupDevicesByArea()

  console.log('🔄 初始化统计计算器...')
  statsCalculator.forceCalculation()

  setTimeout(() => {
    console.log('正在自动连接WebSocket服务器...')
    connectWebSocket()
  }, 1000)
})

onUnmounted(() => {
  if (socket.value) {
    socket.value.close()
  }
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
  }
  if (durationTimer) {
    clearInterval(durationTimer)
  }

  // 清理所有延时计时器
  delayCheckTimers.value.forEach((timer, key) => {
    clearTimeout(timer)
  })
  delayCheckTimers.value.clear()
})
</script>

<style scoped>
/* 这是完整的样式部分，与之前完全相同，没有修改 */
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-attachment: fixed;
}

.system-header {
  background: rgba(255, 255, 255, 0.95);
  color: #303133;
  height: 70px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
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
}

.page-switch {
  display: flex;
  gap: 10px;
}

.page-switch .el-button {
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.page-switch .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.system-title {
  display: flex;
  align-items: center;
  font-size: 22px;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.title-icon {
  margin-right: 12px;
  font-size: 28px;
  color: #667eea;
}

.connection-status {
  font-size: 14px;
}

.main-container {
  flex: 1;
  padding: 20px;
  gap: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-attachment: fixed;
}

.data-card {
  height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.data-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow: hidden;
  min-height: 0;
}

.data-card .el-card__header {
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px 20px 0 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
}

.header-title .el-icon {
  font-size: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.header-actions .el-button {
  border-radius: 20px;
  padding: 8px 16px;
  transition: all 0.3s ease;
}

.header-actions .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.data-display {
  padding: 0;
}

/* ==================== 数据看板页面样式 ==================== */
.dashboard-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.total-stat-label {
  font-size: 18px;
  color: #000000 !important;
  font-weight: 600;
  letter-spacing: 1px;
}
.factory3-card {
  background: orange;
  border: 2px solid #FFA500;
  box-shadow: 0 6px 16px rgba(255, 165, 0, 0.15);
}

.factory2-card {
   background:mediumpurple;
  border: 2px solid #FFA500;
  box-shadow: 0 6px 16px rgba(255, 165, 0, 0.15);
}

.meb-card {
   background: mediumseagreen;
  border: 2px solid #FFA500;
  box-shadow: 0 6px 16px rgba(255, 165, 0, 0.15);
}

.total-stat-value {
  font-size: 42px;
  font-weight: 900;
  color: blue;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  line-height: 1;
  margin-bottom: 5px;
}

/* 详细数据看板 */
.detailed-dashboard {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: auto;
  gap: 15px;
  min-height: 0;
  margin-top: 0px;
  align-items: start;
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
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.detailed-card .el-card__header {
  background: transparent;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
}

.detailed-card-header {
  color: #000000 !important;
  background: rgba(255, 255, 255, 0.3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.4);
}

.detailed-card-header .el-icon {
  font-size: 18px;
}

.detailed-card .el-card__body {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

/* 详细统计容器 */
.detailed-stats-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding-right: 5px;
}

.detailed-stats-container.single-model {
  justify-content: center;
}

/* 车型统计部分 */
.model-stats-section {
  padding: 0px 0px;
  margin-bottom: 0px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.08);
  min-height: 60px;
  display: flex;
  flex-direction: column;
}

.model-stats-section:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.model-title {
  color: black;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
  text-align: center;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  height: 18px;
  line-height: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 车型统计网格 */
.model-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
  flex: 1;
  align-content: center;
  grid-auto-rows: minmax(30px, auto);
}

.model-stat-item {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  padding: 6px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: 1px solid transparent;
  min-height: 30px;
}

.model-stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

.model-stat-item.rework:hover {
  border-color: #ef4444;
}

.model-stat-item.black-roof:hover {
  border-color: #f59e0b;
}

.model-stat-item.other:hover {
  border-color: #10b981;
}

.model-stat-label {
  color: black;
  font-size: 10px;
  font-weight: 500;
  margin-bottom: 4px;
  text-align: center;
}

.model-stat-value {
  color: black;
  font-size: 14px;
  font-weight: 800;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  line-height: 1.2;
}

/* 特殊类型样式 */
.model-stat-item.rework {
  background: rgba(239, 68, 68, 0.2);
}

.model-stat-item.black-roof {
  background: rgba(245, 158, 11, 0.2);
}

.model-stat-item.other {
  background: rgba(16, 185, 129, 0.2);
}

/* ==================== Area0监控页面样式 ==================== */
.area0-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 表格容器 */
.area-table-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: calc(100vh - 300px);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #303133;
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}

.table-title .el-icon {
  color: #409EFF;
  font-size: 20px;
}

.table-stats {
  display: flex;
  gap: 10px;
}

.table-stats .el-tag {
  border-radius: 20px;
  padding: 6px 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.table-stats .el-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

/* 统一滚动容器样式 */
.unified-scroll-container {
  flex: 1;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.95);
  padding: 15px;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.1);
  overflow: auto;
  min-height: 0;
}

.unified-scroll-container::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.unified-scroll-container::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 5px;
}

.unified-scroll-container::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.5);
  border-radius: 5px;
}

.unified-scroll-container::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.8);
}

/* Element Plus 表格样式 */
.fullscreen-area-table {
  font-size: 12px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.fullscreen-area-table :deep(.el-table__header th.el-table__cell) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 13px;
  font-weight: 700;
  padding: 12px 8px;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.fullscreen-area-table :deep(.el-table__header th.el-table__cell:last-child) {
  border-right: none;
}

.fullscreen-area-table :deep(.el-table__body td.el-table__cell) {
  font-size: 12px;
  padding: 10px 8px;
  color: #666;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.fullscreen-area-table :deep(.el-table__row:hover) {
  background: #e8f4f8 !important;
}

.fullscreen-area-table :deep(.el-table__row--striped) {
  background: rgba(0, 0, 0, 0.02);
}

.fullscreen-area-table :deep(.el-table__row--striped:hover) {
  background: #e8f4f8 !important;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.online) {
  background-color: rgba(16, 185, 129, 0.05);
  border-left: 4px solid #10b981;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.waiting) {
  background-color: rgba(245, 158, 11, 0.05);
  border-left: 4px solid #f59e0b;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.offline) {
  background-color: rgba(239, 68, 68, 0.05);
  border-left: 4px solid #ef4444;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.online:hover) {
  background-color: rgba(16, 185, 129, 0.1) !important;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.waiting:hover) {
  background-color: rgba(245, 158, 11, 0.1) !important;
}

.fullscreen-area-table :deep(.el-table__body .el-table__row.offline:hover) {
  background-color: rgba(239, 68, 68, 0.1) !important;
}

.fullscreen-area-table :deep(.el-table__body-wrapper) {
  flex: 1;
  overflow: auto;
  min-height: 200px;
}

.fullscreen-area-table :deep(.el-table__header-wrapper) {
  position: sticky;
  top: 0;
  z-index: 10;
}

/* ==================== 车型详细数据对话框样式 ==================== */
.model-detail-container {
  padding: 20px;
}

.model-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f2f5;
}

.model-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.model-info h3 {
  margin: 0;
  font-size: 22px;
  color: #303133;
  font-weight: 700;
}

.detail-total {
  font-size: 16px;
  color: #606266;
}

.total-value {
  font-size: 28px;
  font-weight: 900;
  color: #409eff;
  margin-left: 8px;
}

/* 详细统计网格 */
.detail-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.detail-stat-item {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: 2px solid transparent;
}

.detail-stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.detail-stat-item.total:hover {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.05);
}

.detail-stat-item.rework:hover {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.05);
}

.detail-stat-item.black-roof:hover {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.05);
}

.detail-stat-item.other:hover {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.05);
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 600;
}

.stat-value {
  font-size: 32px;
  font-weight: 900;
  color: #303133;
}

/* 特殊类型颜色 */
.detail-stat-item.total .stat-value {
  color: #409eff;
}

.detail-stat-item.rework .stat-value {
  color: #ef4444;
}

.detail-stat-item.black-roof .stat-value {
  color: #f59e0b;
}

.detail-stat-item.other .stat-value {
  color: #10b981;
}

/* 验证公式 */
.validation-formula {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  border-left: 4px solid #409eff;
}

.formula-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.formula-label {
  color: #606266;
  font-weight: 600;
}

.formula-value {
  color: #303133;
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

.validation-formula .el-tag {
  display: block;
  margin-top: 12px;
  width: fit-content;
  padding: 8px 16px;
  font-weight: 600;
}

/* 设备列表 */
.device-list {
  margin-top: 24px;
}

.device-list h4 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.fis-value {
  font-family: 'Courier New', monospace;
  font-size: 11px;
}

.skid-no {
  font-family: 'Courier New', monospace;
  font-weight: bold;
  color: #10b981;
}

/* 工具类 */
.text-gray-400 {
  color: #9ca3af;
}

/* 延时判断详情样式 */
.delay-check-details {
  padding: 10px;
}

.delay-stats {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.delay-stats .el-tag {
  border-radius: 20px;
  padding: 8px 16px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 1920px) {
  .total-stat-value {
    font-size: 48px;
  }

  .model-stat-value {
    font-size: 18px;
  }

  .stat-value {
    font-size: 28px;
  }
}

@media (max-width: 1440px) {
  .total-stat-value {
    font-size: 42px;
  }

  .total-stat-label {
    font-size: 16px;
  }

  .detailed-dashboard {
    gap: 15px;
  }

  .model-stat-value {
    font-size: 16px;
  }

  .stat-value {
    font-size: 24px;
  }
}

@media (max-width: 1200px) {
  .detailed-dashboard {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .detail-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .system-title {
    font-size: 18px;
  }

  .header-content {
    padding: 0 15px;
  }

  .header-left {
    gap: 15px;
  }

  .page-switch {
    display: none;
  }

  .table-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .table-stats {
    width: 100%;
    justify-content: flex-start;
  }

  .header-actions {
    flex-wrap: wrap;
    justify-content: center;
  }

  .header-actions .el-button {
    margin-bottom: 5px;
    flex: 1;
    min-width: 100px;
  }

  .model-stats-grid {
    grid-template-columns: 1fr;
  }

  .detail-stats {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .main-container {
    padding: 10px;
  }

  .total-stat-value {
    font-size: 32px;
  }

  .unified-scroll-container {
    padding: 10px;
  }

  .fullscreen-area-table :deep(.el-table__header th.el-table__cell) {
    padding: 8px 4px;
    font-size: 11px;
  }

  .fullscreen-area-table :deep(.el-table__body td.el-table__cell) {
    padding: 6px 4px;
    font-size: 11px;
  }

  .model-detail-header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }

  .model-info {
    flex-direction: column;
    gap: 8px;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.total-stat-card,
.detailed-card {
  animation: fadeIn 0.5s ease-out forwards;
}

/* 加载状态 */
.table-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.table-loading .el-loading-spinner {
  color: #667eea;
}

/* === 表格对齐修复 === */
:deep(.el-table) {
  table-layout: fixed !important;
}

:deep(.el-table th.el-table__cell) {
  background-color: #f5f7fa !important;
  font-weight: 600 !important;
  text-align: center !important;
  padding: 12px 0 !important;
}

:deep(.el-table td.el-table__cell) {
  text-align: center !important;
  padding: 10px 0 !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}

/* 确保表格内容不会撑开单元格 */
:deep(.el-table__body-wrapper .el-table__cell) {
  overflow: hidden !important;
}

/* 优化标签样式 */
:deep(.el-tag) {
  max-width: 100% !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
  display: inline-block !important;
}

/* 更新时间列样式 */
.update-time {
  font-size: 11px !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

/* 确保表格列对齐 */
:deep(.el-table--scrollable-y .el-table__body-wrapper) {
  overflow-x: hidden !important;
}

/* 固定列宽，防止内容撑开 */
:deep(.el-table__header colgroup col) {
  width: auto !important;
}

:deep(.el-table__body colgroup col) {
  width: auto !important;
}

/* 表格容器优化 */
.unified-scroll-container {
  width: 100% !important;
  overflow-x: auto !important;
}

.fullscreen-area-table {
  min-width: 1200px !important;
}
</style>