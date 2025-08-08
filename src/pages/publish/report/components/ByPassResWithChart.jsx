import { QuestionCircleOutlined } from '@ant-design/icons'
import { Card, Col, Popover, Radio, Row } from 'antd'
import React, { useEffect, useState } from 'react'
import PieChart from './PieChart'

export default function ByPassResWithChart({
  webSiteList,
  setRadio,
  reportData,
  eventPoint,
  radioValue,
  showChart = true,
}) {
  const [chartVisible, setChartVisible] = useState(false)
  const [webSiteValue, setWebSiteValue] = useState(radioValue)
  let totalCount,
    diffCount,
    onlineRejectRate,
    bypassRejectRate,
    scoreDistributions,
    resultValidateFailRate,
    functionErrorFeatures,
    relatedDiffCount,
    record
  if (webSiteValue == 'CTRIP') {
    record = reportData?.shaSiteReport?.summaryReport || {}
    // totalCount = reportData.totalCount
    // diffCount = reportData.diffCount
    // onlineRejectRate = reportData.onlineRejectRate
    // bypassRejectRate = reportData.bypassRejectRate
    scoreDistributions = reportData?.shaSiteReport?.scoreDistributions
    // resultValidateFailRate = reportData.resultValidateFailRate
  } else if (webSiteValue == 'TRIP') {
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
  relatedDiffCount = record.relatedDiffCount

  console.log('resultValidateFailRate', resultValidateFailRate)
  // const epName = `${epNo}-${eventPoint.map[epNo]}`
  const diffRate = ((diffCount / totalCount) * 100).toFixed(2)

  const divisionRateByPassAndOnline =
    parseFloat(onlineRejectRate) && parseFloat(onlineRejectRate) != 0
      ? Math.abs(parseFloat(bypassRejectRate) / parseFloat(onlineRejectRate))
      : 0 //旁路拒绝率/生产拒绝率

  const diffRateByPassAndOnline = Math.abs(
    parseFloat(onlineRejectRate) - parseFloat(bypassRejectRate)
  ).toFixed(2) //∣旁路拒绝率−生产拒绝率∣

  const relatedDiffRate = totalCount && ((relatedDiffCount / totalCount) * 100).toFixed(2) //相关差异占比
  const renderFunError = () => {
    if (functionErrorFeatures?.length > 0) {
      // 函数错误
      return (
        <div>
          <span className="text-red-500">函数错误：</span>
          依赖函数上下文的特征{functionErrorFeatures}可能存在错误，需关注
        </div>
      )
    }
  }
  const renderResult = () => {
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
      if (diffRateByPassAndOnline > 10 || divisionRateByPassAndOnline > 2) {
        //

        return (
          <div>
            <div>
              <span className="text-red-500">旁路与生产拒绝差异率过大，需审批：</span>
              旁路拒绝率和生产拒绝率相差
              {diffRateByPassAndOnline}%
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
              ， 需增加产品审批
            </div>
            <div>
              <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
              {relatedDiffCount} 笔差异由于当前发布单引起，占总量的 {relatedDiffRate}%
            </div>

            <div>
              <span>旁路总差异：</span>
              生产与旁路共有 {diffCount} 占总量的 {diffRate}% ;
            </div>
          </div>
        )
      }

      return (
        <div>
          <div>
            <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
            {relatedDiffCount} 笔差异由于当前发布单引起，占总量的 {relatedDiffRate}%
          </div>

          <div>
            <span>旁路总差异：</span>
            生产与旁路共有 {diffCount} 占总量的 {diffRate}% ; 旁路拒绝率和生产拒绝率相差
            {diffRateByPassAndOnline}%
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
        </div>
      )
      return (
        <div>
          <div>
            <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
            {relatedDiffCount} 笔差异由于当前发布单引起，占总量的 {relatedDiffRate}%
            <span style={{ color: 'rgb(255,102,0)' }}>{diffCount}</span>
            笔差异，占总量的
            <span
              style={{ color: diffRate >= 10 ? 'rgb(255,102,0)' : 'inherit', marginRight: '5px' }}>
              {diffRate}%
            </span>
            ;
            {diffRateByPassAndOnline < 1 ? (
              <span>旁路拒绝率与生产拒绝率基本一致</span>
            ) : (
              <span>旁路拒绝率与生产拒绝率相差{diffRateByPassAndOnline}%</span>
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

          <div>
            <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
            生产与旁路共有 <span style={{ color: 'rgb(255,102,0)' }}>{diffCount}</span>
            笔差异，占总量的
            <span
              style={{ color: diffRate >= 10 ? 'rgb(255,102,0)' : 'inherit', marginRight: '5px' }}>
              {diffRate}%
            </span>
            ;
            {diffRateByPassAndOnline < 1 ? (
              <span>旁路拒绝率与生产拒绝率基本一致</span>
            ) : (
              <span>旁路拒绝率与生产拒绝率相差{diffRateByPassAndOnline}%</span>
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
        </div>
      )
    }
  }

  const calcWebsite = () => {
    const shaDiffCount = reportData?.shaSiteReport?.summaryReport?.totalDiffCount || 0
    const sgpDiffCount = reportData?.sgpSiteReport?.summaryReport?.totalDiffCount || 0
    if (shaDiffCount >= sgpDiffCount) {
      return 'CTRIP'
    }
    return 'TRIP'
  }

  useEffect(() => {
    if (reportData.releaseTarNo) {
      const webSite = calcWebsite()
      setWebSiteValue(webSite)
      if (setRadio) {
        setRadio(radioValue)
      }
    }
  }, [reportData])
  const handleChange = (e) => {
    radioValue = e.target.value
    setWebSiteValue(radioValue)
    if (setRadio) {
      setRadio(radioValue)
    }
  }
  return (
    <>
      <Card
        title={
          <>
            <div className="df">
              <div>
                <Radio.Group
                  onChange={handleChange}
                  // defaultValue={radioValue}
                  value={webSiteValue}
                  buttonStyle="solid">
                  {webSiteList.map(({ value, name, label }) => {
                    const val = value || name
                    return (
                      <Radio.Button value={val} key={val}>
                        {label}
                      </Radio.Button>
                    )
                  })}
                </Radio.Group>
              </div>
            </div>
          </>
        }
        style={{ marginBottom: '20px' }}>
        <h1
          className="font-size-24 "
          style={{
            fontSize: '18px',
          }}>
          旁路报告：
        </h1>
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
              {chartVisible ? '隐藏' : '查看'}差异图
            </a>
          )}
        </div>
        <div style={{ display: 'flex' }}>{renderFunError()}</div>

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
