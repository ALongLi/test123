import { useEffect, useRef, useState } from 'react'
import { getAttrSampleData } from '@/services/fact-monitor/dashboard'
import * as echarts from 'echarts'
import { List, Modal, Table, Typography, message,Descriptions,Input} from 'antd'
// import { getFatEnv } from '@/utils/common'

export default function LineChart({
  graphData,
  height,
  dataType = 'basic',
  showTable = true,
  bypass,
  date,
  type = 'small',
  id
}) {
   
  console.log("graphData子组件--",graphData)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [sampleData, setSampleData] = useState([])
  const [sampleTimeDes,setSampleTimeDes] = useState("")
  const [sampleColums,setSampleColums] = useState(2)
  const [searchText, setSearchText] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const ctrlDownRef = useRef(false)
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
    setSearchText(value);
    const tableData =  graphData.filter((item) => !item.avg10Data)
    // 过滤数据
    const filteredTableData = tableData.filter(item =>
      item.attrCode.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredData(filteredTableData);
  };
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
      console.log("graphData刷新--",graphData)
      setFilteredData( graphData?.filter((item) => !item.avg10Data));
      if (dataRef.current?.length > 0 && chartInstanceRef.current) {
        let chartInstance = chartInstanceRef.current

        if (chartInstance) {
          chartInstance.setOption({
            xAxis: {
              data: graphData[0]?.xData,
            },
            series: graphData?.map((item) => ({
              name: item.attrCode,
              type: 'line',
              showSymbol: true,
              data: item.yData,
            })),
          })
        }
      } else {
        renderChart()
      }

      dataRef.current = graphData
    }
  }, [graphData, dataType])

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
  
// const MockSamples = [
//   {
//       "expType": "空值",
//       "expSamples": [
//           "0d105e8cdsadsadsadsa7d884"
//       ]
//   },
//   {
//       "expType": "自定",
//       "expSamples": [
//         "0aaabnnnn884",
//         "dsadsadasdasdasdas",
//         "0aaabnnnn884",
//         "dsadsadasdasdasdas",
//         "0aaabnnnn884",
//         "dsadsadasdasdasdas",
//         "0aaabnnnn884",
//         "dsadsadasdasdasdas",
//         "0aaabnnnn884",
//         "dsadsadasdasdasdas",
//       ]
//   },

// ]

  const getSampleData = async (attrCode,sampleTime) => {
    let res = await getAttrSampleData({
      attrCode:attrCode,
      "bypass": bypass,
       "id": id, 
       "sampleTime": sampleTime
    })
    console.log("res--",res)
    const {code, body= {}} =  res || {}
    if (res.code == "0") {
      
      setSampleTimeDes(body?.sampleTime)
     setSampleData(body?.samples)
      setSampleColums(body?.samples?.length + 1) 
    
      // setSampleData(MockSamples)
      // setSampleColums(MockSamples?.length + 1) 
      if(body?.samples && body?.samples?.length >0){
        showModal()
      }
      
    } else {
      message.error(res.message)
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
    // chartInstance.clear()
    //配置项(数据都来自于props)
    let options = {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: graphData?.map((item) => item.attrCode),
        // bottom: 10,
        selected: graphData?.reduce((acc, cur) => {
          console.log("acc---",acc,cur)
          acc[cur.attrCode] = !cur.visible
          console.log("acc2---",acc)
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
        name: item.attrCode,
        type: 'line',
        showSymbol: true,
        data: item.yData,
      })),
    }

    options && chartInstance.setOption(options)
    chartInstance.off('legendselectchanged')
    // 底部展示lengend折线图标的点击
    chartInstance.on('legendselectchanged', ({ name, selected }) => {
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
    chartInstance.off('dataZoom')
    chartInstance.on('dataZoom', ({ batch }) => {
      const { start, end } = batch[0]
      if (start == 0 && end == 100) {
        chartInstance.setOption({
          xAxis: {
            axisLabel: {
              show: type == 'large' ? true : false,
              interval: 59,
              formatter: (data) => data.substring(11, 16),
            },
          },
        })
      } else {
        chartInstance.setOption({
          xAxis: {
            axisLabel: {
              show: type == 'large' ? true : false,
              interval: 'auto',
              formatter: (data) => data.substring(11, 16),
            },
          },
        })
      }
    })
    chartInstance.getZr().off('click')
    if (showTable) {
      chartInstance.getZr().on('click', function (params) {

        var pointInPixel = [params.offsetX, params.offsetY]
        console.log("params---",params)
        console.log("pointInPixel---",pointInPixel)
        if (chartInstance.containPixel('grid', pointInPixel)) {
          var pointInGrid = chartInstance.convertFromPixel({ seriesIndex: 0 }, pointInPixel)
          var xIndex = pointInGrid[0]
          let seriesIndex
          // if (params.topTarget.type === 'ec-polyline') {
          //   seriesIndex = params.topTarget.parent.parent.__ecComponentInfo.index
          // }
          // //点击拐点
          // else if (params.topTarget.type === 'Line') {
          //   seriesIndex = params?.target?.parent?.parent?.__ecComponentInfo?.index
          // }

          var op = chartInstance.getOption()
          console.log("op点击---", op,xIndex)
          console.log("seriesIndex---",seriesIndex)
          
        //获得图表中我们想要的数据
        var xTime = op.xAxis[0].data[xIndex]
        var sampleTime = new Date(xTime).getTime()
        var xCode = op.series[0].name
        console.log("xTime---",xTime)
        console.log("xCode--",xCode)
        getSampleData(xCode, sampleTime)
        // const selectedItem = graphData[seriesIndex]
        // const selectedSampl = selectedItem.samplObj[xName] || []
        // setSampleData(selectedSampl)
         
  
        }
      })
    }
    chartInstance.dispatchAction({
      type: 'takeGlobalCursor',
      key: 'dataZoomSelect',
      dataZoomSelectActive: true,
    })
  }
  const handleResize = () => {
    chartInstanceRef.current && chartInstanceRef.current?.resize()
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
            style={{ marginBottom: 16,width: '300px'}}
          />

        <Table
          dataSource={filteredData}
          pagination={false}
          scroll={{ x: 1500 }}
          size="small"
          columns={columns}></Table>
        </>
      )}

      <Modal title="异常抽样"
         visible={isModalOpen} 
         onOk={handleOk} 
         onCancel={handleCancel}
         width='80%'
         >
        {/* <List
          header={<div>事件</div>}
          dataSource={sampleData}
          renderItem={(item) => (
            <List.Item>
              <Typography.Link href={oldLink + item} target="_blank">
                {item}
              </Typography.Link>
            </List.Item>
          )}></List> */}
  
        <Descriptions layout="vertical" bordered column={sampleColums}>
          <Descriptions.Item 
              label="抽样时间"
            >
              {sampleTimeDes}
          </Descriptions.Item>
          {sampleData.map((sample, index) => (
            <Descriptions.Item  
                key={index} label={sample.expType}
             
              >
              <List>
                {sample.expSamples.map((expSample, expIndex) => (
                 <List.Item key={expIndex} >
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
