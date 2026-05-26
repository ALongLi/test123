/*
 * @Author: zhenwangYang
 * @Date: 2023-4-10
 * @LastEditTime: 2023-4-14
 * @LastEditors: zhenwangYang
 * @Description: 属性管理
 */
import React, { useState, useEffect } from 'react'
import { Form, Card, Row, Col, Select, Input, Space, Button, message } from 'antd'
import { querystring } from '@ctrip/nfes-util'
import { connect } from 'react-redux'
import { checkQualified, getEnumList } from '@/utils/common'
import { debounce, isTeant } from '@/utils'
import { compile, parse } from '@/services/script'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { useSetState } from 'ahooks'
import { getEditorData } from '@/services/feature-manage'
import { save } from '@/services/cp-manager/attrbute-system'
import { fuzzyQueryAttribute } from '@/services/cp-manager'
import ProForm, { ProFormText, ProFormList, ProFormSelect } from '@ant-design/pro-form'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import { isCanOption } from '@/utils/member'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
import './index.scss'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 8 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    lg: { span: 10 },
  },
}
const layoutillegalValues = {
  labelCol: {
    xs: { span: 4 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 18 },
    lg: { span: 22 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const { Option } = Select
const { TextArea } = Input
const attributeType = 'System'

const Details = (props) => {
  const {
    details,
    goto,
    type = 'add',
    attributeDataTypeSelect,
    eventPointSelect,
    attributeCategorySelect,
    roles,
  } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000364'])
  const attributeDataTypeSelectOptions = getEnumList(attributeDataTypeSelect)
  const gotoUrl = '/cp-manager/attrbute-system'
  // 辑器所有数据 - 属性、函数、数据视图,属性
  const [dataSource, setDataSource] = useState([[], [], [], []])
  const [form] = Form.useForm()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Attribute',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [inputParams, setInputParams] = useState([])
  // 脚本测试 --end
  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'BASIC',
        queryCategory: false,
        attributeType,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  const handleSelect = async (val) => {
    let selectObj = optionsList.filter((v) => v.code === val)
    if (Array.isArray(selectObj) && selectObj?.length > 0) {
      form.setFieldsValue({
        attributeName: selectObj[0].name || '',
        attributeDataType: selectObj[0].dataType || '',
        attributeCategory: selectObj[0].categoryCode || '',
        defaultValue: selectObj[0].defaultValue || '',
        valueScript: selectObj[0].valueScript || '',
      })
    }
  }
  // 模糊查询属性字典 --end
  useEffect(() => {
    ; (async () => {
      let res = await getEditorData({
        dvScopeTypes: ['ATTRIBUTE', 'ATTRIBUTE_AND_FEATURE'],
      })
      if (res.code === '0') {
        const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
        setDataSource([dataViews, functions, features, attributeDicts])
      }
    })()
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let res = await save({
      ...values,
      // illegalValues: values?.illegalValues?.map((item) => item?.name) || [],
      code: type === 'edit' ? details?.code : undefined,
      id: type === 'edit' ? details?.id : undefined,
    })
    if (res.code === '0') {
      message.success('保存成功')
      goto(gotoUrl)
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: { ...scriptInfo, scriptBody: values.valueScript, valueType: values.attributeDataType || scriptInfo.valueType },
        canUseAIChat,
        title: '保存失败',
      })
    }
  }
  /**
   * 暂存
   */
  const holdSubmit = async () => {
    let values = await form.validateFields()
    await submit({
      ...values,
      temporaryTag: true,
    })
  }
  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('attributeDataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptBody: value,
          valueType: valueType || null,
        },
        canUseAIChat,
      })
    }
  }
  /**
   * 测试
   *@param {String} value  编辑器输入得内容
   */
  const onTest = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptBody: value,
          valueType: valueType || null,
        },
        canUseAIChat,
      })
    }
  }

  return (
    <div className="attr-details">
      <ProForm
        form={form}
        {...layout}
        onFinish={submit}
        layout="horizontal"
        submitter={false}
        initialValues={{
          ...details,
          comment: '',
          // illegalValues: details?.illegalValues?.map((item) => {
          //   return { name: item }
          // }) || [{ name: '' }],
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
              <FormItem label="属性分类" name="">
                <Select placeholder="请选择" showSearch defaultValue={'系统属性'} disabled></Select>
              </FormItem>

              <FormItem
                label="属性名称"
                name="attributeCode"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  showSearch
                  onSearch={(val) => {
                    debounce(handleSearch(val), 300)
                  }}
                  onSelect={handleSelect}
                  notFoundContent={null}
                  filterOption={false}
                  placeholder="请选择"
                  disabled={type === 'edit'}
                  allowClear>
                  {optionsList.map((item) => (
                    <Option
                      key={item.code}
                      className={
                        item.nodeType === 'CATEGORY' ? 'item_class' : ''
                      }>{`${item.code} | ${item?.name}`}</Option>
                  ))}
                </Select>
              </FormItem>

              <FormItem
                label="属性描述"
                name="attributeName"
                rules={[{ required: true, message: '请输入' }]}>
                <Input placeholder="选择属性名称后带出,不可编辑" disabled={true} />
              </FormItem>

              <FormItem
                label="属性分类"
                name="attributeCategory"
                rules={[{ required: true, message: '请选择' }]}>
                <Select placeholder="选择属性名称后带出,不可编辑" showSearch disabled={true}>
                  {attributeCategorySelect?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.value}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>

              <FormItem
                label="属性数据类型"
                name="attributeDataType"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  placeholder="选择属性名称后带出,不可编辑"
                  options={attributeDataTypeSelectOptions}
                  disabled={true}
                />
              </FormItem>

              <FormItem
                shouldUpdate={(prevValues, currentValues) =>
                  prevValues.attributeDataType !== currentValues.attributeDataType
                }
                noStyle>
                {({ getFieldValue }) => {
                  const dataTypeVal = getFieldValue('attributeDataType')
                  return (
                    <FormItem
                      label="属性默认值"
                      name="defaultValue"
                      disabled={type === 'edit'}
                      rules={[
                        {
                          required: dataTypeVal === 'STRING' ? false : true,
                          message: '请输入默认值',
                        },
                      ]}>
                      <Input placeholder="请输入默认值(若不填默认值为空)" />
                    </FormItem>
                  )
                }}
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem label="属性异常值" {...layoutillegalValues}>
                <ProFormList
                  className="propError"
                  name="illegalValues"
                  creatorButtonProps={{
                    creatorButtonText: '新建',
                    icon: false,
                    type: 'link',
                    style: { width: 'unset' },
                  }}
                  //min={1}
                  copyIconProps={false}
                  deleteIconProps={{ tooltipText: '删除' }}
                  itemRender={({ listDom, action }) => (
                    <div
                      style={{
                        display: 'inline-flex',
                        marginInlineEnd: 25,
                      }}>
                      {listDom}
                      {action}
                    </div>
                  )}>
                  <Input.Group compact>
                    <ProFormSelect
                      key="useMode"
                      initialValue="common"
                      options={illegalValuesOptions}
                      width="xs"
                      name={['illegalValueType']}
                      allowClear={false}
                      rules={[
                        {
                          required: true,
                          message: '请选择',
                        },
                      ]}
                    />
                    <ProFormText
                      allowClear={false}
                      width="xs"
                      name={['value']}
                      rules={[
                        {
                          required: true,
                          message: '请输入',
                        },
                      ]}
                    />
                  </Input.Group>
                </ProFormList>
              </FormItem>
              <FormItem label="备注信息" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="脚本信息">
          <FormItem
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.attributeCode !== currentValues.attributeCode ||
              prevValues.attributeName !== currentValues.attributeName ||
              prevValues.remark !== currentValues.remark ||
              prevValues.attributeDataType !== currentValues.attributeDataType
            }
            noStyle>
            {({ getFieldValue }) => {
              const attributeCode = getFieldValue('attributeCode')
              const attributeName = getFieldValue('attributeName')
              const remark = getFieldValue('remark')
              const attributeDataType = getFieldValue('attributeDataType')

              return (
                <FormItem
                  label=""
                  name="valueScript"
                  {...formItemLayout2}
                  rules={[{ required: true, message: '请输入脚本信息' }]}>
                  <CodeEditor
                    side={{
                      dataSource: dataSource,
                      width: 404,
                      showTags: isTeant
                        ? [false, true, false, false, false]
                        : [true, true, false, true, false], //系统属性不能调系统属性，去掉这两列
                    }}
                    onCompile={onCompile}
                    onTest={onTest}
                    historyType="SYSTEM_ATTRIBUTE"
                    originalScript={details?.valueScript}
                    ruleNo={details?.code}
                    configName={attributeCode}
                    configDesc={attributeName}
                    configRemark={remark}
                    configDataType={attributeDataType}
                  />
                </FormItem>
              )
            }}
          </FormItem>
          {type === 'edit' && (
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="变更描述"
                  name="comment"
                  rules={[{ required: true, message: '请输入变更描述' }]}>
                  <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                </FormItem>
              </Col>
            </Row>
          )}
        </Card>

        <div className="details_footer">
          <div className="details_footer_left"></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto(gotoUrl)
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <ModalTest
        visible={isModalVisible}
        setVisible={setIsModalVisible}
        scriptInfo={scriptInfo}
        inputParams={inputParams}></ModalTest>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, attributeDataTypeSelect, attributeCategorySelect },
  } = state.common
  const roles = state.common?.userInfo?.roles || []
  return { attributeDataTypeSelect, eventPointSelect, attributeCategorySelect, roles }
}
export default connect(mapStateToProps)(Details)
