import React, { useState, useRef } from 'react'
import {
  Form,
  Card,
  Row,
  Col,
  Select,
  Input,
  Space,
  Button,
  message,
  notification,
  Tooltip,
  Modal,
} from 'antd'
import {
  PlusOutlined,
  ExclamationCircleOutlined,
  DeleteTwoTone,
  PlusCircleTwoTone,
  InfoCircleOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons'
import { saveCounter, updateCounter, dimensionsSort } from '@/services/counter'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import { checkQualified } from '@/utils/common'
import NewAndOr from '@/components/NewAndOr'
import EditTable from '../Components/EditTable'
import { useSelector } from 'react-redux'
// import { QuestionCircleOutlined } from '@ant-design/icons'
import './index.scss'
import { replaceAndOrSubmit } from '@/views/StrategyManage/RuleSpeed/Details'
// import { useSetState } from 'ahooks'
const FormItem = Form.Item
const FormList = Form.List
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
  },
}
const customLayout = {
  labelCol: {
    span: 5,
  },
  wrapperCol: {
    span: 18,
  },
}
const customLayout2 = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 3 },
  },
  wrapperCol: {
    xs: { span: 20 },
    sm: { span: 20 },
  },
}
const { Option } = Select
const { TextArea } = Input
// 获取actionlist
const getActionList = (list = [], type) => {
  return list
    .map((item) => {
      if (
        item?.fieldName &&
        item?.accuracy &&
        item?.timeWindow &&
        item?.statisticType &&
        item?.timeUtil
      ) {
        return {
          fieldName: item?.fieldName,
          accuracy: item?.accuracy,
          timeWindow: item?.timeWindow,
          timeUtil: item?.timeUtil,
          statisticType: item?.statisticType,
          removeDuplicateFieldName:
            item?.statisticType === 'COUNTER_FLOW_DATA'
              ? item?.fieldName
              : item?.removeDuplicateFieldName,
          actionKey: type === 'edit' ? item?.actionKey : undefined,
        }
      }
      return null
    })
    .filter(Boolean)
}
// 主客体多值拆分推送方式
export const splitStrategyList = [
  {
    label: '不拆-不拆',
    value: 'NONE',
  },
  {
    label: '拆-不拆',
    value: 'PRINCIPAL',
  },
  {
    label: '不拆-拆',
    value: 'ACTION_FIELD',
  },
  {
    label: '拆-拆一一对应',
    value: 'BOTH_WITH_INDEX',
  },
  {
    label: '拆-拆不区分顺序',
    value: 'BOTH_CROSS_JOIN',
  },
]

export const splitMainList = [
  {
    label: '不拆',
    value: 'notSplitMain',
  },
  {
    label: '拆',
    value: 'splitMain',
  },
]

