import { getGraphData, getDefInfo } from '@/services/fact-monitor/dashboard'
import { Card, DatePicker, Input, Select, Space, Button, Segmented } from 'antd'
import { chunk } from 'lodash-es'
import dayjs from 'dayjs'
import { useEffect, useRef, useState, useCallback } from 'react'
import LineChart from './LineChart'
// import './Graph.ctc.css'
import { platform, platformEnum } from '@/utils'
import isEqual from 'lodash/isEqual'
import { getDeviceType } from '@/utils/hooks/useMediaQuery'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
function disabledDate(current) {
  return current && current > dayjs().endOf('day')
}

const TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
const CONTRACT_MONITOR_TYPES = ['BIZ_SCENE_CONTRACT', 'CONTRACT_VALIDATION', 'CONTRACT_CHECK']

const isContractValidationMonitor = (basicInfo, queryConfigNo) => {
  if (queryConfigNo) {
    return true
  }
  if (!basicInfo) {
    return false
  }
  const { monitorType, monitorBizType, configNo, bizSceneConfigNo, name, desc } = basicInfo
  if (configNo || bizSceneConfigNo) {
    return true
  }
  const type = monitorType || monitorBizType
  if (type && (CONTRACT_MONITOR_TYPES.includes(type) || String(type).includes('CONTRACT'))) {
    return true
  }
  return !!(name?.includes('契约校验') || desc?.includes('契约校验'))
}

const resolveConfigNo = (basicInfo, queryConfigNo) => {
  if (queryConfigNo) {
    return queryConfigNo
  }
  if (basicInfo?.configNo) {
    return basicInfo.configNo
  }
  if (basicInfo?.bizSceneConfigNo) {
    return basicInfo.bizSceneConfigNo
  }
  const nameMatch = basicInfo?.name?.match(/cp\d+[\w-]*/i)
  return nameMatch?.[0] || ''
}

const buildAnalysisUrl = (configNo) => {
  const endTime = dayjs().format(TIME_FORMAT)
  const startTime = dayjs().subtract(15, 'minutes').format(TIME_FORMAT)
  return `/business-contract/scene/analysis?configNo=${encodeURIComponent(
    configNo
  )}&startTime=${encodeURIComponent(startTime)}&endTime=${encodeURIComponent(endTime)}`
}

export default function Graph(props) {
  const [graphData, setGraphData] = useState([])
  const [date, setDate] = useState(dayjs(Date.now()).format('YYYY-MM-DD'))
  const [type, setType] = useState('basic')
  const [bypass, setByPass] = useState(props.query?.bypass || 'formal')
  const [monitorBasicInfo, setMonitorBasicInfo] = useState(null)
  const graphDataRef = useRef()
  const nameRef = useRef()
  const searchParams = new URL(location.href).searchParams
  const id = searchParams.get('id') || ''
  const queryConfigNo = props.query?.configNo || searchParams.get('configNo') || ''

  // 检测设备类型
  const deviceType = getDeviceType()
  const isMobile = deviceType === 'mobile'
  const handleGraphData = useCallback(
    async (bypass) => {
      const { body: basicInfo } = await getDefInfo({ id })
      setMonitorBasicInfo(basicInfo || null)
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

  const configNo = resolveConfigNo(monitorBasicInfo, queryConfigNo)
  const showAiAnalysis = isContractValidationMonitor(monitorBasicInfo, queryConfigNo) && !!configNo

  return (
    <>
      <Card
        title="通用监控图表"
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
        <AuthWrapper auth={['generic_monitor:edit', 'B00000108']}>
          <div className="tar mb10">
            <Button
              size={isMobile ? 'small' : 'middle'}
              target="_blank"
              href={`/fact-monitor/general/details?type=edit&id=${id}`}>
              编辑图表
            </Button>
          </div>
        </AuthWrapper>
        {[platformEnum.NSE, platformEnum.JD].includes(platform) && (
          <div className="text-right mb10">
            <Space>
              {showAiAnalysis && (
                <Button
                  type="primary"
                  size={isMobile ? 'small' : 'middle'}
                  target="_blank"
                  href={buildAnalysisUrl(configNo)}>
                  AI分析
                </Button>
              )}
              <Segmented
                value={bypass}
                size={isMobile ? 'small' : 'middle'}
                options={[
                  {
                    label: '正式',
                    value: 'formal',
                  },
                  {
                    label: '验证',
                    value: 'verify',
                  },
                  {
                    label: '旁路',
                    value: 'bypass',
                  },
                ]}
                onChange={(value) => {
                  setByPass(value)
                }}
              />
            </Space>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
          }}>
          <Space>
            <Input.Group compact>
              <Input
                style={{ width: '70px' }}
                readOnly
                size={isMobile ? 'small' : 'middle'}
                disabled
                defaultValue="预测线"
              />
              <Select
                size={isMobile ? 'small' : 'middle'}
                defaultValue="basic"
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
                  graphDataRef.current = filterData
                  setGraphData(filterData)
                  setType(val)
                }}></Select>
            </Input.Group>

            <DatePicker
              size={isMobile ? 'small' : 'middle'}
              style={{ width: isMobile ? '120px' : 'auto' }}
              allowClear={false}
              defaultValue={dayjs(Date.now())}
              disabledDate={disabledDate}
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
