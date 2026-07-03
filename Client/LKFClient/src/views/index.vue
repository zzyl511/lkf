<template>
  <!--<div class="bg-light">-->
    <!--数据统计-->
    <!--<el-row :gutter="20">
      <el-col :span="6" v-for="(item, index) in counts" :key="index">
        <el-card
          class="box-card"
          shadow="hover"
          @click="openPage('未付账单', '/cw/InvoiceNoPay')"
          style="cursor: pointer"
        >
          <div class="topBox">
            <div class="itemBox" :style="{ backgroundColor: item.color }">
              <el-icon :size="20" color="#fff">
                <User v-if="item.icon == 'User'" />
                <List v-if="item.icon == 'List'" />
                <WalletFilled v-if="item.icon == 'WalletFilled'" />
                <Histogram v-if="item.icon == 'Histogram'" />
              </el-icon>
            </div>
            <div class="">
              <div class="mb-1">{{ item.num }}</div>
              <small class="text-muted">{{ item.desc }}</small>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>-->
    <!--店铺，订单提示-->
    <!--<el-row class="my-3" :gutter="20">
      <el-col
        :span="12"
        class="d-flex flex-column"
        v-if="tips[0].list.length > 0"
        style="
          height: 370px;
          justify-content: space-between;
          padding-left: 10px;
          padding-right: 10px;
        "
      >
        <el-card
          class="box-card"
          style="height: 370px"
          shadow="never"
          v-for="(tip, ti) in tips"
          :key="ti"
        >
          <template #header>
            <div slot="header" class="clearfix">
              <span>{{ tip.title }}</span>
              <el-button style="float: right; padding: 3px 0" type="text">{{
                tip.desc
              }}</el-button>
            </div>
          </template>
          <div class="row">
            <div class="col-3" v-for="(item, index) in tip.list" :key="index">
              <button
                @click="openPage(item.name, item.href)"
                class="btn btn-light w-100"
              >
                <h4 class="mb-1">{{ item.value }}</h4>
                <small class="text-muted">{{ item.name }}</small>
              </button>
            </div>
          </div>
        </el-card>
      </el-col>-->
      <!--统计图-->
      <!--<el-col :span="12" style="padding-left: 10px; padding-right: 10px">
        <el-card class="box-card" style="height: 370px">
          <template #header>
            <div slot="header" class="clearfix">
              <span>近期新增柜子数量</span>
            </div>
          </template>
          <div ref="myChart" style="width: 100%; height: 270px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>-->
</template>

<script >
import * as echarts from 'echarts'
import { getIndexData } from '@/api/index'
const route = useRoute()
export default {
  data() {
    return {
      counts: [],
      tips: [
        {
          title: '卡车信息',
          desc: '',
          list: [],
        },
      ],
      xAxisData: [],
      seriesData: [],
    }
  },
  filters: {},
  // dom渲染完毕
  mounted() {
 //   this.GetIndexData()
  },
  methods: {
    getCol(total) {
      return `col-${12 / total}`
    },
    openPage(name, href) {
      this.$tab.openPage(name, href, null)
    },
    GetIndexData() {
      var that = this
      getIndexData().then((res) => {
        that.$data.counts = []
        that.$data.tips[0].list = []
        that.$data.xAxisData = []
        that.$data.seriesData = []
        if (res.data.indexNoPay != null) {
          this.$data.counts.push({
            icon: 'List',
            desc: '未付账单(金额)',
            num: res.data.indexNoPay.allAmount,
            color: '#007BFF',
          })

          this.$data.counts.push({
            icon: 'WalletFilled',
            desc: '未付账单(笔)',
            num: res.data.indexNoPay.allCount,
            color: '#28A745',
          })
        }
        res.data.indexContainers.forEach((element) => {
          that.$data.tips[0].list.push({
            name: element.containerName,
            value: element.allCount,
            href: element.url,
          })
        })

        res.data.indexCharts.forEach((element) => {
          console.log(element)
          that.$data.xAxisData.push(element.dateTimeStr)
          that.$data.seriesData.push(element.allCount)
        })

        this.drawLine()
      })
    },
    drawLine() {
      // 初始化echarts实例
      let myChart = echarts.init(this.$refs.myChart)
      // 配置参数
      myChart.setOption({
        title: {},
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              backgroundColor: '#6a7985',
            },
          },
        },
        toolbox: {
          feature: {
            saveAsImage: {},
          },
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true,
        },
        xAxis: [
          {
            type: 'category',
            boundaryGap: false,
            data: this.$data.xAxisData,
          },
        ],
        yAxis: [
          {
            type: 'value',
          },
        ],
        series: [
          {
            name: '柜子数量',
            type: 'line',
            stack: '数量',
            areaStyle: {},
            data: this.$data.seriesData,
          },
        ],
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.bg-light {
  background-color: #f8f9fa !important;
  border-color: #f8f9fa;
  display: block;
  flex: 1;
  flex-basis: auto;
  overflow: auto;
  box-sizing: border-box;
  padding: 20px;
}
.topBox {
  display: flex;
  align-items: center;
  .itemBox {
    width: 40px;
    height: 40px;
    line-height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20px;
  }
}
.mb-1 {
  margin-bottom: 10px;
}
.text-muted {
  color: #6c757d !important;
}
.row {
  display: flex;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  margin: 3px 0;
  margin-right: -15px;
  margin-left: -15px;
}
.btn {
  display: inline-block;
  font-weight: 400;
  height: 100px;
  color: #212529;
  text-align: center;
  vertical-align: middle;
  cursor: pointer;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  background-color: transparent;
  border: 1px solid transparent;
  padding: 0.375rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  border-radius: 0.25rem;
  transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out,
    border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}
.btn-light {
  color: #212529;
  background-color: #f8f9fa;
}
.w-100 {
  width: 100% !important;
}
.mb-3 {
  margin-bottom: 1rem !important;
}
.my-3 {
  margin-bottom: 1rem !important;
  margin-top: 1rem !important;
}
.mt-3 {
  margin-top: 1rem !important;
}
.col-3 {
  flex: 0 0 25%;
  max-width: 25%;
  height: 130px;
  position: relative;
  padding-right: 15px;
  padding-top: 15px;
  padding-left: 15px;
}
.col-2 {
  -ms-flex: 0 0 16.666667%;
  flex: 0 0 16.666667%;
  max-width: 16.666667%;
  position: relative;
  padding-right: 15px;
  padding-left: 15px;
}
h4 {
  margin-top: 0 !important;
  font-size: 1.5rem;
  font-weight: 600;
}
.box-card:first-child {
  margin-bottom: 20px;
  padding: 10px 0;
}
.align-items-center {
  align-items: center !important;
}
.media {
  display: flex;
}
.border {
  border: 1px solid #dee2e6 !important;
}
.border-right {
  border-right: 1px solid #dee2e6 !important;
}
.pb-4,
.py-4 {
  padding-bottom: 1.5rem !important;
}
.pt-4,
.py-4 {
  padding-top: 1.5rem !important;
}
.pl-3,
.px-3 {
  padding-left: 1rem !important;
}
.pr-3,
.px-3 {
  padding-right: 1rem !important;
}
.media-body {
  width: 75%;
}
.pl-3,
.px-3 {
  padding-left: 1rem !important;
}
.pb-1,
.py-1 {
  padding-bottom: 0.25rem !important;
}
.mb-1,
.my-1 {
  margin-bottom: 0.25rem !important;
}
.border-bottom {
  border-bottom: 1px solid #dee2e6 !important;
}
</style>
