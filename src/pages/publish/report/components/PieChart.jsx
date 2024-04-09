import { useEffect, useRef, useState } from 'react'

import * as echarts from 'echarts'
import { List, Modal, Table, Typography, message } from 'antd'
// import { getFatEnv } from '@/utils/common'

export default function LineChart({
  graphData,
  height,
  dataType = 'basic',
  showTable = true,
  bypass,
  date,
  type = 'small',
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [samplData, setSamplData] = useState([])
  const ctrlDownRef = useRef(false)
  // const fatEnv = getFatEnv()
  let oldLink = location.origin + '/event-query/detailsView?eventId='
  // let oldLink
  var timeColumn = Array.from(Array(24), (item, index) => ({
    title: String(index).padStart(2, '0'),
    dataIndex: index,
    key: index,
    render: (text, record) => {
      return record?.yDataChunk?.[index]?.reduce((prev, current) => prev + current)
    },
  }))

  // if (fatEnv) {
  //   oldLink = `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/`
  // } else {
  //   oldLink = `http://configs.infosec.ctripcorp.com/event/`
  // }
  const chartRef = useRef()
  const chartInstanceRef = useRef()
  const dataRef = useRef()

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    ...timeColumn,
    {
      title: '汇总',
      dataIndex: 'total',
      key: 'total',
      render: (text, record) => {
        return record.yData?.reduce((prev, current) => prev + current)
      },
    },
  ]

  const showModal = () => {
    setIsModalOpen(true)
  }

  // 每当props改变的时候就会实时重新渲染
  useEffect(() => {
    if (graphData?.length > 0) {
      if (dataRef.current?.length > 0 && chartInstanceRef.current) {
        let chartInstance = chartInstanceRef.current

        if (chartInstance) {
          chartInstance.setOption({
            xAxis: {
              data: graphData[0]?.xData,
            },
            series: graphData?.map((item) => ({
              name: item.name,
              type: 'line',
              showSymbol: false,
              data: item.yData,
            })),
          })
        }
      } else {
        renderChart()
      }

      dataRef.current = graphData
    }
  }, [graphData])

  useEffect(() => {
    if (graphData?.length > 0) {
      renderChart()

      dataRef.current = graphData
    }
  }, [dataType])
  useEffect(() => {
    chartInstanceRef.current?.clear()
    chartInstanceRef.current = null
  }, [bypass, date])
  const handleKeyDown = (event) => {
    // ctrl
    if (event.keyCode == 17) {
      ctrlDownRef.current = true
    }
  }
  const handleKeyUpp = (event) => {
    // ctrl
    if (event.keyCode == 17) {
      ctrlDownRef.current = false
    }
  }
  useEffect(() => {
    window.addEventListener('resize', handleResize)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUpp)
    return () => {
      chartInstanceRef.current && chartInstanceRef.current.dispose()
      chartInstanceRef.current = null
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUpp)
    }
  }, [])
  const renderChart = () => {
    //echart初始化容器
    let chartInstance = chartInstanceRef.current
    if (!chartInstance) {
      chartInstance = chartInstanceRef.current = echarts.init(chartRef.current)
    }
    chartInstance.clear()
    //配置项(数据都来自于props)
    let options = {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: graphData?.map((item) => item.name),
        // bottom: 10,
        selected: graphData?.reduce((acc, cur) => {
          acc[cur.name] = cur.visible
          return acc
        }, {}),
        type: 'scroll',
        bottom: 0,
      },
      toolbox: {
        show: type == 'large' ? true : false,
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
            title: {
              zoom: '区域缩放',
              back: '区域缩放还原',
            },
          },
          restore: {
            title: '还原',
          },
        },
      },
      grid: {
        left: '3%',
        top: type == 'large' ? '40' : '10',
        right: '4%',
        bottom: '40',
        containLabel: true,
      },

      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: graphData[0]?.xData,
        axisLabel: {
          show: type == 'large' ? true : false,
          interval: 59,
          formatter: (data) => data.substring(11, 16),
        },
      },
      yAxis: {
        type: 'value',
      },
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0],
        },
      ],

      series: graphData?.map((item) => ({
        name: item.name,
        type: 'line',
        showSymbol: true,
        data: item.yData,
      })),
    }

    options && chartInstance.setOption(options)
    chartInstance.off('legendselectchanged')
    chartInstance.on('legendselectchanged', ({ name, selected }) => {
      console.log('legendselectchanged', name, selected, ctrlDownRef.current)
      if (ctrlDownRef.current) {
        // ctrl按下 用默认行为
        return
      }
      for (const key in selected) {
        if (Object.hasOwnProperty.call(selected, key)) {
          selected[key] = false
        }
      }
      selected[name] = true
      chartInstance.setOption({
        legend: { selected },
      })
    })
  }
  const handleResize = () => {
    chartInstanceRef.current && chartInstanceRef.current?.resize()
  }
  return (
    <>
      <div ref={chartRef} className="chart" style={{ width: '100%', height: height }}></div>
    </>
  )
}
