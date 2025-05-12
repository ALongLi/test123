import { getAttrGraphData, getAttrBasicInfo } from '@/services/fact-monitor/dashboard'
import { Card, DatePicker, Input, Select, Space, Button } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import { chunk } from 'lodash-es'
import moment from 'moment'
import { useEffect, useRef, useState } from 'react'
import LineChart from './attrLineChart'
import { useAsyncEffect } from 'ahooks'
import { getAllScenesInCp } from '@/services/cp-manager/attrbute-script'
function disabledDate(current) {
  return current && current > moment().endOf('day')
}

export default function Graph(props) {
  const [graphData, setGraphData] = useState([])
  const [date, setDate] = useState(moment(Date.now()).format('YYYY-MM-DD'))
  const [type, setType] = useState('basic')
  const [sceneCode, setSceneCode] = useState('')
  const [sceneList, setScenesList] = useState([])
  const bypass = parseInt(props?.query?.bypass || 0)
  const graphDataRef = useRef()
  const nameRef = useRef()
  const searchParams = new URL(location.href).searchParams
  const cpId = searchParams.get('id') || ''

  const handleGraphData = async (bypass) => {
    const searchParams = new URL(location.href).searchParams
    const id = searchParams.get('id') || ''
    // const label = searchParams.get('label') || ''

    const params = {
      id: id,
      date,
      bypass,
    }
    if (sceneCode) params.scene = sceneCode
    const { body } = await getAttrGraphData(params)
    body?.forEach((graphItem) => {
      // 时间轴
      const xData = graphItem.data.map((item) => moment(item[0]).format('YYYY-MM-DD HH:mm:ss'))
      const yData = graphItem.data.map((item) => item[1])
      const numberData = graphItem.data.map(item => [Number(item[0]), Number(item[1])]);
      graphItem?.sample?.forEach((item) => {
        item[0] = moment(item[0]).format('YYYY-MM-DD HH:mm:ss')
      })
      graphItem.xData = xData
      graphItem.yData = yData
      graphItem.data = numberData
      graphItem.yDataChunk = chunk(yData, 60)
    })

    graphDataRef.current = body
    // 首页加载时  过滤掉十日平均的数据
    if (type === 'avg10') {
      setGraphData(body)
    } else {
      setGraphData(body?.filter((item) => !item.avg10Data))
    }
  }

  useEffect(() => {
    handleGraphData(bypass)
    //  这里为什么要加定时器 定时刷新接口呢
    // let timer
    // clearInterval(timer)
    // timer = setInterval(() => {
    //   handleGraphData(bypass)
    // }, 1000 * 10)
    // return () => {
    //   clearInterval(timer)
    // }
  }, [date, bypass, sceneCode])

  useAsyncEffect(async () => {
    const epNo = searchParams.get('epNo') || ''
    let res = await getAllScenesInCp({
      epNo,
    })

    if (res.code === '0') {
      const list = res.body?.map((item) => ({
        label: `${item?.key}-${item?.value}`,
        value: item?.key,
        disabled: item?.extra?.isDefault,
      }))

      setScenesList(list)
    }
  }, [])
  useAsyncEffect(async () => {
    const { body: basicInfo } = await getAttrBasicInfo({ id: cpId })

    const label = basicInfo?.name || ''
    nameRef.current = label
  }, [])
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
                ]}
                onChange={(val) => {
                  const filterData = graphDataRef.current?.filter((item) =>
                    val === 'avg10' ? item : !item.avg10Data
                  )
                  setGraphData(filterData)
                  setType(val)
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

            <Input.Group compact>
              <Input style={{ width: '70px' }} readOnly disabled defaultValue="场景" />
              <Select
                placeholder="全部"
                minWidth={200}
                style={{
                  minWidth: '200px',
                }}
                allowClear={true}
                options={sceneList}
                onChange={(val) => {
                  setSceneCode(val)
                }}></Select>
            </Input.Group>
          </Space>
          <div
            style={{
              marginLeft: 'calc(50% - 670px)',
              fontSize: '20px',
            }}>
            {nameRef.current}
          </div>
        </div>

        <LineChart
          type="large"
          id={cpId}
          bypass={bypass}
          date={date}
          sceneCode={sceneCode}
          dataType={type}
          graphData={graphData}
          height={400}
        />
      </Card>
    </>
  )
}
