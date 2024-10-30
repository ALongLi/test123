import { platform,platformEnum } from "@/utils"
export const scenesStatus = [
  { value: '0', desc: '禁用', key: 'scenesStatus_0' },
  { value: '1', desc: '启用', key: 'scenesStatus_1' },
]
let logType=[
  { value: '0', desc: '名单库定义日志', key: 'logType_0' },
  { value: '1', desc: '场景定义日志', key: 'logType_1' },
  { value: '2', desc: '场景数据批量导入日志', key: 'logType_2' },
  { value: '3', desc: '名单图谱日志', key: 'logType_3' },
]
if([platformEnum.JD,platformEnum.SC].includes(platform)){
  logType=[
    { value: '0', desc: '名单库定义日志', key: 'logType_0' },
    { value: '1', desc: '场景定义日志', key: 'logType_1' }
  ]
}
if(window.tenantAndDomain.rsk_tenant_id!='finance'){
  logType=[
    { value: '0', desc: '名单库定义日志', key: 'logType_0' },
    { value: '1', desc: '场景定义日志', key: 'logType_1' },
    { value: '2', desc: '场景数据批量导入日志', key: 'logType_2' },
  ]
}
export {logType}

export const optType = [
  { value: '0', desc: '新增', key: 'optType_0' },
  { value: '1', desc: '修改', key: 'optType_1' },
  { value: '2', desc: '下线', key: 'optType_2' },
]
export const validUnitList = [
  { label: '天', value: '1' },
  { label: '个月', value: '2' },
  { label: '年', value: '3' },
  { label: '永久', value: '0' },
]
export const logTypeMap = {
  0: '名单库定义日志',
  1: '场景定义日志',
  2: '场景数据批量导入日志',
  3: '名单图谱日志',
}
export const opTypeMap = {
  0: '新增',
  1: '修改',
  2: '禁用',
  3: '查询',
  4: '删除',
}
export const enctyType = [
  { key: 'encrypt_1', value: 'sd', desc: '神盾加密' },
  { key: 'encrypt_2', value: 'tc', desc: 'TC加密' },
  { key: 'encrypt_3', value: 'plain', desc: '明文' },
]
export const bwAtlas = {
  id: 'id',
  queryType: '查询类型',
  corp: '站点',
  listNo: '名单库编号',
  type: '类型',
  value: '值',
  source: '数据来源',
  status: '状态',
}
export const nodeColorConfig = {
  agencyid: '#FF6B6B',
  aid: '#D73333',
  app_name: '#C53131',
  b_room_type: '#A92C2C',
  b_room_type_s: '#8F2020',
  bindmobile: '#AC3B3B',
  brower_fp: '#954141',
  card_no_index: '#7E3535',
  cardnorefid: '#AB0909',
  cdna: '#CF0E0E',
  checkInInfo: '#B300C8',
  chloro_fp: '#5600B7',
  chloro_fp_master_hotel_id: '#270DC8',
  chloro_token: '#5040B4',
  chloro_token_r: '#017BBA',
  city_name: '#1A5879',
  clientid: '#32576A',
  clientid_master_hotel_id: '#077B71',
  corp_id: '#04A726',
  customer_account: '#0F8303',
  customerid: '#979908',
  cutomeraccount_master_hotel_id: '#887A06',
  flat_client_gps_0_5: '#92710B',
  flat_client_gps_1_0: '#6C5205',
  flight_no: '#865D0E',
  gid: '#65470C',
  hotel_id: '#A24411',
  hotel_name: '#573421',
  identity_code: '#841111',
  identity_code_other: '#072869',
  mail: '#3769CF',
  master_hotel_id: '#077C75',
  merchant_id: '#46BBB4',
  merchant_name: '#20257D',
  mobile: '#0611F1',
  mobile_master_hotel_id: '#880694',
  name: '#5A0661',
  order_source: '#1F4D12',
  orderid: '#249207',
  passport_no: '#175B05',
  product_id: '#7B6F0C',
  promotionid: '#F4DA01',
  room_type: '#8E5C0D',
  ruleno: '#9318AD',
  supplier_id: '#650D78',
  supplier_name: '#844192',
  uid: '#3A58AD',
  uid_master_hotel_id: '#052788',
  user_ip: '#356850',
  vid: '#05A357',
  wifi_bssid: '#A89F12',
  wifi_name: '#7B7624',
  identityCode: '#4a7d0b',
  default:'#f1e200'
}
