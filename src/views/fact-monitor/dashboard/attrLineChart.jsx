import { useEffect, useRef, useState, useCallback } from 'react'
import { getAttrSampleData } from '@/services/fact-monitor/dashboard'
import * as echarts from 'echarts'
import { List, Modal, Table, Typography, message, Descriptions, Input } from 'antd'
// import { getFatEnv } from '@/utils/common'
import './LineChart.css'

export default function LineChart({
  graphData,
  height,
  dataType = 'basic',
  showTable = true,
  bypass,
  date,
  sceneCode,
  type = 'small',
  id,
  isMobile = false,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [sampleData, setSampleData] = useState([])
  const [sampleTimeDes, setSampleTimeDes] = useState('')
  const [sampleColums, setSampleColums] = useState(2)
  const [searchText, setSearchText] = useState('')
  const [filteredData, setFilteredData] = useState([])
  const ctrlDownRef = useRef(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [selectedSeries, setSelectedSeries] = useState([])
  const handleTableRowClick = (record, event) => {
    const seriesName = record.attrCode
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
        ? selectedSeries.filter(attrCode => attrCode !== seriesName)
        : [...selectedSeries, seriesName]
      : [seriesName]
    setSelectedSeries(newSeries)
  }

  // const fatEnv = getFatEnv()
  let oldLink = location.origin + '/event-query/detailsView?eventId='
  // let oldLink
  var timeColumn = Array.from(Array(24), (item, index) => ({
    title: String(index).padStart(2, '0'),
    dataIndex: index,
    key: index,
    render: (text, record) => {
      return record?.hourData?.[index]
    },
  }))

  const chartRef = useRef()
  const chartInstanceRef = useRef()
  const dataRef = useRef()
  const handleSearch = (value) => {
    setSearchText(value)
    const tableData = graphData.filter((item) => item.dataType == 'basic')
    // table的过滤数据
    const filteredTableData = tableData.filter((item) =>
      item.attrCode.toLowerCase().includes(value?.toLowerCase())
    )
    // line线图的过滤数据
    const filteredLineData = graphData.filter((item) =>
      item.attrCode.toLowerCase().includes(value?.toLowerCase())
    )
    const newSelected = filteredLineData
      .filter(item => item.visible)
      .map(item => item.attrCode)
    setSelectedSeries(newSelected)
    setFilteredData(filteredTableData)
    dataRef.current = filteredLineData
    let chartInstance = chartInstanceRef.current
    chartInstance.setOption(
      {
        animation: false,
        tooltip: {
          trigger: 'axis',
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
          }),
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

        xAxis: [
          {
            type: 'time',
            boundaryGap: false,
            maxInterval: 3600 * 1000,
            minInterval: 60 * 1000,
            // data: graphData.find(item => item.dataType !== 'hitRate')?.xData || [],
            alignTicks: true,
            axisLabel: {
              show: type === 'large' || isMobile,
              interval: 'auto',
              rotate: isMobile ? 45 : 0,       // 移动端旋转标签避免重叠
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

        legend: {
          data: filteredLineData
            ?.sort((a, b) => {
              if (a.visible === b.visible) return 0 // 如果两者都是 true 或 false，则保持原有顺序
              if (a.visible) return -1 // 如果a是true而b是false，则a排在b前面
              return 1 // 如果a是false而b是true，则b排在a前面
            })
            .map((item) => item.attrCode),

          selected: filteredLineData?.reduce((acc, cur) => {
            acc[cur.attrCode] = cur.visible
            return acc
          }, {}),
          type: 'scroll',
          bottom: 0,
        },
        dataZoom: [
          {
            type: 'inside',
            xAxisIndex: [0],
          },
          // 移动端添加页面缩放滚动条
          ...(isMobile ? [{
            type: 'slider',
            xAxisIndex: [0],
            bottom: 36, // 放在图例上方
            height: 16,
          }] : []),
        ],
        series: filteredLineData?.map((item) => ({
          name: item.attrCode,
          type: 'line',
          showSymbol: item.dataType === 'hitRate',
          yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
          xAxisIndex: 0,
          data: item.data,
        })),
      },
      {
        notMerge: true,
      }
    )
  }
  const columns = [
    {
      title: '名称',
      dataIndex: 'attrCode',
      key: 'attrCode',
    },
    ...timeColumn,
    {
      title: '汇总',
      dataIndex: 'dayTotal',
      key: 'dayTotal',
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

  // 每当props改变的时候就会实时重新渲染
  useEffect(() => {
    // 每次切换预测线时  series数据会刷新 lengend数据不变。

    if (graphData?.length > 0) {
      console.log('graphData刷新--', graphData, dataType)
      // console.log("dataRef---",dataRef,chartInstanceRef)
      setFilteredData(graphData?.filter((item) => item.dataType == 'basic'))
      dataRef.current = graphData
      if (dataRef.current?.length > 0 && chartInstanceRef.current) {
        let chartInstance = chartInstanceRef.current

        if (chartInstance) {
          let option = {
            animation: false,
            legend: {
              data: graphData
                ?.sort((a, b) => {
                  if (a.visible === b.visible) return 0 // 如果两者都是 true 或 false，则保持原有顺序
                  if (a.visible) return -1 // 如果a是true而b是false，则a排在b前面
                  return 1 // 如果a是false而b是true，则b排在a前面
                })
                .map((item) => item.attrCode),
              selected: graphData?.reduce((acc, cur) => {
                acc[cur.attrCode] = cur.visible
                return acc
              }, {}),
              type: 'scroll',
              bottom: 0,
            },
            series: graphData?.map((item) => ({
              name: item.attrCode,
              type: 'line',
              showSymbol: item.dataType === 'hitRate',
              yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
              xAxisIndex: 0,
              data: item.data,
            })),
          }
          chartInstance.setOption(option)
        }
      } else {
        renderChart()
      }
    }
  }, [graphData])

  useEffect(() => {
    chartInstanceRef.current?.clear()
    chartInstanceRef.current = null
    setSearchText('')
  }, [bypass, date, sceneCode, dataType])


  useEffect(() => {
    setSelectedSeries(prev =>
      prev.filter(attrCode =>
        graphData.some(item => item.attrCode === attrCode)
      )
    )
  }, [graphData])

  const getSampleData = async (attrCode, sampleTime) => {
    let res = await getAttrSampleData({
      attrCode: attrCode,
      bypass: bypass,
      id: id,
      sampleTime: sampleTime,
      scene: sceneCode,
    })
    const { code, body = {} } = res || {}
    if (res.code == '0') {
      setSampleTimeDes(body?.sampleTime)
      setSampleData(body?.samples)
      setSampleColums(body?.samples?.length + 1)
      if (body?.samples && body?.samples?.length > 0) {
        // 移动端确保Modal状态稳定后再显示
        if (isMobile) {
          setTimeout(() => {
            setIsModalOpen(true);
          }, 50);
        } else {
          showModal();
        }
      }
    } else {
      message.error(res.message)
    }
  }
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
      chartInstanceRef.current = null
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUpp)
    }
  }, [])

  useEffect(() => {
    const resizeHandler = () => handleResize()
    window.addEventListener('resize', resizeHandler)
    return () => window.removeEventListener('resize', resizeHandler)
  }, [handleResize])
  // 图表加载开始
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
        }),
      },
      legend: {
        data: graphData?.map((item) => item.attrCode),
        // bottom: 10,
        selected: graphData?.reduce((acc, cur) => {
          acc[cur.attrCode] = cur.visible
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
          // data: graphData.find(item => item.dataType !== 'hitRate')?.xData || [],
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
        name: item.attrCode,
        type: 'line',
        showSymbol: item.dataType === 'hitRate',
        yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
        xAxisIndex: item.dataType === 'hitRate' ? 0 : 0,
        data: item.data,
      })),
    }
    // 每次重置的时候 设置notMerge: true 把上次的数据清空
    options && chartInstance.setOption(options, { notMerge: true, lazyUpdate: true })
    // 底部展示lengend折线图标的点击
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
      // 移动端不自动激活区域缩放，避免与滚动条冲突
      if (!isMobile) {
        chartInstance.dispatchAction({
          type: 'takeGlobalCursor',
          key: 'dataZoomSelect',
          dataZoomSelectActive: true,
        })
      }
      if (chartInstance) {
        let option = {
          legend: {
            data: graphData
              ?.sort((a, b) => {
                if (a.visible === b.visible) return 0 // 如果两者都是 true 或 false，则保持原有顺序
                if (a.visible) return -1 // 如果a是true而b是false，则a排在b前面
                return 1 // 如果a是false而b是true，则b排在a前面
              })
              .map((item) => item.attrCode),
            selected: dataRef?.current?.reduce((acc, cur) => {
              acc[cur.attrCode] = cur.visible
              return acc
            }, {}),
            type: 'scroll',
            bottom: 0, // 移动端图例在滚动条下方
          },
          series: dataRef?.current?.map((item) => ({
            name: item.attrCode,
            type: 'line',
            showSymbol: item.dataType === 'hitRate',
            yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
            xAxisIndex: 0,
            data: item.data,
          })),
        }
        chartInstance.setOption(option)
        const initialSelected = dataRef?.current
          ?.filter(item => item.visible)
          ?.map(item => item.attrCode)
        setSelectedSeries(initialSelected)
      }
    })
    if (showTable) {
      chartInstance.on('click', async function (params) {
        // 移动端添加短暂延迟，避免与tooltip事件冲突
        if (isMobile) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        const currentSeries = chartInstance.getOption().series
        const clickedSeries = currentSeries[params.seriesIndex]
        const selectedItem = dataRef.current.find(item => item.attrCode === clickedSeries.name)
        const { dataType } = selectedItem
        if (dataType != 'basic') {
          message.error('此图表类型不支持抽样')
          return
        }
        getSampleData(params.seriesName, params.data[0])
      })
    }
    if (selectedSeries?.length > 0) {
      const legendSelected = graphData.reduce((acc, cur) => {
        acc[cur.attrCode] = selectedSeries.includes(cur.attrCode)
        return acc
      }, {})
      options.legend.selected = legendSelected
    }
    const initialSelected = graphData
      .filter(item => item.visible)
      .map(item => item.attrCode)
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
  // 图表加载完成

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handlePageSizeChange = (current, size) => {
    setCurrentPage(1) // 切换每页展示条数时，重置到第一页
    setPageSize(size)
  }
  return (
    <>
      <div
        ref={chartRef}
        className={`chart ${isMobile ? 'line-chart-container' : ''}`}
        style={{ width: '100%', height: height }}
      ></div>
      {showTable && (
        <>
          {/* 搜索框 */}
          <Input.Search
            placeholder="输入属性code进行搜索"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ marginBottom: 16, width: '300px' }}
          />
          <Table
            dataSource={filteredData}
            scroll={{ x: 1500 }}
            size="small"
            columns={columns}
            rowKey="attrCode"
            pagination={{
              showSizeChanger: true,
              current: currentPage,
              onShowSizeChange: handlePageSizeChange,
              onChange: handlePageChange,
              pageSizeOptions: ['10', '20', '50', '100', '500'], // 可以添加更多的选项
              pageSize: pageSize,
              total: filteredData.length,
              showTotal: (total, range) => `第${range[0]}-${range[1]}条， 总共 ${total} 条`,
            }}
            onRow={(record) => ({
              onClick: (e) => handleTableRowClick(record, e),
              style: { cursor: 'pointer' }
            })}
            rowClassName={(record) =>
              selectedSeries?.includes(record?.attrCode) ? 'selected-highlight-row' : ''
            }
          />
        </>
      )}

      <Modal
        title="异常抽样"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        {...(isMobile ? {
          width: '90%',
          style: { top: 20 }, // 移动端从顶部显示
          bodyStyle: { maxHeight: '70vh', overflow: 'auto' } // 移动端限制高度
        } : {
          width: "80%"
        })}>
        <Descriptions layout="vertical" bordered column={sampleColums}>
          <Descriptions.Item label="抽样时间">{sampleTimeDes}</Descriptions.Item>
          {sampleData.map((sample, index) => (
            <Descriptions.Item key={index} label={sample.expType}>
              <List>
                {sample.expSamples.map((expSample, expIndex) => (
                  <List.Item key={expIndex}>
                    <Typography.Link href={oldLink + expSample} target="_blank">
                      {expSample}
                    </Typography.Link>
                  </List.Item>
                ))}
              </List>
            </Descriptions.Item>
          ))}
        </Descriptions>
      </Modal>
    </>
  )
}
