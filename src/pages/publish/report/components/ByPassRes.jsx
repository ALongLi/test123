import { QuestionCircleOutlined } from '@ant-design/icons'
import { Card, Popover } from 'antd'
import { useSelector } from 'react-redux'
import { reportTypeDesc } from './ByPassResWithChart'
import './index.scss'
export default function ByPassRes({ reportData, radioValue }) {
  const websiteObj = useSelector(({ common }) => common.webSite)
  let totalCount,
    diffCount,
    onlineRejectRate,
    bypassRejectRate,
    resultValidateFailRate,
    functionErrorFeatures,
    relatedDiffCount,
    record
  if (radioValue == 'CTRIP') {
    record = reportData?.shaSiteReport?.summaryReport || {}
    // totalCount = reportData.totalCount
    // diffCount = reportData.diffCount
    // onlineRejectRate = reportData.onlineRejectRate
    // bypassRejectRate = reportData.bypassRejectRate
    // resultValidateFailRate = reportData.resultValidateFailRate
  } else if (radioValue == 'TRIP') {
    record = reportData?.sgpSiteReport?.summaryReport || {}

    // totalCount = reportData.tripTotalCount
    // diffCount = reportData.tripDiffCount
    // onlineRejectRate = reportData.tripOnlineRejectRate
    // bypassRejectRate = reportData.tripBypassRejectRate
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

  let reportType = 'noDiff'

  if (diffCount > 0) {
    reportType = 'needAttention'
  }
  if (totalCount <= 100 && diffCount == 0) {
    // 建议增加旁路时间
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
          <span>旁路验证无差异：</span>旁路共 {totalCount}
          笔差异；旁路拒绝率与生产拒绝率一致，无可抽样差异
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
              <span>旁路总差异：</span>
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
            <span>旁路总差异：</span>
            生产与旁路共有 {diffCount} 笔差异， 占总量的 {diffRate}% ; 旁路拒绝率和生产拒绝率相差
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

  return (
    <>
      {websiteObj?.map[radioValue] && (
        <Card className="card-wrap bypass-res-card mb-[10px] border-revert">
          <h1
            className="font-size-24 "
            style={{
              fontSize: '16px',
            }}>
            {radioValue == 'CTRIP' ? 'SHA' : 'SGP'} 旁路结论：
            <span style={{ color: reportTypeDesc[reportType].color }}>
              {reportTypeDesc[reportType].label}
            </span>
          </h1>
          <div style={{ display: 'flex' }}>{renderFunError()}</div>
          <div style={{ display: 'flex' }}>{renderResult()}</div>
          {/* <div style={{ display: 'flex' }}>
          {parseFloat(resultValidateFailRate) > 0 && (
            <div
              style={{
                color: '#ff0015',
                fontWeight: 600,
              }}>{`旁路结果校验不通过率${resultValidateFailRate}`}</div>
          )}
        </div> */}
        </Card>
      )}
    </>
  )
}
