import { Card, message, Select, Space, Typography } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import ProDescriptions from '@ant-design/pro-descriptions'

const STAT_UNIT_OPTIONS = [
  { label: '天', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]

const STAT_PERIOD_OPTIONS = {
  day: [
    { label: '过去7天', value: '7' },
    { label: '过去15天', value: '15' },
    { label: '过去30天', value: '30' },
  ],
  week: [
    { label: '过去7周', value: '7' },
    { label: '过去14周', value: '14' },
    { label: '过去28周', value: '28' },
  ],
  month: [
    { label: '过去6个月', value: '6' },
    { label: '过去12个月', value: '12' },
  ],
}

// 示例数据：2025/12/1 - 2025/12/9
const MOCK_DATES = [
  '2025/12/1',
  '2025/12/2',
  '2025/12/3',
  '2025/12/4',
  '2025/12/5',
  '2025/12/6',
  '2025/12/7',
  '2025/12/8',
  '2025/12/9',
]
const MOCK_SERIES = {
  success: [1317, 754, 560, 236, 203, 142, 108, 104, 92],
  cache: [858, 565, 288, 138, 162, 60, 55, 53, 54],
  externalSuccess: [854, 58, 83, 80, 6, 50, 48, 9, 15],
  externalFail: [36, 89, 2, 0, 6, 11, 4, 0, 3],
}

export default function Detail() {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const [statUnit, setStatUnit] = useState('day')
  const [statPeriod, setStatPeriod] = useState('7')

  const handleBarClick = useCallback((seriesName, date, value) => {
    // 每一根柱子点击时触发，可在此接入事件抽样接口或打开抽样弹窗
    message.info(`事件抽样：${seriesName}，${date}，数量 ${value}`)
  }, [])
  const handleBarClickRef = useRef(handleBarClick)
  handleBarClickRef.current = handleBarClick

  useEffect(() => {
    if (!chartRef.current) return
    const chart = (chartInstanceRef.current = echarts.init(chartRef.current))
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: ['服务查询量(成功)', '命中缓存量', '外查成功量', '外查失败量'],
        bottom: 0,
        itemGap: 24,
        textStyle: { fontSize: 12 },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: 48,
        top: 48,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: MOCK_DATES,
        axisLabel: {
          formatter: (value) => value,
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 1500,
        interval: 300,
        axisLabel: { fontSize: 12 },
      },
      series: [
        {
          name: '服务查询量(成功)',
          type: 'bar',
          data: MOCK_SERIES.success,
          itemStyle: { color: '#5470c6' },
        },
        {
          name: '命中缓存量',
          type: 'bar',
          data: MOCK_SERIES.cache,
          itemStyle: { color: '#37a2da' },
        },
        {
          name: '外查成功量',
          type: 'bar',
          data: MOCK_SERIES.externalSuccess,
          itemStyle: { color: '#fac858' },
        },
        {
          name: '外查失败量',
          type: 'bar',
          data: MOCK_SERIES.externalFail,
          itemStyle: { color: '#9a60b4' },
        },
      ],
    }
    chart.setOption(option)
    chart.on('click', (params) => {
      if (params.componentSubType === 'bar') {
        handleBarClickRef.current(params.seriesName, params.name, params.value)
      }
    })
    const handleResize = () => chart.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
      chartInstanceRef.current = null
    }
  }, [])

  const periodOptions = STAT_PERIOD_OPTIONS[statUnit] || STAT_PERIOD_OPTIONS.day

  return (
    <div>
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={{}}
          column={3}
          columns={[
            {
              title: '三方数据源名称',
              dataIndex: 'funcName',
              copyable: true,
            },
            {
              title: '三方数据源描述',
              dataIndex: 'funcDesc',
              ellipsis: true,
            },
            {
              title: '三方产品名称',
              dataIndex: 'returnType',
              valueType: 'select',
            },
          ]}
        />
      </Card>
      <Card title="调用统计信息" variant="borderless">
        <Space direction="vertical" size="middle" className="w-full">
          <div className="flex flex-wrap justify-end items-center gap-2">
            <Space>
              <Typography.Text>统计单位:</Typography.Text>
              <Select
                value={statUnit}
                onChange={(v) => {
                  setStatUnit(v)
                  setStatPeriod(STAT_PERIOD_OPTIONS[v][0].value)
                }}
                options={STAT_UNIT_OPTIONS}
                className="w-[100px]"
              />
              <Typography.Text>统计周期:</Typography.Text>
              <Select
                value={statPeriod}
                onChange={setStatPeriod}
                options={periodOptions}
                className="w-[140px]"
              />
            </Space>
          </div>
          <div ref={chartRef} className="w-full h-[320px]" />
        </Space>
      </Card>{' '}
    </div>
  )
}
