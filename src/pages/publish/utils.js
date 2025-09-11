export default function getBypassResTypeByWebSite(reportData, webSiteValue) {
  let totalCount,
    diffCount,
    onlineRejectRate,
    bypassRejectRate,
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
    // resultValidateFailRate = reportData.resultValidateFailRate
  } else if (webSiteValue == 'TRIP') {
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

  let reportType = 'needAttention'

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

  return reportType
}

export const getPuhlishEvent = (reportData) => {
  const shaReportType = getBypassResTypeByWebSite(reportData, 'CTRIP')
  const sgpReportType = getBypassResTypeByWebSite(reportData, 'TRIP')
  if(reportData.verifyEndTime==null){
    //跳过旁路，不走复审
    return false
  }
  const time = new Date(reportData.verifyEndTime) - new Date(reportData.verifyStartTime)
  if (time < 1000 * 60 * 10) {
    // 报告小于10分钟，也需要二次复审
    return true
  }
  if (reportData.summaryReport.totalCount > 0) {
    return shaReportType === 'needSecondReview' || sgpReportType === 'needSecondReview'
  }
  //   报告未生成，返回false不做处理
  return false
}

//老发布单二审逻辑
export const getPuhlishEventForOld = (reportData) => {
  const shaReportType = getBypassResTypeByWebSite(reportData, 'CTRIP')
  const sgpReportType = getBypassResTypeByWebSite(reportData, 'TRIP')

  if (reportData.summaryReport.totalCount > 0) {
    return shaReportType === 'needSecondReview' || sgpReportType === 'needSecondReview'
  }
  //   报告未生成，返回false不做处理
  return false
}