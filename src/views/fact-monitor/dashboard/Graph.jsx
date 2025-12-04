import { useEffect, useRef, useState, useCallback } from 'react'
import { getGraphData, getDefInfo } from '@/services/fact-monitor/dashboard'
import { Card, DatePicker, Input, Select, Space, Button, Segmented } from 'antd'
import { chunk } from 'lodash-es'
import dayjs from 'dayjs'

import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LineChart from './LineChart'
import './Graph.ctc.css'
import { platform, platformEnum } from '@/utils'
import { RollbackOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import isEqual from 'lodash/isEqual'
import { getDeviceType } from '@/utils/hooks/useMediaQuery'
function disabledDate(current) {
  return current && current > dayjs().endOf('day')
}

export default function Graph({ roles, query }) {
  const [graphData, setGraphData] = useState([])
  const [date, setDate] = useState(dayjs(Date.now()).format('YYYY-MM-DD'))
  const [type, setType] = useState('basic')
  const [bypass, setByPass] = useState(query?.bypass || 'formal')
  const graphDataRef = useRef()
  const nameRef = useRef()
  const navigate = useNavigate()
  const searchParams = new URL(location.href).searchParams
  const id = searchParams.get('id') || ''

  // 检测设备类型
  const deviceType = getDeviceType()
  const isMobile = deviceType === 'mobile'
  const handleGraphData = useCallback(
    async (bypass) => {
      const { body: basicInfo } = await getDefInfo({ id })
      const label = searchParams.get('label') || basicInfo?.name || ''
      nameRef.current = label
      const { body } = await getGraphData({
        id: id,
        date,
        flowType: bypass,
      })
      body.forEach((graphItem) => {
        const { data, sample } = graphItem
        const xData = []
        const yData = []
        const numberData = data.map(([x, y]) => {
          const formattedX = dayjs(x).format('YYYY-MM-DD HH:mm:ss')
          xData.push(formattedX)
          yData.push(y)

          return [Number(x), Number(y)]
        })
        // 格式化 sample 数据
        if (sample) {
          sample.forEach((item) => {
            item[0] = dayjs(item[0]).format('YYYY-MM-DD HH:mm:ss')
          })
          graphItem.samplObj = Object.fromEntries(sample)
        } else {
          graphItem.samplObj = {}
        }
        // 更新 graphItem 属性
        graphItem.xData = xData
        graphItem.yData = yData
        graphItem.data = numberData
        graphItem.yDataChunk = chunk(yData, 60)
      })
      const newFilteredData = body?.filter(
        (item) => item.dataType == 'basic' || item.dataType == type
      )
      if (!isEqual(graphDataRef.current, newFilteredData)) {
        graphDataRef.current = newFilteredData
        setGraphData(newFilteredData)
      }
    },
    [id, date, type]
  )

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
  }, [handleGraphData, bypass])

  return (
    <>
      <Card
        title="业务监控图表"
        extra={
          <Space>
            <Button
              onClick={() => {
                navigate('/fact-monitor/definition?name=' + nameRef.current)
              }}>
              返回
            </Button>
          </Space>
        }>
        <AuthWrapper auth={['biz_monitor:edit', 'B00000233']}>
          <div className="tar mb10">
            <Button
              size={isMobile ? 'small' : 'middle'}
              target="_blank"
              href={`/fact-monitor/definition/details?type=edit&id=${id}`}>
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
              size={isMobile ? 'small' : 'middle'}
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
              }}
            />
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
          }}>
          <Space size={isMobile ? 'small' : 'middle'}>
            <Input.Group compact>
              <Input
                style={{ width: '70px' }}
                size={isMobile ? 'small' : 'middle'}
                readOnly
                disabled
                defaultValue="预测线"
              />
              <Select
                defaultValue="basic"
                size={isMobile ? 'small' : 'middle'}
                style={{ width: isMobile ? '80px' : 'auto' }}
                options={[
                  {
                    label: '不显示',
                    value: 'basic',
                  },
                  { label: '十日平均', value: 'avg10' },
                  { label: '移动平均', value: 'ma' },
                  { label: '命中率', value: 'hitRate' },
                ]}
                onChange={(val) => {
                  const filterData = graphDataRef.current?.filter(
                    (item) => item.dataType == 'basic' || item.dataType == val
                  )
                  console.log('clickfilterData----', filterData)
                  console.log('graphDataRef----', graphDataRef.current)
                  graphDataRef.current = filterData
                  setGraphData(filterData)
                  setType(val)
                }}></Select>
            </Input.Group>

            <DatePicker
              allowClear={false}
              defaultValue={dayjs(Date.now())}
              disabledDate={disabledDate}
              size={isMobile ? 'small' : 'middle'}
              style={{ width: isMobile ? '120px' : 'auto' }}
              onChange={(date, dateString) => {
                setDate(dateString)
              }}
            />
          </Space>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div
              style={{
                fontSize: '20px',
                marginTop: '10px',
              }}>
              {nameRef.current}
            </div>
          </div>
        </div>

        <LineChart
          type="large"
          bypass={bypass}
          date={date}
          dataType={type}
          graphData={graphData}
          height={400}
          isMobile={isMobile}
        />
      </Card>
    </>
  )
}
