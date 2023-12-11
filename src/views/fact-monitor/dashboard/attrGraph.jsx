import { getAttrGraphData,getAttrSampleData } from '@/services/fact-monitor/dashboard'
import { Card, DatePicker, Input, Select, Space } from 'antd'
import { chunk } from 'lodash-es'
import moment from 'moment'
import { useEffect, useRef, useState } from 'react'
import LineChart from './attrLineChart'

function disabledDate(current) {
  return current && current > moment().endOf('day')
}
export default function Graph(props) {
  console.log("props--图表",props)
  const [graphData, setGraphData] = useState([])
  const [date, setDate] = useState(moment(Date.now()).format('YYYY-MM-DD'))
  const [type, setType] = useState('basic')
  const bypass = parseInt(props.query?.bypass || 0)
  const graphDataRef = useRef()
  const nameRef = useRef()

  const handleGraphData = async (bypass) => {
    const searchParams = new URL(location.href).searchParams
    const id = searchParams.get('id') || ''
    const label = searchParams.get('label') || ''
    nameRef.current = label
    // const { body } = await getGraphData({
    //   id: id,
    //   date,
    //   bypass,
    // })
    const { body } = await getAttrGraphData({
      "bypass": "0",
      "date": "2023-12-08",
      "id": "65572c74179e8244cbd89729"
    })
    console.log("body图表数据",body)
    body.forEach((graphItem) => {
      const xData = graphItem.data.map((item) => moment(item[0]).format('YYYY-MM-DD HH:mm:ss'))
      const yData = graphItem.data.map((item) => item[1])
      graphItem?.sample?.forEach((item) => {
        item[0] = moment(item[0]).format('YYYY-MM-DD HH:mm:ss')
      })
      graphItem.samplObj = Object.fromEntries(graphItem?.sample || [])
      graphItem.xData = xData
      graphItem.yData = yData
      graphItem.yDataChunk = chunk(yData, 60)
    })
    graphDataRef.current = body
    setGraphData(body)
  }
  useEffect(() => {
    handleGraphData(bypass)
    let timer
    clearInterval(timer)
    timer = setInterval(() => {
      handleGraphData(bypass)
    }, 1000 * 6)
    return () => {
      clearInterval(timer)
    }
  }, [date, bypass])
  return (
    <>
      <Card
        title="属性监控图表"
        extra={
          <Space>
            {/* <Button
              icon={<RollbackOutlined />}
              onClick={() => {
                history.go(-1)
              }}>
              返回
            </Button> */}
          </Space>
        }>
        <div
          style={{
            display: 'flex',
          }}>
          <Space>
            <Input.Group compact>
              <Input style={{ width: '70px' }} readOnly disabled defaultValue="预测线" />
              <Select
                defaultValue="basic"
                options={[
                  {
                    label: '不显示',
                    value: 'basic',
                  },
                  { label: '十日平均', value: 'avg10' },
                  { label: '移动平均', value: 'ma' },
                ]}
                onChange={(val) => {
                  const filterData = graphDataRef.current?.filter(
                    (item) => item.dataType == 'basic' || item.dataType == val
                  )

                  setGraphData(filterData)
                  setType(val)
                  console.log('click')
                }}></Select>
            </Input.Group>

            <DatePicker
              allowClear={false}
              defaultValue={moment(Date.now())}
              disabledDate={disabledDate}
              onChange={(date, dateString) => {
                setDate(dateString)
              }}
            />
          </Space>
          <div
            style={{
              marginLeft: 'calc(50% - 400px)',
              fontSize: '20px',
            }}>
            {nameRef.current}
          </div>
        </div>

        <LineChart
          type="large"
          bypass={bypass}
          date={date}
          dataType={type}
          graphData={graphData}
          height={400}
        />
      
      </Card>
    </>
  )
}