export const splitGuestList1 = [
  {
    label: '不拆',
    value: 'notSplitGuest',
  },
  {
    label: '拆',
    value: 'splitGuest',
  },
]
export const splitGuestList2 = [
  {
    label: '不拆',
    value: 'notSplitGuest',
  },
  {
    label: '拆(一 一对应)',
    value: 'splitGuestOneToOne',
  },
  {
    label: '拆(不区分顺序)',
    value: 'splitGuestNoOrder',
  },
]
const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    eventPoint: { list },
    eventPointWrite,
    ruleNo,
    ruleVersion,
  } = props
  console.log('details', details)
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [form] = Form.useForm()
  const andOrRef = useRef()
  //统计项相关props
  const [dataSource, setDataSource] = useState(() => details?.actionList || [])
  const [editableKeys, setEditableRowKeys] = useState([])
  const [proTableForm] = Form.useForm()
  //统计项相关props ---end
  const [splitStrategyVal, setSplitStrategyVal] = useState(details?.splitStrategy || 'NONE')

  const [splitGuestList, setSplitGuestList] = useState(
    details?.splitStrategy === 'BOTH_WITH_INDEX' ||
      details?.splitStrategy === 'BOTH_CROSS_JOIN' ||
      details?.splitStrategy === 'PRINCIPAL'
      ? splitGuestList2
      : splitGuestList1
  )

  const [conditionExpression, setConditionExpression] = useState(() => details?.dataFlowRule)

  // 主体拆分选择

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    const principalList =
      values?.principals && values?.principals?.length > 0
        ? values?.principals.map((item) => item.code)
        : [] // 主体列表

    delete values.splitStrategyGuest
    delete values.splitStrategyMain
    let res = {}
    if (editableKeys?.length > 0) {
      message.warning('有未保存的统计项,请保存后重试!!!')
      return false
    }
    const actionList = getActionList(dataSource, type)
    if (actionList?.length === 0) {
      message.warning('请填写统计项!!!')
      return false
    }
    const andOrData = await andOrRef.current.getData()
    if (andOrData?.code === '0') {
      await handleSubmit({
        ...values,
        principals: principalList,
        splitStrategy: splitStrategyVal,
        dataFlowRule: andOrData?.graphJSON,
        conditionExpression: andOrData?.graphJSON,
        actionList,
      })
    } else {
      notification['error']({
        message: '流量规则信息错误',
        duration: 30,
        description: <div className="notices">{andOrData?.message.join('\n\r')}</div>,
      })
    }
  }

  const handleSubmit = replaceAndOrSubmit(async (params, replaceStr) => {
    if (replaceStr) {
      setConditionExpression(replaceStr)
      return false
    }

    let res
    if (type === 'edit') {
      // 编辑保存
      res = await updateCounter(params)
    } else if (type === 'add' || type === 'copy') {
      // 新增与复制保存
      res = await saveCounter(params)
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/counter')
    } else if (res.code === '1003') {
      Modal.confirm({
        title: '确认保存？',
        icon: <ExclamationCircleOutlined />,
        content: res?.message || '与当前已有配置相似，确认是否需要强制添加？',
        okText: '确定',
        cancelText: '取消',
        onOk() {
          if (type === 'edit') {
            updateCounter({
              ...params,

              skipCheckSimilarity: true,
            })
            goto('/counter')
          } else if (type === 'add' || type === 'copy') {
            saveCounter({
              ...params,

              skipCheckSimilarity: true,
            })
            goto('/counter')
          }
        },
        onCancel() {
          console.log('Cancel')
        },
      })
    } else if (res.code === '1001' && res.message?.indexOf('排序') > -1) {
      Modal.confirm({
        title: '保存失败',
        icon: <ExclamationCircleOutlined />,
        content: res?.message || '多主体counter流量配置时，需对统计主体进行排序！ ',
        okText: '点此排序',
        cancelText: '取消',
        onOk() {
          sortPrincipal()
        },
        onCancel() {
          console.log('Cancel')
        },
      })
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res?.message,
        duration: 5,
        key: 'error',
      })
    }
  })
  // 主体拆分下拉选择
  const handleSplitStrategyChangeMain = (val) => {
    const guestSplit = form.getFieldValue('splitStrategyGuest')
    // 主体设置拆分后  客体的下拉框要
    if (val === 'splitMain') {
      // 主体拆
      setSplitGuestList(splitGuestList2)
      form.setFieldValue('splitStrategyGuest', '')
      if (guestSplit === 'splitGuestOneToOne') {
        // 客体拆 一一对应
        setSplitStrategyVal('BOTH_WITH_INDEX') // 拆-拆一一对应
      } else if (guestSplit === 'splitGuestNoOrder') {
        // 客体拆 不区分顺序
        setSplitStrategyVal('BOTH_CROSS_JOIN') // 拆-拆不区分顺序
      } else {
        setSplitStrategyVal('PRINCIPAL') // 拆-不拆
      }
    } else {
      // 主体不拆
      setSplitGuestList(splitGuestList1)
      form.setFieldValue('splitStrategyGuest', '')
      if (guestSplit === 'splitGuest') {
        // 客体拆
        setSplitStrategyVal('ACTION_FIELD') // 不拆-拆
      } else {
        setSplitStrategyVal('NONE') // 不拆-不拆
      }
    }
  }

  // 客体拆分下拉选择
  const handleSplitStrategyChangeGuest = (val) => {
    const mainSplit = form.getFieldValue('splitStrategyMain')

    if (mainSplit === 'splitMain') {
      // 主体拆
      if (val === 'splitGuestOneToOne') {
        // 客体拆 一一对应
        setSplitStrategyVal('BOTH_WITH_INDEX') // 拆-拆一一对应
      } else if (val === 'splitGuestNoOrder') {
        // 客体拆 不区分顺序
        setSplitStrategyVal('BOTH_CROSS_JOIN') // 拆-拆不区分顺序
      } else {
        setSplitStrategyVal('PRINCIPAL') // 拆-不拆
      }
    } else {
      // 主体不拆
      if (val === 'splitGuest') {
        // 拆
        setSplitStrategyVal('ACTION_FIELD') // 不拆-拆
      } else {
        setSplitStrategyVal('NONE') // 不拆 - 不拆
      }
    }
  }

  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const [optionsTimeList, setOptionsTimelist] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        queryCategory: false,
      })
      const body=res?.body || []      
      const newBody=body.filter((item)=>{
         if(['BOOLEAN','DOUBLE'].includes(item.dataType)) return false   //过滤掉布尔，和浮点型
         return true
      })
      setOptionsList(body)
      setOptionsTimelist(newBody)
    }
    
  }

  // 校验统计主体顺序并重新排序

  const sortPrincipal = async () => {
    const principalList = form.getFieldValue('principals')
    if (
      !principalList ||
      principalList?.length < 1 ||
      principalList.includes(undefined) ||
      principalList.includes(null)
    ) {
      message.error('请先填写完成统计主体')
      return false
    }
    const codeList = principalList?.map((item) => item?.code)

    if (
      !codeList ||
      codeList?.length < 1 ||
      codeList.includes(undefined) ||
      codeList.includes(null)
    ) {
      message.error('请先填写完成统计主体')
      return false
    }
    const sortListRes = await dimensionsSort({
      principals: codeList,
    })
    const { body: sortList, code, message: mes } = sortListRes || {}

    if (code && code == '0' && sortList && sortList.length > 0) {
      const newPrincipalList = sortList.map((principal) => ({ code: principal }))
      form.setFieldsValue({ principals: newPrincipalList })
      message.success('主体排序成功')
    } else {
      message.error(mes || '请重试')
    }
  }

  // 模糊查询属性字典 --end
  return (
    <div className="counter-details">
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
          flowName: type === 'copy' ? `${details.flowName}_copy` : details?.flowName,
          splitStrategy: splitStrategyVal,
          platform: Array.isArray(details?.platform) ? details?.platform : [],
          splitStrategyMain:
            splitStrategyVal === 'PRINCIPAL' ||
            splitStrategyVal === 'BOTH_WITH_INDEX' ||
            splitStrategyVal === 'BOTH_CROSS_JOIN'
              ? 'splitMain'
              : 'notSplitMain',
          splitStrategyGuest:
            splitStrategyVal === 'ACTION_FIELD'
              ? 'splitGuest'
              : splitStrategyVal === 'BOTH_WITH_INDEX'
              ? 'splitGuestOneToOne'
              : splitStrategyVal === 'BOTH_CROSS_JOIN'
              ? 'splitGuestNoOrder'
              : 'notSplitGuest',
          principals:
            details?.principals && details?.principals.length > 0
              ? details?.principals?.map((principal) => ({ code: principal }))
              : [{ code: null }],
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="流量名称:"
                name="flowName"
                rules={[
                  { required: true, message: '请输入流量名称' },
                  { validator: checkQualified },
                ]}>
                <Input placeholder="请输入流量英文名(小写)" disabled={type === 'edit'} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="流量描述"
                name="flowDesc"
                rules={[{ required: true, message: '请输入流量描述' }]}>
                <Input placeholder="请输入流量中文名" />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="备注信息" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="流量配置" className="mt20">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="运行站点"
                name="platform"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  mode="multiple"
                  // disabled={type === 'edit'}
                  options={webSite.list}
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="流量来源"
                name="cp"
                rules={[{ required: true, message: '请选择cp点' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  mode="multiple">
                  {eventPointWrite?.writeList?.map((v) => {
                    return (
                      <Option key={v.key} value={v.code}>
                        {v.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="时间标识" name="timeField">
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  onSearch={handleSearch}
                  allowClear
                  filterOption={false}
                  //disabled={type === 'edit'}
                  >
                  {optionsTimeList.map((item) => {
                    return  <Option key={item.code}>
                      {`${item.code} | ${item?.name}`}
                      {item.originConfigNo ? (
                        <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                          替代待下线属性:{item.originConfigNo}
                        </span>
                      ) : null}
                    </Option>
})}
                </Select>
              </FormItem>
            </Col>
            <Col span={24}>
              <Form.Item label="主客体拆分方式" {...customLayout2}>
                <Space>
                  <span>主体：</span>
                  <FormItem
                    noStyle
                    name="splitStrategyMain"
                    rules={[{ required: true, message: '请选择推送方式' }]}>
                    <Select
                      placeholder="请选择"
                      style={{ width: '200px' }}
                      // allowClear
                      disabled={type === 'edit' && details?.onlineData}
                      onChange={handleSplitStrategyChangeMain}
                      options={splitMainList}></Select>
                  </FormItem>
                  <span>客体：</span>
                  <FormItem
                    noStyle
                    name="splitStrategyGuest"
                    rules={[{ required: true, message: '请选择推送方式' }]}>
                    <Select
                      placeholder="请选择"
                      style={{ width: '200px' }}
                      //allowClear
                      disabled={type === 'edit' && details?.onlineData}
                      onChange={handleSplitStrategyChangeGuest}
                      options={splitGuestList}></Select>
                  </FormItem>

                  <Tooltip title="主客体多值拆分推送方式细节描述">
                    <a href="https://trip.larkenterprise.com/wiki/VMb9wPPUai9Nthk2UdGcjWGrnyg" target="_blank" rel="noreferrer">
                      帮助文档
                    </a>
                  </Tooltip>
                </Space>
              </Form.Item>
            </Col>
            <Col span={24}>
              <FormItem label="流量规则"></FormItem>
            </Col>
            <Col span={24}>
              <NewAndOr
                andOrRef={andOrRef}
                data={conditionExpression || ''}
                configNo={ruleNo}
                configVersion={ruleVersion}
                configType="counter"
                highlightID={[]}
              />
            </Col>
            <Col span={24} className="mt20">
              <FormList
                name="principals"
                initialValue={
                  details?.principals && details?.principals.length > 0
                    ? details?.principals?.map((principal) => ({ code: principal }))
                    : [{ code: null }]
                }>
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, fieldKey, ...restField }) => (
                      <div
                        key={key}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start', // 顶部对齐防止换行错位
                          gap: 10, // 控制元素间距
                          marginBottom: 8, // 下方留白
                        }}>
                        <FormItem
                          {...customLayout}
                          {...restField}
                          name={[name, 'code']}
                          label={`主体${name + 1}：统计主体`}
                          fieldKey={[fieldKey, 'code']}
                          style={{
                            width: '50%',
                            marginBottom: 0, // 去除表单项默认间距
                          }}
                          rules={[{ required: true, message: '请选择统计主体' }]}>
                          <Select
                            placeholder="请选择"
                            allowClear
                            showSearch
                            style={{ width: '100%' }}
                            onSearch={handleSearch}
                            filterOption={false}
                            disabled={type === 'edit' && details?.onlineData}>
                            {optionsList.map((item) => (
                              <Option key={item.code}>
                                {`${item.code} | ${item?.name}`}
                                {item.originConfigNo ? (
                                  <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                                    替代待下线属性:{item.originConfigNo}
                                  </span>
                                ) : null}
                              </Option>
                            ))}
                          </Select>
                        </FormItem>

                        {/* 按钮容器 */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            height: 32, // 与Select高度对齐
                            marginTop: 4, // 微调垂直对齐
                          }}>
                          <PlusCircleTwoTone
                            onClick={() => add()}
                            style={{
                              padding: '0 4px',
                              height: 32,
                              marginRight: 5,
                            }}
                            title="新增统计主体"
                          />

                          {fields?.length > 1 && (
                            <DeleteTwoTone
                              twoToneColor="#F90000"
                              style={{
                                padding: '0 4px',

                                height: 32,
                              }}
                              title="删除统计主体"
                              onClick={() => remove(name)}
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </FormList>
            </Col>
            <Col span={24}>
              <Space>
                <Button
                  type="primary"
                  style={{ marginLeft: '200px', marginTop: '10px' }}
                  onClick={sortPrincipal}>
                  主体格式化排序
                </Button>
                <div style={{ color: '#666', lineHeight: '20px', marginTop: '20px' }}>
                  提示：主体排序顺序对应多主体流量查询视图入参传参顺序
                </div>
                <div style={{ color: 'red', lineHeight: '20px', marginTop: '20px' }}>
                  多个统计主体时此排序按钮必须点击
                </div>
              </Space>
            </Col>
            {/* <FormItem
                label="统计主体"
                name="principal"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '100%' }}
                  onSearch={handleSearch}
                  allowClear
                  disabled={type === 'edit' && details?.onlineData}>
                  {optionsList.map((item) => (
                    <Option key={item.code}>{`${item.code} | ${item?.name}`}</Option>
                  ))}
                </Select>
              </FormItem> */}
            <Col span={24}>
              <EditTable
                type={type}
                dataSource={dataSource}
                setDataSource={setDataSource}
                flowName={details?.flowName}
                editableKeys={editableKeys}
                setEditableRowKeys={setEditableRowKeys}
                proTableForm={proTableForm}
                splitStrategy={splitStrategyVal}
              />
            </Col>
          </Row>
        </Card>
        {type === 'edit' && (
          <Row gutter={16} className="mt20">
            <Col span={24}>
              <FormItem
                label="变更描述:"
                name="editCommon"
                rules={[{ required: true, message: '请输入变更描述' }]}>
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        )}
        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/counter')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}
export default Details
