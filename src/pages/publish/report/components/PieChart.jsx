import { useEffect, useRef } from 'react'

import * as echarts from 'echarts'

export default function PieChart({ height, data, epName, title, radioValue }) {
  const chartRef = useRef()
  const chartInstanceRef = useRef()

  useEffect(() => {
    if (epName) {
      //cp点取到后再渲染
      renderChart()
    }
  }, [epName, radioValue])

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
      title: {
        text: title + '-' + epName,
        left: 'center',
        top: 10,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '20',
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
        height: 160,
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
