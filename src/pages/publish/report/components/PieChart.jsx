import { useEffect, useRef, useState } from 'react'

import * as echarts from 'echarts'
import { List, Modal, Table, Typography, message } from 'antd'
// import { getFatEnv } from '@/utils/common'

export default function PieChart({ graphData, height, data, epName, title }) {
  // if (fatEnv) {
  //   oldLink = `http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/`
  // } else {
  //   oldLink = `http://configs.infosec.ctripcorp.com/event/`
  // }
  const chartRef = useRef()
  const chartInstanceRef = useRef()
  const dataRef = useRef()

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
    renderChart()
  }, [])
  // useEffect(() => {
  //   chartInstanceRef.current?.clear()
  //   chartInstanceRef.current = null
  // }, [bypass, date])

  useEffect(() => {
    window.addEventListener('resize', handleResize)

    return () => {
      chartInstanceRef.current && chartInstanceRef.current.dispose()
      chartInstanceRef.current = null
      window.removeEventListener('resize', handleResize)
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
      color: [
        '#3398DB',
        '#FF9900',
        '#1E90FF',
        '#FF00FF',
        '#00CED1',
        '#FFD700',
        '#8B4513',
        '#FF1493',
        '#008080',
        '#FFA07A',
      ],
      title: {
        text: title + '-' + epName,
        left: 'center',
        top: 20,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '40',
        containLabel: true,
      },
      tooltip: {
        trigger: 'item',
      },
      legend: {
        type: 'scroll',
        orient: 'vertical',
        left: '60%',
        align: 'left',
        top: 'middle',
        textStyle: {
          color: '#8C8C8C',
        },
        formatter: function (name) {
          var dataIndex = 0
          var data = options.series[0].data
          for (var i = 0; i < data.length; i++) {
            if (data[i].name === name) {
              dataIndex = i
              break
            }
          }
          return name + '  ' + data[dataIndex].rate
        },
        height: 250,
      },
      series: [
        {
          name: epName,
          type: 'pie',
          label: {
            show: false,
            position: 'center',
          },
          radius: '70%',
          center: ['25%', '50%'],

          // data: [
          //   { value: 1048, name: 'Search Engine' },
          //   { value: 735, name: 'Direct' },
          //   { value: 580, name: 'Email' },
          //   { value: 484, name: 'Union Ads' },
          //   { value: 300, name: 'Video Ads' },
          // ],
          data,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }

    options && chartInstance.setOption(options)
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
