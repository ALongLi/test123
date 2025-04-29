import { useEffect, useRef, useState } from 'react'
import { getGraphData, getDefInfo } from '@/services/fact-monitor/dashboard'
import { Card, DatePicker, Input, Select, Space, Button, Segmented } from 'antd'
import { chunk } from 'lodash-es'
import moment from 'moment'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LineChart from './LineChart'
import './Graph.ctc.css'
import { platform, platformEnum } from '@/utils'
import { RollbackOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
function disabledDate(current) {
  return current && current > moment().endOf('day')
}

export default function Graph({ roles, query }) {
  const [graphData, setGraphData] = useState([])
  const [date, setDate] = useState(moment(Date.now()).format('YYYY-MM-DD'))
  const [type, setType] = useState('basic')
  const [bypass, setByPass] = useState(query?.bypass || 'formal')
  const graphDataRef = useRef()
  const nameRef = useRef()
  const navigate = useNavigate()

  const searchParams = new URL(location.href).searchParams
  const id = searchParams.get('id') || ''
  const handleGraphData = async (bypass) => {
    const { body: basicInfo } = await getDefInfo({ id })

    const label = searchParams.get('label') || basicInfo?.name || ''
    nameRef.current = label
    const { body } = await getGraphData({
      id: id,
      date,
      flowType: bypass,
    })
    body.forEach((graphItem) => {
      const xData = graphItem.data.map((item) => moment(item[0]).format('YYYY-MM-DD HH:mm:ss'))
      const yData = graphItem.data.map((item) => item[1])
      const numberData = graphItem.data.map(item => [Number(item[0]), Number(item[1])]);
      graphItem?.sample?.forEach((item) => {
        item[0] = moment(item[0]).format('YYYY-MM-DD HH:mm:ss')
      })
      graphItem.samplObj = Object.fromEntries(graphItem?.sample || [])
      graphItem.xData = xData
      graphItem.yData = yData
      graphItem.data = numberData
      graphItem.yDataChunk = chunk(yData, 60)
    })
    graphDataRef.current = body
    setGraphData(body?.filter((item) => item.dataType == 'basic' || item.dataType == type || item.dataType == 'hitRate'))
  }
  const bypassChange = () => {
    let newbypass = bypass
    if (newbypass == 0) {
      newbypass = 1
    } else {
      newbypass = 0
    }
    setByPass(newbypass)
    handleGraphData(newbypass)
  }
  useEffect(() => {
    let timer
    handleGraphData(bypass)
    clearInterval(timer)
    timer = setInterval(() => {
      handleGraphData(bypass)
    }, 1000 * 60)
    return () => {
      clearInterval(timer)
    }
  }, [date, bypass])
  return (
    <>
      <Card
        title="业务监控图表"
        extra={
          <Space>
            <Button
              icon={<RollbackOutlined />}
              onClick={() => {
                navigate('/fact-monitor/definition?name=' + nameRef.current)
              }}>
              返回
            </Button>
          </Space>
        }>
        <AuthWrapper auth={['biz_monitor:edit', 'B00000233']}>
          <div className="tar mb10">
            <Button target="_blank" href={`/fact-monitor/definition/details?type=edit&id=${id}`}>
              编辑图表
            </Button>
          </div>
        </AuthWrapper>
        {[platformEnum.NSE, platformEnum.JD].includes(platform) && (
          <div className="tar mb10">
            {/* <span className="mr10 c0a70e3 fwb">当前状态:{bypass == 0 ? '生产' : '旁路'}</span> */}
            {/* <Button onClick={bypassChange}>{bypass == 0 ? '切换至旁路' : '切换至生产'}</Button> */}
            <Segmented
              value={bypass}
              options={[
                isCanOption(roles, ['biz_monitor:view', 'B00000104'])
                  ? {
                    label: '正式',
                    value: 'formal',
                  }
                  : null,
                isCanOption(roles, ['biz_monitor_bypass:view', 'B00000173'])
                  ? {
                    label: '验证',
                    value: 'verify',
                  }
                  : null,
                isCanOption(roles, ['biz_monitor_bypass:view', 'B00000174'])
                  ? {
                    label: '旁路',
                    value: 'bypass',
                  }
                  : null,
              ].filter(Boolean)}
              onChange={(value) => {
                setByPass(value)
                handleGraphData(value)
              }}
            />
          </div>
        )}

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
                    (item) => item.dataType == 'basic' || item.dataType == val || item.dataType == 'hitRate'
                  )
                  console.log('clickfilterData----', filterData)
                  console.log('graphDataRef----', graphDataRef.current)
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
