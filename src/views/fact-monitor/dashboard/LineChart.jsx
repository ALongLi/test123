import { useEffect, useRef, useState, useCallback } from 'react'

import { getGraphSample } from '@/services/fact-monitor/dashboard'
import { List, message, Modal, Table, Typography } from 'antd'
import * as echarts from 'echarts'
// import { getFatEnv } from '@/utils/common'
import moment from 'moment'
import './LineChart.css'

export default function LineChart({
  graphData,
  height,
  dataType = 'basic',
  showTable = true,
  bypass,
  date,
  type = 'small',
  isMobile = false,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [samplData, setSamplData] = useState([])
  const [selectedSeries, setSelectedSeries] = useState([])
  const handleTableRowClick = (record, event) => {
    const seriesName = record.name
    const chartInstance = chartInstanceRef.current
    if (!chartInstance) return

    // 获取当前选中状态
    const currentSelected = chartInstance.getOption().legend[0].selected || {}
    const newSelected = { ...currentSelected }

    // 判断是否按住Ctrl键
    const isCtrlPressed = event.ctrlKey || event.metaKey

    if (isCtrlPressed) {
      // 切换选中状态
      newSelected[seriesName] = !newSelected[seriesName]
    } else {
      // 清除其他选中状态
      Object.keys(newSelected).forEach(key => {
        newSelected[key] = false
      });
      newSelected[seriesName] = true
    }

    // 更新图表
    chartInstance.setOption({
      legend: { selected: newSelected }
    });

    // 更新选中系列状态
    const newSeries = isCtrlPressed
      ? selectedSeries.includes(seriesName)
        ? selectedSeries.filter(name => name !== seriesName)
        : [...selectedSeries, seriesName]
      : [seriesName]
    setSelectedSeries(newSeries)
  }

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
  const bypassRef = useRef(bypass)
  useEffect(() => {
    bypassRef.current = bypass
  }, [bypass])
  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      width: '150px',
      fixed: 'left',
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

  const handleOk = () => {
    setIsModalOpen(false)
  }

  const handleCancel = () => {
    setIsModalOpen(false)
  }


  useEffect(() => {
    if (graphData?.length > 0) {
      if (dataRef.current?.length > 0 && chartInstanceRef.current) {
        let chartInstance = chartInstanceRef.current
        if (chartInstance) {
          chartInstance.setOption({
            legend: {
              data: graphData?.map((item) => item.name),
            },
            series: graphData?.map((item) => ({
              name: item.name,
              type: 'line',
              showSymbol: item.dataType === 'hitRate',
              yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
              xAxisIndex: 0,
              data: item.data,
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
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
      renderChart()
      dataRef.current = graphData
    }
  }, [dataType])

  useEffect(() => {
    setSelectedSeries(prev =>
      prev.filter(name =>
        graphData.some(item => item.name === name)
      )
    )
  }, [graphData])

  // useEffect(() => {
  //   chartInstanceRef.current?.dispose()
  //   chartInstanceRef.current = null
  // }, [date, bypass])

  const handleKeyDown = useCallback((event) => {
    // ctrl
    if (event.keyCode == 17) {
      ctrlDownRef.current = true
    }
  }, [])
  const handleKeyUpp = useCallback((event) => {
    // ctrl
    if (event.keyCode == 17) {
      ctrlDownRef.current = false
    }
  }, [])
  const handleResize = useCallback(() => {
    chartInstanceRef.current && chartInstanceRef.current?.resize()
  }, [])
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUpp)
    return () => {
      chartInstanceRef.current && chartInstanceRef.current.off()  // 移除所有监听器
      chartInstanceRef.current && chartInstanceRef.current.dispose()  // 销毁实例
      chartInstanceRef.current = null  // 清除引用
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUpp)
    }
  }, [])

  useEffect(() => {
    const resizeHandler = () => handleResize()
    window.addEventListener('resize', resizeHandler)

    // 移动端优化：防止页面缩放
    if (isMobile) {
      const preventZoom = (e) => {
        if (e.touches.length > 1) {
          e.preventDefault()
        }
      }
      document.addEventListener('touchstart', preventZoom, { passive: false })
      document.addEventListener('touchmove', preventZoom, { passive: false })

      return () => {
        window.removeEventListener('resize', resizeHandler)
        document.removeEventListener('touchstart', preventZoom)
        document.removeEventListener('touchmove', preventZoom)
      }
    }

    return () => window.removeEventListener('resize', resizeHandler)
  }, [handleResize, isMobile])

  // 清理函数
  const cleanupChartEvents = () => {
    const chart = chartInstanceRef.current;
    if (chart) {
      chart.off('click')
      chart.off('legendselectchanged')
      chart.off('dataZoom')
      chart.off('restore')
    }
  };
  const renderChart = () => {
    // 在每次渲染前调用清理
    cleanupChartEvents()
    //echart初始化容器
    let chartInstance = chartInstanceRef.current
    if (!chartInstance) {
      chartInstance = chartInstanceRef.current = echarts.init(chartRef.current, null, {
        // 移动端优化配置
        useDirtyRect: true, // 提高性能
        renderer: 'canvas',
        // 移动端触摸优化
        ...(isMobile && {
          useCoarsePointer: true,
          pointerSize: 44, // 增大触摸区域
        })
      })
    }
    // chartInstance.clear()
    //配置项(数据都来自于props)

    let options = {
      animation: false,
      tooltip: {
        trigger: 'axis',
        // 移动端优化tooltip
        ...(isMobile && {
          confine: true, // 确保tooltip不超出容器
          enterable: false, // 移动端不需要鼠标悬停
          appendToBody: false,
          position: function (point, params, dom, rect, size) {
            // 移动端tooltip位置优化
            const [x, y] = point;
            const [width, height] = size.contentSize;
            const chartWidth = chartRef.current?.clientWidth || 0;
            const chartHeight = chartRef.current?.clientHeight || 0;

            let posX = x + 10;
            let posY = y - 10;

            // 确保tooltip不超出右边界
            if (posX + width > chartWidth) {
              posX = x - width - 10;
            }

            // 确保tooltip不超出上边界
            if (posY < 0) {
              posY = y + 10;
            }

            return [posX, posY];
          }
        })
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
        // 移动端图例优化
        ...(isMobile && {
          itemWidth: 12,
          itemHeight: 8,
          itemGap: 8,
          textStyle: {
            fontSize: 12
          },
          pageButtonItemGap: 5,
          pageButtonGap: 5,
          pageButtonPosition: 'end',
          pageIconSize: 12,
          pageTextStyle: {
            fontSize: 12
          }
        })
      },
      toolbox: {
        show: type == 'large' || isMobile,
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

      xAxis: [
        {
          type: 'time',
          boundaryGap: false,
          maxInterval: 3600 * 1000,
          minInterval: 60 * 1000,
          alignTicks: true,
          axisLabel: {
            show: type === 'large' || isMobile,  // 移动端强制显示
            interval: 'auto',
            rotate: isMobile ? 45 : 0,          // 移动端旋转标签避免重叠
            formatter: (value) => {
              return echarts.time.format(value, '{HH}:{mm}', false);
            }

          },
        },
      ],
      yAxis: [
        // 左侧主坐标轴
        {
          type: 'value',
          axisLabel: {
            formatter: (value) => value
          }
        },
        // 右侧百分比坐标轴
        {
          type: 'value',
          position: 'right', // 显示在右侧
          axisLabel: {
            formatter: (value) => `${(value * 100).toFixed(0)}%` // 转换为百分比
          },
          splitLine: { show: false }
        }
      ],
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0],
          // 移动端优化：启用双指缩放
          zoomOnMouseWheel: !isMobile,
          moveOnMouseMove: !isMobile,
          moveOnMouseWheel: !isMobile,
          // 移动端手势支持
          preventDefaultMouseMove: isMobile,
        },
      ],

      series: graphData?.map((item) => ({
        name: item.name,
        type: 'line',
        showSymbol: item.dataType === 'hitRate',
        yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
        xAxisIndex: item.dataType === 'hitRate' ? 0 : 0,
        data: item.data,
      })),
    }

    options && chartInstance.setOption(options)
    chartInstance.on('legendselectchanged', ({ name, selected }) => {
      const isCtrlPressed = ctrlDownRef.current;
      const currentSelected = selected[name];
      // 更新React状态
      setSelectedSeries(prev => {
        if (isCtrlPressed) {
          return currentSelected
            ? [...prev, name]
            : prev.filter(n => n !== name)
        }
        return currentSelected ? [name] : []
      })

      if (!isCtrlPressed && currentSelected) {
        // 强制单选
        const newSelected = Object.keys(selected).reduce((acc, key) => {
          acc[key] = key === name
          return acc
        }, {})
        chartInstance.setOption({
          legend: { selected: newSelected }
        })
        return
      }
    })
    chartInstance.on('dataZoom', ({ batch }) => {
      const { start, end } = batch[0]
      if (start == 0 && end == 100) {
        chartInstance.setOption({
          xAxis: {
            axisLabel: {
              show: type === 'large' || isMobile,
              interval: 'auto',
              rotate: isMobile ? 45 : 0,       // 移动端旋转标签避免重叠
              formatter: (value) => {
                return echarts.time.format(value, '{HH}:{mm}', false);
              }
            },
          },
        })
      } else {
        chartInstance.setOption({
          xAxis: {
            axisLabel: {
              show: type === 'large' || isMobile,
              interval: 'auto',
              rotate: isMobile ? 45 : 0,       // 移动端旋转标签避免重叠
              formatter: (value) => {
                return echarts.time.format(value, '{HH}:{mm}', false);
              }
            },
          },
        })
      }
    })
    chartInstance.on('restore', ({ batch }) => {
      chartInstance.dispatchAction({
        type: 'takeGlobalCursor',
        key: 'dataZoomSelect',
        dataZoomSelectActive: true,
      })
      if (chartInstance) {
        chartInstance.setOption({
          legend: {
            data: dataRef?.current?.map((item) => item.name),
          },
          series: dataRef?.current?.map((item) => ({
            name: item.name,
            type: 'line',
            showSymbol: item.dataType === 'hitRate',
            yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
            xAxisIndex: 0,
            data: item.data,
          })),
        })
        const initialSelected = dataRef?.current
          ?.filter(item => item.visible)
          ?.map(item => item.name)
        setSelectedSeries(initialSelected)
      }
    })
    // chartInstance.getZr().off('click')
    if (showTable) {
      chartInstance.on('click', async function (params) {
        //获得图表中我们想要的数据
        const searchParams = new URL(location.href).searchParams
        const id = searchParams.get('id') || ''
        // params.seriesIndex 就是点击的点所在的线的索引
        const currentSeries = chartInstance.getOption().series
        const clickedSeries = currentSeries[params.seriesIndex]
        const selectedItem = dataRef.current.find(item => item.name === clickedSeries.name)
        const { seriesName, dataType } = selectedItem
        if (dataType != 'basic') {
          message.error('此图表类型不支持抽样')
          return
        }
        const { code, body } = await getGraphSample({
          id,
          flowType: bypassRef.current,
          sampleTime: moment(params.data[0]).format('YYYY-MM-DD HH:mm:ss'),
          seriesName,
        })
        if (code == 0) {
          setSamplData(body.samples)
          showModal()
        }
      })
    }
    if (selectedSeries?.length > 0) {
      const legendSelected = graphData.reduce((acc, cur) => {
        acc[cur.name] = selectedSeries.includes(cur.name)
        return acc
      }, {})
      options.legend.selected = legendSelected
    }
    const initialSelected = graphData
      .filter(item => item.visible)
      .map(item => item.name)
    setSelectedSeries(initialSelected)

    chartInstance.dispatchAction({
      type: 'takeGlobalCursor',
      key: 'dataZoomSelect',
      dataZoomSelectActive: true,
    })
  }


  return (
    <>
      <div ref={chartRef} className="chart" style={{ width: '100%', height: height }}></div>
      {showTable && (
        <Table
          dataSource={graphData.filter((item) => item.dataType == 'basic')}
          pagination={false}
          scroll={{ x: 1500 }}
          size="small"
          columns={columns}
          onRow={(record) => ({
            onClick: (e) => handleTableRowClick(record, e),
            style: { cursor: 'pointer' }
          })}
          rowClassName={(record) =>
            selectedSeries.includes(record.name) ? 'selected-highlight-row' : ''
          }
        ></Table>
      )}

      <Modal title="抽样" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
        <List
          header={<div>事件</div>}
          dataSource={samplData}
          renderItem={(item) => (
            <List.Item>
              <Typography.Link href={oldLink + item} target="_blank">
                {item}
              </Typography.Link>
            </List.Item>
          )}></List>
      </Modal>
    </>
  )
}
