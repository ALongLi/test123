import { platform, platformEnum } from '@/utils'

//旁路时间下拉框配置
export const byPassConfig = [
  { desc: '10分钟', value: '1', key: 'byPassConfig_1' },
  { desc: '30分钟', value: '2', key: 'byPassConfig_2' },
  { desc: '60分钟', value: '3', key: 'byPassConfig_3' },
  { desc: '1天', value: '4', key: 'byPassConfig_4' },
  { desc: '7天', value: '6', key: 'byPassConfig_6' },
  { desc: '跳过旁路', value: '5', key: 'byPassConfig_5' },
]
export const byPassConfigManual = [
  { desc: '120分钟', value: '7', key: 'byPassConfig_3' },
  { desc: '1天', value: '4', key: 'byPassConfig_4' },
  { desc: '7天', value: '6', key: 'byPassConfig_6' },
]

//获取旁路时间
export function getPassTime(name) {
  let time = 0
  byPassConfig.forEach((item, index) => {
    if (item.name == name) {
      time = item.value
      return
    }
  })
  return time
}

//旁路时间下拉框配置，具体分钟
export const byPassConfigMap = { 1: 10, 2: 30, 3: 60, 4: 24 * 60, 5: 0, 6: 7 * 24 * 60,7:60*2 }

//是否自动创建枚举
export const isAutoCreatedOptions = [
  { desc: '是', value: '1', key: 'isAutoCreated_1' },
  { desc: '否', value: '0', key: 'isAutoCreated_0' },
]

//旁路时间下拉框配置
export const dataSourceSelectArr = [
  { desc: '实时流量', value: 'REALTIME_FLOW', key: 'REALTIME_FLOW' },
  { desc: '手动推送', value: 'AUTONOMOUS_PUSH', key: 'AUTONOMOUS_PUSH' },
  { desc: '无需流量,仅更新配置', value: 'NOOP_FLOW', key: 'NOOP_FLOW' },
]
export const dataOfflineType = [
  { desc: '跳过离线验证', value: '0', key: 'offline_0' },
  { desc: '开始离线验证', value: '1', key: 'offline_1' },
]

let publishTypeOpt = [{ desc: '新决策引擎(NSE)', value: '0', key: 'publishType_0' }]
if (platform == platformEnum.NSE) {
  publishTypeOpt.push({ desc: '决策引擎', value: '1', key: 'publishType_1' })
}
export { publishTypeOpt }
