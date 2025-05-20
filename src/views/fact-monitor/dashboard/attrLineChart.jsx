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
        tooltip: {
          trigger: 'axis',

          position: function (point, params, dom, rect, size) {
            // 鼠标坐标和提示框位置的参考坐标系是：以外层div的左上角那一点为原点，x轴向右，y轴向下
            // 提示框位置
            var x = 0 // x坐标位置
            var y = 0 // y坐标位置

            // 当前鼠标位置
            var pointX = point[0]
            var pointY = point[1]

            // 外层div大小
            // var viewWidth = size.viewSize[0];
            // var viewHeight = size.viewSize[1];

            // 提示框大小
            var boxWidth = size.contentSize[0]
            var boxHeight = size.contentSize[1]

            // boxWidth > pointX 说明鼠标左边放不下提示框
            if (boxWidth > pointX) {
              x = 5
            } else {
              // 左边放的下
              x = pointX - boxWidth
            }

            // boxHeight > pointY 说明鼠标上边放不下提示框
            if (boxHeight > pointY) {
              y = 5
            } else {
              // 上边放得下
              y = pointY - boxHeight
            }

            return [x, y]
          },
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

        xAxis: [
          {
            type: 'time',
            boundaryGap: false,
            maxInterval: 3600 * 1000,
            minInterval: 60 * 1000,
            // data: graphData.find(item => item.dataType !== 'hitRate')?.xData || [],
            alignTicks: true,
            axisLabel: {
              show: type == 'large' ? true : false,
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
        ],
        series: filteredLineData?.map((item) => ({
          name: item.attrCode,
          type: 'line',
          showSymbol: item.dataType === 'hitRate',
          yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
          xAxisIndex: 0,
          itemStyle: {
            emphasis: {
              borderWidth: showTable ? 10 : 0, // 高亮状态下边框宽度
            },
          },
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
              itemStyle: {
                emphasis: {
                  borderWidth: showTable ? 10 : 0, // 高亮状态下边框宽度
                },
              },
              data: item.data,
            })),
          }
          chartInstance.setOption(option)
        }
      } else {
        renderChart()
      }
    }
  }, [graphData, dataType])

  useEffect(() => {
    chartInstanceRef.current?.clear()
    chartInstanceRef.current = null
    setSearchText('')
  }, [bypass, date, sceneCode])

  useEffect(() => {
    setSearchText('')
  }, [dataType])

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
        showModal()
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
      chartInstanceRef.current && chartInstanceRef.current.dispose()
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
      tooltip: {
        trigger: 'axis',

        position: function (point, params, dom, rect, size) {
          // 鼠标坐标和提示框位置的参考坐标系是：以外层div的左上角那一点为原点，x轴向右，y轴向下
          // 提示框位置
          var x = 0 // x坐标位置
          var y = 0 // y坐标位置

          // 当前鼠标位置
          var pointX = point[0]
          var pointY = point[1]

          // 外层div大小
          // var viewWidth = size.viewSize[0];
          // var viewHeight = size.viewSize[1];

          // 提示框大小
          var boxWidth = size.contentSize[0]
          var boxHeight = size.contentSize[1]

          // boxWidth > pointX 说明鼠标左边放不下提示框
          if (boxWidth > pointX) {
            x = 5
          } else {
            // 左边放的下
            x = pointX - boxWidth
          }

          // boxHeight > pointY 说明鼠标上边放不下提示框
          if (boxHeight > pointY) {
            y = 5
          } else {
            // 上边放得下
            y = pointY - boxHeight
          }

          return [x, y]
        },
      },
      legend: {
        data: graphData?.map((item) => item.attrCode),
        // bottom: 10,
        selected: graphData?.reduce((acc, cur) => {
          acc[cur.attrCode] = cur.visible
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

      xAxis: [
        {
          type: 'time',
          boundaryGap: false,
          maxInterval: 3600 * 1000,
          minInterval: 60 * 1000,
          // data: graphData.find(item => item.dataType !== 'hitRate')?.xData || [],
          alignTicks: true,
          axisLabel: {
            show: type == 'large' ? true : false,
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
      ],
      series: graphData?.map((item) => ({
        emphasis: {
          focus: 'self'
        },
        name: item.attrCode,
        type: 'line',
        showSymbol: item.dataType === 'hitRate',
        yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
        xAxisIndex: item.dataType === 'hitRate' ? 0 : 0,
        itemStyle: {
          emphasis: {
            borderWidth: showTable ? 10 : 0, // 高亮状态下边框宽度
          },
        },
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
              show: type == 'large' ? true : false,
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
              show: type == 'large' ? true : false,
              interval: 'auto',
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
            bottom: 0,
          },
          series: dataRef?.current?.map((item) => ({
            name: item.attrCode,
            type: 'line',
            showSymbol: item.dataType === 'hitRate',
            yAxisIndex: item.dataType === 'hitRate' ? 1 : 0,
            xAxisIndex: 0,
            itemStyle: {
              emphasis: {
                borderWidth: showTable ? 10 : 0, // 高亮状态下边框宽度
              },
            },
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
      chartInstance.on('click', function (params) {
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
    chartInstance.dispatchAction({
      type: 'takeGlobalCursor',
      key: 'dataZoomSelect',
      dataZoomSelectActive: true,
    })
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
      <div ref={chartRef} className="chart" style={{ width: '100%', height: height }}></div>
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
        width="80%">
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
