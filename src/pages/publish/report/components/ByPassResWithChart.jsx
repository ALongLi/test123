import { PieChartOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { Card, Col, Popover, Row, Tabs, Tooltip } from 'antd'
import { useEffect, useState } from 'react'
import PieChart from './PieChart'
import MarkDown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight' // 代码高亮
import rehypeRaw from 'rehype-raw' // 支持 HTML 标签
import remarkGfm from 'remark-gfm' // 支持表格、任务列表
export const reportTypeDesc = {
  noDiff: {
    label: '无差异',
    color: 'black', //#00BFFF
  },
  needSecondReview: {
    label: '请谨慎发布',
    color: 'rgb(239 68 68)', //#ef4444
  },

  addBypassTime: {
    label: '建议增加旁路观察时间',
    color: '#fb923c', //#00BFFF
  },
  // 需关注
  needAttention: {
    label: '需关注差异事件',
    color: '#fb923c', //#fb923c
  },
}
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

  let reportType = 'needAttention'
  if (diffCount > 0) {
    reportType = 'needAttention'
  }
  if (totalCount <= 100 && diffCount == 0) {
    reportType = 'addBypassTime'
  }
  if (totalCount > 100 && diffCount == 0 && onlineRejectRate == bypassRejectRate) {
    reportType = 'noDiff'
  }

  if (
    diffRateByPassAndOnline > 10 ||
    divisionRateByPassAndOnline > 2 ||
    functionErrorFeatures?.length > 0
  ) {
    reportType = 'needSecondReview'
  }
  const relatedDiffRate = totalCount && ((relatedDiffCount / totalCount) * 100).toFixed(2) //相关差异占比
  const renderFunError = () => {
    if (functionErrorFeatures?.length > 0) {
      // 函数错误
      return (
        <div>
          <span className="text-red-500">函数错误：</span>
          依赖函数上下文的特征{functionErrorFeatures.join('、')}可能存在错误，需关注
        </div>
      )
    }
  }
  const renderResult = () => {
    if (totalCount > 100 && diffCount == 0 && onlineRejectRate == bypassRejectRate) {
      return (
        <div>
          <span>旁路验证无差异：</span>旁路共{totalCount}
          笔事件；旁路拒绝率与生产拒绝率一致，无可抽样差异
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
              {relatedDiffCount != 0 ? (
                <>
                  <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
                  {relatedDiffCount} 笔差异需关注，占总量的 {relatedDiffRate}%
                </>
              ) : (
                <>
                  <span>当前发布单差异：</span>
                  当前发布单无关联差异
                </>
              )}
            </div>

            <div>
              <span>
                旁路总差异
                {scoreDistributions?.length > 0 && (
                  <span
                    className="pl-[4px] cursor-pointer text-red-500"
                    onClick={() => {
                      setChartVisible(!chartVisible)
                    }}>
                    {/* {chartVisible ? '隐藏' : '查看'}结果差异分布 */}

                    <Tooltip title="点击查看结果差异分布">
                      <PieChartOutlined />{' '}
                    </Tooltip>
                  </span>
                )}
                ：
              </span>
              生产与旁路共有 {diffCount} 笔差异， 占总量的 {diffRate}% ;
            </div>
          </div>
        )
      }
      return (
        <div>
          <div>
            {relatedDiffCount != 0 ? (
              <>
                <span style={{ color: 'rgb(255,102,0)' }}>当前发布单差异：</span>
                {relatedDiffCount} 笔差异需关注，占总量的 {relatedDiffRate}%
              </>
            ) : (
              <>
                <span>当前发布单差异：</span>
                当前发布单无关联差异
              </>
            )}
          </div>

          <div>
            <span>
              旁路总差异
              {scoreDistributions?.length > 0 && (
                <span
                  className="pl-[4px] cursor-pointer text-red-500"
                  onClick={() => {
                    setChartVisible(!chartVisible)
                  }}>
                  {/* {chartVisible ? '隐藏' : '查看'}结果差异分布 */}

                  <Tooltip title="点击查看结果差异分布">
                    <PieChartOutlined />{' '}
                  </Tooltip>
                </span>
              )}
              ：
            </span>
            生产与旁路共有 {diffCount} 笔差异，占总量的 {diffRate}% ; 旁路拒绝率和生产拒绝率相差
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
        setRadio(webSite)
      }
    }
  }, [reportData])
  const handleChange = (radioValue) => {
    debugger
    // radioValue = e.target.value
    setWebSiteValue(radioValue)
    if (setRadio) {
      setRadio(radioValue)
    }
  }
  return (
    <>
      <Card className="card-wrap mb-[10px] border-revert">
        <Tabs
          // defaultActiveKey={webSiteValue}
          activeKey={webSiteValue}
          items={webSiteList.map(({ value, name, label }) => {
            const val = value || name
            return {
              key: val,
              label: label || name,
            }
          })}
          onChange={handleChange}
        />
        {/* <h1
          className="font-size-24 "
          style={{
            fontSize: '16px',
          }}>
          旁路结论：
          <span style={{ color: reportTypeDesc[reportType].color }}>
            {reportTypeDesc[reportType].label}
          </span>
        </h1>
        <div className="flex">{renderFunError()}</div>
        <div className="flex">{renderResult()}</div> */}

        <MarkDown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight, rehypeRaw]}>
          {webSiteValue == 'CTRIP'
            ? reportData?.shaSiteReport?.richText
            : reportData?.sgpSiteReport?.richText}
        </MarkDown>
        {scoreDistributions?.length > 0 && (
          <span
            className=" cursor-pointer "
            onClick={() => {
              setChartVisible(!chartVisible)
            }}>
            {/* {chartVisible ? '隐藏' : '查看'}结果差异分布 */}

            <Tooltip title="点击查看结果差异分布">
              点击icon查看结果差异分布： <PieChartOutlined className="text-blue-500" />
            </Tooltip>
          </span>
        )}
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
                    height={250}
                    epName={epName}
                    title="生产事件"
                    radioValue={radioValue}
                  />
                </Col>
                <Col span={12}>
                  {/* 旁路事件-{epName} */}
                  <PieChart
                    data={bypassLevelMap}
                    height={250}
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
