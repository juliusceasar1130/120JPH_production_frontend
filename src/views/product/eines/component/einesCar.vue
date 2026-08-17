<template>
  <el-card style="margin: 0px 0px; background-color: whitesmoke">
    <!---头:切换、时间-->

    <div class="header">
      <div>
        <el-radio-group v-model="lineSelect" size="large" @change="changeLine">
          <el-radio
            v-for="(line, index) in transformedLines"
            :key="index"
            :label="index"
            size="large"
            border
          >
            {{ line.label }}
          </el-radio>
        </el-radio-group>
      </div>
      <div class="time" style="font-family: Arial, sans-serif">
        当前时间：{{ time }}
      </div>
    </div>

    <!--P1数据显示部分-->

    <div v-loading="loadingx" class="statistic_card">
      <el-card class="statistic_style1">
        <p class="text">最近洗喷杯</p>
        {{ last1.index.split(',')[0].replace('[', '') }}
      </el-card>
      <el-card class="statistic_style11">
        <p class="text">过车数量</p>
        {{ last1.cars }}
      </el-card>
      <el-card class="statistic_style2">
        <p class="text">上次过车数量</p>
        {{ last2.cars }}
      </el-card>
      <el-card class="statistic_style2">
        <p class="text">上次平均缺陷</p>
        {{ last2.Defect_Count }}
      </el-card>
    </div>
    <!-- *****最近三台****** -->
    <el-row>
      <el-col :span="8">
        <div class="grid-content">
          <p class="LatestUnit">最新第1台</p>
          <p class="TextCarLineStyle">
            {{ modelMap(positionLast1?.model) }}
          </p>
          <el-tag size="large" class="CarTimesColor">
            颜色： {{ positionLast1?.colorCode }}
          </el-tag>
          <el-tag size="large" class="CarTimesColor">
            车身号：{{ positionLast1?.serialNumber }}
          </el-tag>
          <!-- <el-tag size="large" class='CarTimesColor'>
            雪橇号：{{'1234' }}
          </el-tag> -->
          <p class="CarTimesColor">{{ positionLast1?.dateTime }}</p>
          <p class="TextStyle">总缺陷: {{ positionLast1?.defectCount }}</p>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content">
          <p class="LatestUnit">最新第2台</p>
          <p class="TextCarLineStyle">
            {{ modelMap(positionLast2?.model) }}
          </p>
          <el-tag size="large" class="CarTimesColor">
            颜色： {{ positionLast2?.colorCode }}
          </el-tag>
          <el-tag size="large" class="CarTimesColor">
            车身号：{{ positionLast2?.serialNumber }}
          </el-tag>
          <!-- <el-tag size="large" class='CarTimesColor'>
            雪橇号：{{'1234' }}
          </el-tag> -->
          <p class="CarTimesColor">{{ positionLast2?.dateTime }}</p>
          <p class="TextStyle">总缺陷: {{ positionLast2?.defectCount }}</p>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content">
          <p class="LatestUnit">最新第3台</p>
          <p class="TextCarLineStyle">
            {{ modelMap(positionLast3?.model) }}
          </p>
          <el-tag size="large" class="CarTimesColor">
            颜色： {{ positionLast3?.colorCode }}
          </el-tag>
          <el-tag size="large" class="CarTimesColor">
            车身号：{{ positionLast3?.serialNumber }}
          </el-tag>
          <!-- <el-tag size="large" class='CarTimesColor'>
            雪橇号：{{'1234' }}
          </el-tag> -->
          <p class="CarTimesColor">{{ positionLast3?.dateTime }}</p>
          <p class="TextStyle">总缺陷: {{ positionLast3?.defectCount }}</p>
        </div>
      </el-col>
    </el-row>

    <!--三个图片-->
    <el-row style="width: 100%; align-content: space-between">
      <el-col :span="8" style="border-radius: 10px">
        <div>
          <SmallCarLayout :title="propsname1"></SmallCarLayout>
        </div>
      </el-col>
      <el-col :span="8">
        <div style="position: relative">
          <SmallCarLayout :title="propsname2"></SmallCarLayout>
        </div>
      </el-col>
      <el-col :span="8">
        <div>
          <SmallCarLayout :title="propsname3"></SmallCarLayout>
        </div>
        <br />
        <br />
        <br />
      </el-col>
    </el-row>
  </el-card>

  <el-dialog
    v-model="dialogVisible"
    title="缺陷检测示意图"
    style="width: 80%; height: 80%"
    draggable
  >
    <!-- <div><el-tag style="margin: 5px 5px">序号：{{123 }}</el-tag>
          <el-tag style="margin: 5px 5px">
            雪橇号：{{456 }}
          </el-tag>
          <el-tag style="margin: 5px 5px">
            车身号：{{ 789}}
          </el-tag></div> -->
    <!--  <span>It's a draggable Dialog</span> -->
    <div class="box-top">
      <div class="box-top-1">
        <div>
          <img
            src="./carlayout/tailgate.png"
            alt=""
            style="
              position: absolute;
              top: 30%; /* 垂直居中 */
              left: 30%; /* 水平居中 */
              transform: translate(-50%, -50%); /* 以图片中心为基准进行偏移 */
              width: 20vw; /* 图片宽度 */
              height: 35vh; /* 图片高度 */
              margin: 2px 2px;
            "
          />
          <div class="box-top-1-L">
            <div class="chl_box">
              <span>part:13</span>
              <br />

              <span>缺陷数量：{{ 2 }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="box-top-1">
        <div>
          <img
            src="./carlayout/roof.png"
            alt=""
            style="
              position: absolute;
              top: 30%; /* 垂直居中 */
              left: 50%; /* 水平居中 */
              transform: translate(-50%, -50%); /* 以图片中心为基准进行偏移 */
              width: 15vw; /* 图片宽度 */
              height: 20vh; /* 图片高度 */
              margin: 2px 2px;
            "
          />
          <div class="box-top-1-M">
            <div class="chl_box">
              <span>part:11</span>
              <br />

              <span>缺陷数量：{{ 2 }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="box-top-1">
        <div>
          <img
            src="./carlayout/hood.png"
            alt=""
            style="
              position: absolute;
              top: 30%; /* 垂直居中 */
              right: 15%; /* 水平居中 */
              transform: translate(-50%, -50%); /* 以图片中心为基准进行偏移 */
              width: 11vw; /* 图片宽度 */
              height: 30vh; /* 图片高度 */
              margin: 2px 2px;
            "
          />
          <div class="box-top-1-R">
            <div class="chl_box">
              <span>part:12</span>
              <br />

              <span>缺陷数量：{{ 2 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="box-bottom">
      <div class="box-top-2">
        <div>
          <img
            src="./carlayout/left.png"
            alt=""
            style="
              position: absolute;
              top: 65%; /* 垂直居中 */
              left: 30%; /* 水平居中 */
              transform: translate(-50%, -50%); /* 以图片中心为基准进行偏移 */
              width: 28vw; /* 图片宽度 */
              height: 20vh; /* 图片高度 */
              margin: 2px 2px;
            "
          />

          <div class="part-10">
            <div class="part-10-1">
              <span>part:10</span>
              <br />

              <span>总缺陷：{{ 2 }}</span>
            </div>
          </div>
        </div>
        <div class="box">
          <div class="chl_box">
            <span>part:6</span>
            <br />
            <span>总缺陷：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:7</span>
            <br />
            <span>总缺陷：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:8</span>
            <br />
            <span>总缺陷：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:9</span>
            <br />
            <span>总缺陷：{{ 2 }}</span>
          </div>
        </div>
      </div>
      <div class="box-top-2">
        <div>
          <img
            src="./carlayout/right.png"
            alt=""
            style="
              position: absolute;
              top: 65%; /* 垂直居中 */
              right: -4%; /* 水平居中 */
              transform: translate(-50%, -50%); /* 以图片中心为基准进行偏移 */
              width: 28vw; /* 图片宽度 */
              height: 21vh; /* 图片高度 */
              margin: 2px 2px;
            "
          />
          <div class="part-5">
            <div class="part-5-1">
              <span>part:5</span>
              <br />

              <span>缺陷数量：{{ 2 }}</span>
            </div>
          </div>
        </div>

        <div class="box">
          <div class="chl_box">
            <span>part:4</span>
            <br />
            <span>缺陷数量：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:3</span>
            <br />
            <span>缺陷数量：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:2</span>
            <br />
            <span>缺陷数量：{{ 2 }}</span>
          </div>
          <div class="chl_box">
            <span>part:1</span>
            <br />
            <span>缺陷数量：{{ 2 }}</span>
          </div>
        </div>
      </div>
    </div>
    <!--    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogVisible = false">确认</el-button>
      </span>
    </template> -->
  </el-dialog>
</template>
<script setup lang="ts">
import SmallCarLayout from './small-car-layout.vue'
import { ref, onMounted, computed, onBeforeUnmount, watch } from 'vue'
import { reqEineshistoryVoLastN } from '@/api/eines/index'
import type { HistoryVo } from '@/api/eines/type'
import moment from 'moment'
import { ElMessage } from 'element-plus'
import { reqstaticticsInfo } from '@/api/dataAna/index'
let loadingx = ref(false)
//最后一台
let last1 = ref({
  Defect_Count: '',
  cars: '',
  index: '',
})
//最后第二胎
let last2 = ref({
  Defect_Count: '',
  cars: '',
  index: '',
})

//新增的数据传给三个图形内的数字
//左侧、右侧、后盖、车顶、前盖
let propsname1 = ref<any>([])
let propsname2 = ref<any>([])
let propsname3 = ref<any>([])

let recordsLastN = ref<HistoryVo[]>([])
//let lineSelect = ref<string>('A')
// 定义响应式数据 lineSelect
const lineSelect = ref(0)
//存储当前时间
let time = ref(moment().format('YYYY年MM月DD日 HH:mm:ss'))
//用于统计数据获取
let time2_end = ref(moment().format('YYYY-MM-DD HH:mm:ss'))
let time2_begin = ref(moment().format('YYYY-MM-DD HH:mm:ss'))
//显示用
let timer = ref(0)
//保存选择的条线.默认一线
let lineMemo = ref(1)

//const radio = ref(3)
//最近第一辆车、第二辆车...
let positionLast1 = ref<HistoryVo>()
let positionLast2 = ref<HistoryVo>()
let positionLast3 = ref<HistoryVo>()
let positionLast4 = ref<HistoryVo>()

//定时器-》刷新
const changeLine = (value: any) => {
  //保存条线选择
  lineMemo.value = value + 1
  //values:0,1,2
  lastRecord(4, value + 1)
  GetreqstaticticsInfo(lineMemo.value, time2_begin.value, time2_end.value)
}
// 获取最新2条记录
// 转换 Lines 数组为 el-radio 所需要的数据结构
const transformedLines = computed(() => {
  return Lines.map((line) => ({ value: line[0], label: line[1] }))
})

onMounted(() => {
  lastRecord(4, 1)

  //时间显示
  timer.value = setInterval(() => {
    time.value = moment().format('YYYY年MM月DD日 HH:mm:ss')
    time2_end.value = moment().format('YYYY-MM-DDTHH:mm:ss')
    let begin = moment()
    let end = begin.add(-1, 'days')
    time2_begin.value = end.format('YYYY-MM-DDTHH:mm:ss')
  }, 1000)

  //更新最新数据
  setInterval(() => {
    lastRecord(4, lineMemo.value)
    GetreqstaticticsInfo(lineMemo.value, time2_begin.value, time2_end.value)
    console.log('定时器刷新')
  }, 60000)
})
// 销毁定时器
onBeforeUnmount(() => {
  clearInterval(timer.value)
})

const lastRecord = async (num: number, line: number) => {
  let result = await reqEineshistoryVoLastN(num, line)
  if (result.code == 200) {
    recordsLastN.value = result.data
    positionLast1.value = recordsLastN.value[0]
    positionLast2.value = recordsLastN.value[1]
    positionLast3.value = recordsLastN.value[2]
    positionLast4.value = recordsLastN.value[3]
    positionLast1.value.dateTime = moment(positionLast1.value.dateTime).format(
      'YYYY-MM-DD HH:mm:ss',
    )
    positionLast2.value.dateTime = moment(positionLast2.value.dateTime).format(
      'YYYY-MM-DD HH:mm:ss',
    )
    positionLast3.value.dateTime = moment(positionLast3.value.dateTime).format(
      'YYYY-MM-DD HH:mm:ss',
    )
    positionLast4.value.dateTime = moment(positionLast4.value.dateTime).format(
      'YYYY-MM-DD HH:mm:ss',
    )
    //计算前4台车5个区域的缺陷
    propsname1.value = calDefectNumforStation(
      positionLast1.value.historyDetailList,
    )
    propsname2.value = calDefectNumforStation(
      positionLast2.value.historyDetailList,
    )
    propsname3.value = calDefectNumforStation(
      positionLast3.value.historyDetailList,
    )
  }
}
//计算part的缺陷数量
const calDefectNumforStation = (list: any) => {
  //station共计5个
  let partMap = new Map()
  partMap.set('1', 0)
  partMap.set('2', 0)
  partMap.set('3', 0)
  partMap.set('4', 0)
  partMap.set('5', 0)
  list.map((item: any) => {
    if (item.station > 0) {
      if (partMap.has(item.station.toString())) {
        partMap.set(
          item.station.toString(),
          partMap.get(item.station.toString()) + 1,
        )
      } else {
        partMap.set(item.station.toString(), 1)
      }
    }
  })

  //转List
  let allValues = Array.from(partMap.values())
  return allValues
}

//配置线
/* let Lines = [
  [1, '1线'],
  [2, '2线'],
  [3, '3线'],
] */
// 模拟 Lines 数组
const Lines = [
  [0, 'Line 1'],
  [1, 'Line 2'],
  [2, 'Line 3'],
  // ... 更多选项
]

const modelMap = (num: any) => {
  let model: any = {
    '1': 'ASUVE sunroof1',
    '11': 'ASUVE sunroof2',
    '9': 'ASUVE blackroof sunroof1',
    '10': 'ASUVE blackroof sunroof2',
    '2': 'A+SUVE',
    '12': 'A+SUVE Blackroof',
    '3': 'Tiguan Coupe',
    '4': 'Tiguan L',
    '5': 'Lounge PSD',
    '15': 'Lounge PGD',
    '6': 'NEO normal',
    '16': 'NEO panoramic',
    '17': 'NEO blackroof',
    '18': 'NEO panoramicblackroof',
    '7': 'A7L',
    '8': 'Phideon',
    '77': 'A7L blackroof',
    '13': 'Tiguan Coupe Blackroof',
    '19': 'TiguanL NF',
    '20': 'A5',
    '21': 'A5 Sensor',
    '22': 'A5 Blackroof',
    '23': 'E5',
    '27': 'E7',
    '28': 'TiguanL PHEV',
  }
  return model[num]
}

/* ***********dialog */
const dialogVisible = ref(false)

//统计
const GetreqstaticticsInfo = async (
  line: any,
  time_begin: any,
  time_end: any,
) => {
  loadingx.value = true
  //清空数据
  Object.assign(last1.value, {
    Defect_Count: '',
    cars: '',
    index: '',
  })
  Object.assign(last2.value, {
    Defect_Count: '',
    cars: '',
    index: '',
  })
  let result = await reqstaticticsInfo(line, time_begin, time_end)
  if (result.code == 200) {
    Object.assign(last1.value, result.data.last1)
    Object.assign(last2.value, result.data.last2)
    loadingx.value = false
  } else {
    ElMessage({
      type: 'error',
      message: '更新失败或连接错误',
    })
  }
}
</script>
<style lang="scss" scoped>
.carlayout {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  height: 100%;

  .img {
    width: 80%;
    height: 300px;
    background: url('../../image/汽车2.png') no-repeat center center;
    background-size: contain;
  }

  .top {
    margin: -40px 0px;
  }

  .bottom {
    margin: -40px 0px;
  }
}

.carinfo {
  position: absolute;
  top: 20px;
  left: 20px;
  display: grid;
  grid-gap: 10px;
  justify-items: start;
}

.carimg {
  height: 100px;
  width: 100px;
  background: url('./image/汽车2.png') no-repeat center;
  background-size: cover;
}

.dialog-footer button:first-child {
  margin-right: 10px;
}

/* ***************************************** */
.box-top {
  width: 70vw;
  height: 30vh;
  border: 2px solid #00008b;
  margin: 10px auto;
  display: flex;
  justify-content: center;
  background: rgb(252, 243, 243);
  border-radius: 10px;

  /* flex-direction: row; */
  /*不写这个也是默认水平*/
  .box-top-1-L {
    width: 6vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 10vh;
    margin-left: 4vw;
    border-radius: 10px;
  }

  .box-top-1-M {
    width: 6vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.5vh;
    margin-left: 7vw;
    border-radius: 10px;
  }

  .box-top-1-R {
    width: 6vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 10vh;
    margin-left: 11vw;
    border-radius: 10px;
  }

  .chl_box {
    width: 30vw;
    height: 6vh;
    text-align: center;
    background: $base-defect-color;
    margin-left: 2px;
    margin-right: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.4vh;
    flex-direction: column;
    font-weight: bold;
    border-radius: 10px;

    .span {
      font-size: 1.2vh;
      line-height: 1.5vh;
      color: #f5120a;
    }
  }

  .box-top-1 {
    width: 20vw;
    height: 28vh;

    text-align: center;
    background: #eff9fa;
    margin: 5px;
    border-radius: 10px;
  }
}

.box-bottom {
  width: 70vw;
  height: 30vh;
  border: 2px solid #00008b;
  margin: 10px auto;
  display: flex;
  justify-content: center;
  background: rgb(252, 243, 243);
  border-radius: 10px;

  /* flex-direction: row; */
  /*不写这个也是默认水平*/
  .part-10 {
    width: 6vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.6vh;
    margin-left: 2vw;
    border-radius: 10px;

    .part-10-1 {
      width: 30vw;
      height: 6vh;
      text-align: center;
      background: $base-defect-color;
      margin-left: 2px;
      margin-right: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4vh;
      flex-direction: column;
      line-height: 1.9vh;
      font-weight: bold;
      border-radius: 10px;
    }
  }

  .part-5 {
    width: 6vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.6vh;
    margin-left: 22vw;
    border-radius: 10px;

    .part-5-1 {
      width: 30vw;
      height: 6vh;
      text-align: center;
      background: $base-defect-color;
      margin-left: 2px;
      margin-right: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4vh;
      flex-direction: column;
      line-height: 1.9vh;
      font-weight: bold;
      border-radius: 10px;
    }
  }

  .box {
    width: 29vw;
    height: 7vh;
    border: 1px solid #00008b;
    margin: 21vh 1px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: -7.5vh;
    margin-left: 0.5vw;
    border-radius: 10px;

    .chl_box {
      width: 30vw;
      height: 6vh;
      text-align: center;
      background: $base-defect-color;
      margin-left: 2px;
      margin-right: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4vh;
      flex-direction: column;
      line-height: 1.9vh;
      font-weight: bold;
      border-radius: 10px;
    }
  }

  .box-top-2 {
    width: 30vw;
    height: 28vh;
    line-height: 100px;
    text-align: center;
    background: #eff9fa;
    margin: 5px;
    border-radius: 10px;
  }
}

.spansmallcarL {
  display: flex;
  //background-color: #f5120a;
  margin-top: -26vh;
  margin-left: 5px;
  background-size: cover;
  font-size: 0.8vw;
}

.spansmallcarR {
  display: flex;
  //background-color: #f5120a;
  margin-top: 3vh;
  margin-left: 5px;
  margin-right: 0vw;
  background-size: cover;
  font-size: 0.8vw;
}

.spansmalltailgate {
  display: flex;
  //background-color: #f5120a;
  margin-top: 10vh;
  margin-left: 2vw;
  margin-right: 0vw;
  background-size: cover;
  font-size: 0.8vw;
}

.spansmallroof {
  display: flex;
  //background-color: #f5120a;
  margin-top: -10%;
  margin-left: 45%;

  background-size: cover;
  font-size: 0.8vw;
}

.spansmallhood {
  display: flex;
  //background-color: #f5120a;
  margin-top: 4vh;
  margin-left: 85%;
  margin-right: 0vw;
  background-size: cover;
  font-size: 0.8vw;
}

.grid-content {
  border-radius: 4px;
  min-height: 36px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;

  .el-tag {
    font-size: 14px;
    font-weight: bold;
  }
}

//缺陷是、总数量的样式
.TextStyle {
  color: #fc4a1a;
  font-size: 5vh;
  font-weight: bold;
  margin: 5px 0px;
  font-family: Arial, sans-serif;
}

//车型一行的文字样式
.TextCarLineStyle {
  color: #373737;
  font-size: 5vh;
  font-weight: bold;
  margin: 5px 0px;
  font-family: Arial, sans-serif;
}

//车身号，颜色，时间
.CarTimesColor {
  margin: 5px 0px;
  font-size: 3vh;
  font-style: bold;
  font-family: Arial, sans-serif;
}

//最新第X台的样式
.LatestUnit {
  font-family: Arial, sans-serif;
  font-size: 3vh;
  margin: 5px 0px;
  color: #0000007c;
  font-weight: bold;
}

//顶部时间的样式
.time {
  font-size: 3vh;
  font-family: Arial, sans-serif;
  color: #0000007c;
  // margin-left: 2vw;
  font-weight: bold;
}

//统计图表的样式
.statistic_style1 {
  font-family: Arial, sans-serif;
  font-size: 4vh;
  width: 24.9%;
  margin: 5px 0px;
  color: #0a38b8c7;
  font-weight: bold;
  background-color: aliceblue;
  margin: 15px;

  .text {
    font-size: 2vh;
  }
}

.statistic_style11 {
  font-family: Arial, sans-serif;
  font-size: 5vh;
  width: 24.9%;
  margin: 5px 0px;
  color: #0a38b8c7;
  font-weight: bold;
  background-color: aliceblue;
  margin: 15px;

  .text {
    font-size: 2vh;
  }
}

.statistic_style2 {
  font-family: Arial, sans-serif;
  font-size: 5vh;
  width: 24.9%;
  margin: 5px 0px;
  color: #0a38b8c7;
  font-weight: bold;
  background-color: mistyrose;
  margin: 15px;

  .text {
    font-size: 2vh;
  }
}

.statistic_card {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  //gap: 10px;
}
.header {
  display: flex;
  //flex-direction: row;
  justify-content: space-between;
  align-items: center;
}
</style>
