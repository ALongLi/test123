import { QuestionCircleOutlined } from '@ant-design/icons'
import { Card, Col, Popover, Row } from 'antd'
import React, { useState } from 'react'
import PieChart from './PieChart'

export default function ByPassResWithChart({
  reportData,
  eventPoint,
  radioValue,
  showChart = true,
}) {
  let totalCount,
    diffCount,
    onlineRejectRate,
    bypassRejectRate,
    scoreDistributions,
    resultValidateFailRate,
    functionErrorFeatures,
    record
  if (radioValue == 'CTRIP') {
    record = reportData?.shaSiteReport?.summaryReport || {}
    // totalCount = reportData.totalCount
    // diffCount = reportData.diffCount
    // onlineRejectRate = reportData.onlineRejectRate
    // bypassRejectRate = reportData.bypassRejectRate
    scoreDistributions = reportData?.shaSiteReport?.scoreDistributions
    // resultValidateFailRate = reportData.resultValidateFailRate
  } else if (radioValue == 'TRIP') {
    record = reportData?.sgpSiteReport?.summaryReport || {}

    // totalCount = reportData.tripTotalCount
    // diffCount = reportData.tripDiffCount
    // onlineRejectRate = reportData.tripOnlineRejectRate
    // bypassRejectRate = reportData.tripBypassRejectRate
    scoreDistributions = reportData?.sgpSiteReport?.scoreDistributions
    // resultValidateFailRate = reportData.tripResultValidateFailRate
  }
  totalCount = record.totalCount
  diffCount = record.totalDiffCount
  onlineRejectRate = record.onlineRejectRate
  bypassRejectRate = record.bypassRejectRate
  resultValidateFailRate = record.resultValidateFailRate
  functionErrorFeatures = record.functionErrorFeatures

  const [chartVisible, setChartVisible] = useState(false)
  console.log('resultValidateFailRate', resultValidateFailRate)
  // const epName = `${epNo}-${eventPoint.map[epNo]}`
  const diffRate = ((diffCount / totalCount) * 100).toFixed(2)
  const renderResult = () => {
    if (functionErrorFeatures?.length > 0) {
      // 函数错误

      return (
        <div>
          <span className="text-red-500">函数错误：</span>
          依赖函数上下文的特征{functionErrorFeatures}可能存在错误，需关注
        </div>
      )
    }
    if (totalCount > 100 && diffCount == 0 && onlineRejectRate == bypassRejectRate) {
      return (
        <div>
          <span style={{ color: 'green' }}>旁路验证无问题：</span>
          生产与旁路结果无差异；旁路拒绝率与生产拒绝率一致
        </div>
      )
    }
    if (totalCount <= 100 && diffCount == 0) {
      return (
        <div>
          <span style={{ color: 'rgb(255,102,0)' }}>需关注：</span>
          旁路请求数过少，可能需要增加旁路观察时间
        </div>
      )
    }
    if (diffCount > 0) {
      const difference = Math.abs(
        parseFloat(onlineRejectRate) - parseFloat(bypassRejectRate)
      ).toFixed(2)

      return (
        <div>
          <span style={{ color: 'rgb(255,102,0)' }}>需关注：</span>
          生产与旁路共有 <span style={{ color: 'rgb(255,102,0)' }}>{diffCount}</span>
          笔差异，占总量的
          <span
            style={{ color: diffRate >= 10 ? 'rgb(255,102,0)' : 'inherit', marginRight: '5px' }}>
            {diffRate}%
          </span>
          ;
          {difference < 1 ? (
            <span>旁路拒绝率与生产拒绝率基本一致</span>
          ) : (
            <span>旁路拒绝率与生产拒绝率相差{difference}%</span>
          )}
          <Popover
            content={
              <>
                <div>
                  <p>生产拒绝率：{onlineRejectRate}</p>
                  <p>旁路拒绝率：{bypassRejectRate}</p>
                </div>
              </>
            }>
            <QuestionCircleOutlined />
          </Popover>
        </div>
      )
    }
  }
  return (
    <>
      <Card title="旁路验证结论" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex' }}>
          {renderResult()}
          {parseFloat(resultValidateFailRate) > 0 && (
            <div
              style={{
                color: '#ff0015',
                marginLeft: '10px',
                fontWeight: 600,
              }}>{`旁路结果校验不通过率${resultValidateFailRate}`}</div>
          )}
          {showChart && (
            <a
              className="pl-[20px] cursor-pointer"
              onClick={() => {
                setChartVisible(!chartVisible)
              }}>
              {chartVisible ? '隐藏' : '显示'}图表
            </a>
          )}
        </div>

        {diffCount > 0 &&
          chartVisible &&
          showChart &&
          scoreDistributions?.map((item, index) => {
            const { epNo, bypassLevelMap, onlineLevelMap } = item
            const epName = `${epNo}-${eventPoint?.[epNo]}`

            return (
              <Row key={epNo} justify="space-around" align="middle">
                <Col span={12}>
                  {/* 生产事件-{epName} */}
                  <PieChart
                    data={onlineLevelMap}
                    height={400}
                    epName={epName}
                    title="生产事件"
                    radioValue={radioValue}
                  />
                </Col>
                <Col span={12}>
                  {/* 旁路事件-{epName} */}
                  <PieChart
                    data={bypassLevelMap}
                    height={400}
                    epName={epName}
                    title="旁路事件"
                    radioValue={radioValue}
                  />
                </Col>
              </Row>
            )
          })}
      </Card>
    </>
  )
}
