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
    return () => window.removeEventListener('resize', resizeHandler)
  }, [handleResize])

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
      chartInstance = chartInstanceRef.current = echarts.init(chartRef.current)
    }
    // chartInstance.clear()
    //配置项(数据都来自于props)

    let options = {
      animation: false,
      tooltip: {
        trigger: 'axis',
        enterable: true, // 允许鼠标进入tooltip
        ...(isMobile && {
          textStyle: {
            fontSize: 10,
            lineHeight: 14
          },
          padding: [6, 8],
          extraCssText: 'width: 320px; max-height: 320px; overflow-y: auto; overflow-x: hidden;',
          // 移动端使用智能位置判断，确保不超出屏幕
          position: function (point, params, dom, rect, size) {
            // 获取视口尺寸
            const viewportWidth = document.documentElement.clientWidth;
            const viewportHeight = document.documentElement.clientHeight;

            // 获取图表容器的位置信息
            const chartContainer = chartRef.current;
            const chartRect = chartContainer.getBoundingClientRect();

            // tooltip尺寸（移动端固定尺寸）
            const tooltipWidth = 320;
            const tooltipHeight = Math.min(320, size.contentSize[1] || 200);

            // 安全边距和偏移距离
            const margin = 10; // 移动端使用更小的边距
            const offsetDistance = 15; // 与触摸点的偏移距离

            // 计算相对于图表容器的位置
            let x = point[0];
            let y = point[1];

            // 转换为相对于视口的位置
            const touchViewportX = chartRect.left + x;
            const touchViewportY = chartRect.top + y;

            // 移动端优先级：上方 -> 下方 -> 左上 -> 右上 -> 左下 -> 右下
            const positions = [
              // 上方居中
              {
                x: touchViewportX - tooltipWidth / 2,
                y: touchViewportY - tooltipHeight - offsetDistance,
                label: 'top-center'
              },
              // 下方居中
              {
                x: touchViewportX - tooltipWidth / 2,
                y: touchViewportY + offsetDistance,
                label: 'bottom-center'
              },
              // 左上
              {
                x: touchViewportX - tooltipWidth - offsetDistance,
                y: touchViewportY - tooltipHeight - offsetDistance,
                label: 'left-top'
              },
              // 右上
              {
                x: touchViewportX + offsetDistance,
                y: touchViewportY - tooltipHeight - offsetDistance,
                label: 'right-top'
              },
              // 左下
              {
                x: touchViewportX - tooltipWidth - offsetDistance,
                y: touchViewportY + offsetDistance,
                label: 'left-bottom'
              },
              // 右下
              {
                x: touchViewportX + offsetDistance,
                y: touchViewportY + offsetDistance,
                label: 'right-bottom'
              }
            ];

            // 选择第一个完全在视口内的位置
            let finalPosition = null;
            for (const pos of positions) {
              if (
                pos.x >= margin &&
                pos.y >= margin &&
                pos.x + tooltipWidth <= viewportWidth - margin &&
                pos.y + tooltipHeight <= viewportHeight - margin
              ) {
                finalPosition = pos;
                break;
              }
            }

            // 如果没有找到完全合适的位置，使用约束调整策略
            if (!finalPosition) {
              let adjustedX = touchViewportX - tooltipWidth / 2; // 默认居中
              let adjustedY = touchViewportY - tooltipHeight - offsetDistance; // 默认上方

              // 水平边界检查和调整
              if (adjustedX + tooltipWidth > viewportWidth - margin) {
                adjustedX = viewportWidth - tooltipWidth - margin;
              }
              if (adjustedX < margin) {
                adjustedX = margin;
              }

              // 垂直边界检查和调整
              if (adjustedY < margin) {
                adjustedY = touchViewportY + offsetDistance; // 切换到下方
              }
              if (adjustedY + tooltipHeight > viewportHeight - margin) {
                adjustedY = viewportHeight - tooltipHeight - margin;
              }

              finalPosition = { x: adjustedX, y: adjustedY };
            }

            // 转换回相对于图表容器的位置
            return [finalPosition.x - chartRect.left, finalPosition.y - chartRect.top];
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
        bottom: 0, // 移动端图例在滚动条下方
      },
      toolbox: {
        show: type == 'large' && !isMobile,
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
        bottom: isMobile ? '50' : '40', // 移动端为滚动条和图例留出更多空间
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
            show: type === 'large',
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
        },
        // 移动端添加页面缩放滚动条
        ...((isMobile && type === 'large') ? [{
          type: 'slider',
          xAxisIndex: [0],
          bottom: 36, // 放在图例上方
          height: 16,
        }] : []),
      ],

      series: graphData?.map((item) => ({
        name: item.name,
        type: 'line',
        showSymbol: item.dataType === 'hitRate',
        yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
        xAxisIndex: 0,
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
        // 移动端添加短暂延迟，避免与tooltip事件冲突
        if (isMobile) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }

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
          // 移动端确保Modal状态稳定后再显示
          if (isMobile) {
            setTimeout(() => {
              setIsModalOpen(true);
            }, 50);
          } else {
            showModal();
          }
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

    // 移动端不自动激活区域缩放，避免与滚动条冲突
    if (!isMobile) {
      chartInstance.dispatchAction({
        type: 'takeGlobalCursor',
        key: 'dataZoomSelect',
        dataZoomSelectActive: true,
      })
    }
  }


  return (
    <>
      <div
        ref={chartRef}
        className={`chart ${isMobile ? 'line-chart-container' : ''}`}
        style={{ width: '100%', height: height }}
      ></div>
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

      <Modal
        title="抽样"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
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
