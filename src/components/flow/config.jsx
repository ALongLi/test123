export const thresholdMap = {
  stroke: '绝对笔数',
  percent: '相对百分比',
}
export const statisticLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 18,
  },
}

export const ruleLayout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 20,
  },
}
export const dcLayout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 21,
  },
}
export const content = (
  <div>
    <p>通过:0-80,90-99</p>
    <p>拒绝:200及以上</p>
    <p>人工审核:100-199</p>
    <p>核身:81-89</p>
  </div>
)

export const resultCode = [
  {
    label: '通过',
    value: 'pass',
  },
  {
    label: '拒绝',

    value: 'refuse',
  },
  {
    label: '事中审核',
    value: 'review',
  },
  {
    label: '核身',
    value: 'authentic',
  },
]
export const unit = {
  day: '日',
  month: '月',
  year: '年',
}
export const sourceChannelOrig   = [
  { label: '国内', value: 'CHN' },
  { label: '海外', value: 'SIN' },
]
export const requestChannelOrig = [
  { label: 'Ctrip', value: 'Ctrip' },
  { label: 'Trip', value: 'Trip' },
  { label: 'Travix', value: 'Travix' },
]
export const requestOrigin = [
  {
    label: '国内请求-Ctrip',
    value: 'CHN-Ctrip',
  },
  {
    label: '国内请求-Trip',
    value: 'CHN-Trip',
  },
  {
    label: '海外请求-Trip',
    value: 'SIN-Trip',
  },
  {
    label: '海外请求-Ctrip',
    value: 'SIN-Ctrip',
  },
  {
    label: '海外请求-Travix',
    value: 'SIN-Travix',
  },
]
export const cloudOrigin = [
  {
    label: '海外',
    value: 'SIN',
  },
  {
    label: '国内',
    value: 'CHN',
  },
]
export const verifyOpt = [
  {
    label: '是',
    value: true,
  },
  {
    label: '否',
    value: false,
  },
]

export const sourcePlatOpt = [
  {
    label: 'Ctrip',
    name: 'Ctrip',
    value: 'Ctrip',
  },
  {
    label: 'Trip',
    name: 'Trip',
    value: 'Trip',
  },
  {
    label: 'Travix',
    name: 'Travix',
    value: 'Travix',
  },
]
