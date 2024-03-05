/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-12-20
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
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
  Checkbox,
  InputNumber,
  notification,
  Modal,
  // Popover,
} from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import EditTableTree from '../../Components/EditTable'
import EditTable from '../../Components/EditTableTree'
import EditTableReleva from '../../Components/EditTableReleva'
import SceneLog from '../../Components/SceneLog'
import { Expression } from '@/components/index'
import { connect } from 'react-redux'
import { getEnv, platformEnum, platform } from '@/utils'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { getConfigInfosec } from '@/config'
import { saveSceneContract } from '@/services/cp-manager'
import { checkQualifiedCp, checkQualified } from '@/utils/common'
import styles from './index.module.scss'

import { useSetState } from 'ahooks'
import { ProFormDependency } from '@ant-design/pro-form'
const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}
const formItemLayout = {
  labelCol: {
    xs: { span: 3 },
    sm: { span: 1 },
  },
  wrapperCol: {
    xs: { span: 21 },
    sm: { span: 23 },
  },
}
const formItemLayout2 = {
  labelCol: {
    xs: { span: 2 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 22 },
    sm: { span: 22 },
  },
}
const { Option } = Select
const { TextArea } = Input
const env = getEnv()
const url = getConfigInfosec(env) + '/eventPoint'
const loopDataSourceFilter = (data) => {
  return data
    .map((item) => {
      if (item.code) {
        if (item.children) {
          const newChildren = loopDataSourceFilter(item.children)
          return {
            ...item,
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        }
        return item
      }
      return null
    })
    .filter(Boolean)
}
const Details = (props) => {
  const { details, eventPointSelect, eventPointWrite, type, goto, teamRiskDomainSelect } = props
  const [form] = Form.useForm()
  const tableRelevaRef = useRef()
  // 入参-基础信息
  const [dataSource, setDataSource] = useState(() => details?.inputBasicAttributeTree || [])
  // 入参-扩展信息
  const [inputExtendAttributeTree, setInputExtendAttributeTree] = useState(
    () => details.inputExtendAttributeTree || []
  )
  // 出参-基础信息
  const [outputBasicAttributeTree, setOutputBasicAttributeTree] = useState(
    () => details.outputBasicAttributeTree || []
  )
  // 缓存-数据合并
  const [mergeDataSource, setMergeDataSource] = useState(() => details?.mergeData || [])
  const [editableKeys, setEditableRowKeys] = useSetState({
    editableKeysInputExtend: [],
    editableKeysInputBasic: [],
    editableKeysOutputBasic: [],
    dataMergeKey: [],
  })
  /**
   * 保存
   * @param {*} values
   */
  const submit = async (values) => {
    await tableRelevaRef.current.checkForm()
    const { editableKeysInputExtend, editableKeysInputBasic, editableKeysOutputBasic } =
      editableKeys
    const isAction =
      editableKeysInputExtend.length > 0 ||
      editableKeysInputBasic.length > 0 ||
      editableKeysOutputBasic.length > 0
    if (isAction) {
      Modal.confirm({
        title: '确认提交吗？',
        icon: <ExclamationCircleOutlined />,
        content: '有未保存的场景参数信息!!!',
        okText: '确认',
        cancelText: '取消',
        onOk: async (close) => {
          await handleSubmit(values)
          close()
        },
      })
    } else {
      await handleSubmit(values)
    }
  }
  const handleSubmit = async (values) => {
    // Loading.show({ content: '正在处理', isShowCancel: true, needMask: true })
    let res = await saveSceneContract({
      ...values,
      timeout: values?.timeout,
      sceneVersion: values?.sceneVersion,
      epNo: values?.epNo,
      remark: values?.remark,
      tripFlowRatio: values?.tripFlowRatio,
      priority: values?.priority,
      sceneCode: values?.sceneCode,
      sceneName: values?.sceneName,
      riskDomain: values?.riskDomain || [],
      inputBasicAttributeTree: loopDataSourceFilter(dataSource),
      inputExtendAttributeTree,
      outputBasicAttributeTree,
      mergeData: mergeDataSource,
      identifyCondition: convertExpressionToStr(values?.identifyCondition),
      id: type === 'edit' ? details?.id : undefined,
    })
    // Loading.hide()
    if (res.code === '0') {
      message.success('保存成功')
      goto('/cp-manager/cp-info')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  /**
   * 标准化校验脚本
   */
  const checkoutScript = () => {
    const epNo = form.getFieldValue('epNo') || details.epNo
    if (epNo) {
      window.open(`/basicconfig/editNormalizeRule?epNo=${epNo}&target=CTRIP`)
    } else {
      message.warning('请选择CP点')
    }
  }
  const mergeInputData = () => {
    const newData = dataSource.concat(inputExtendAttributeTree)
    return newData
  }

  const getSceneCode = () => {
    return form.getFieldValue('sceneCode')
  }

  const getSceneVersion = () => {
    return form.getFieldValue('sceneVersion')
  }

  return (
    <div className={styles.cpDetails}>
      <Form
        form={form}
        {...layout}
        onFinish={submit}
        initialValues={{
          ...details,
          riskDomain: details?.riskDomain || [],
          identifyCondition: convertStrToExpression(details?.identifyCondition),
          isDefaultScenes: details?.isDefaultScenes == true,
        }}>
        <Card title="基本信息">
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="CP点:"
                name="epNo"
                rules={[{ required: true, message: '请选择CP点' }]}>
                <Select
                  placeholder="只能搜索不能录入"
                  showSearch
                  disabled={type === 'view' || type === 'edit'}>
                  {eventPointWrite?.writeList?.map((item) => {
                    return (
                      <Option key={item.key} value={item.key}>
                        {item.desc}
                      </Option>
                    )
                  })}
                </Select>
              </FormItem>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <FormItem
                label="默认场景:"
                name="isDefaultScenes"
                rules={[{ required: true, message: '请选择' }]}>
                <Select
                  disabled={type === 'view'}
                  onChange={(value) => {
                    if (!value) {
                      form.setFieldsValue({ sceneName: '', sceneCode: '' })
                    }
                  }}
                  options={[
                    {
                      label: '是',
                      value: true,
                    },
                    {
                      label: '否',
                      value: false,
                    },
                  ]}></Select>
              </FormItem>
            </Col>

            <Col span={8}>
              <FormItem
                label="场景中文名:"
                name="sceneName"
                rules={[{ required: true, message: '请输入场景中文名' }]}>
                <Input placeholder="请输入场景中文名" disabled={type === 'view'} />
              </FormItem>

              <FormItem label="场景版本:" name="sceneVersion" hidden>
                <Input placeholder="场景版本" hidden />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="场景英文名:"
                name="sceneCode"
                rules={[
                  { required: true, message: '请输入场景英文名' },
                  { validator: checkQualified },
                ]}>
                <Input
                  placeholder="请输入场景英文名"
                  disabled={type === 'view' || type === 'edit'}
                />
              </FormItem>
            </Col>
            <Col span={8}>
              <FormItem
                label="超时时间:"
                name="timeout"
                rules={[{ required: true, message: '请输入超时时间' }]}>
                <InputNumber
                  placeholder="请输入超时时间(单位ms)"
                  min={0}
                  max={60000}
                  style={{ width: '100%' }}
                />
              </FormItem>
            </Col>
            {platform == platformEnum.NSE && (
              <Col span={8}>
                <FormItem
                  label="流量比例:"
                  name="flowRatio"
                  rules={[{ required: true, message: '请输入流量比例' }]}>
                  <InputNumber
                    placeholder="请输入流量比例"
                    disabled={true}
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                  />
                </FormItem>
              </Col>
            )}
            <Col span={8}>
              <ProFormDependency name={['isDefaultScenes', 'epNo']}>
                {({ isDefaultScenes, epNo }) => {
                  if (isDefaultScenes && epNo) {
                    form.setFieldsValue({
                      priority: 1000,
                      sceneName: epNo + '_默认场景',
                      sceneCode: epNo.toLowerCase() + '_default',
                    })
                  }

                  return (
                    <FormItem
                      label="优先级:"
                      name="priority"
                      dependencies={['isDefaultScenes', 'epNo']}
                      tooltip="默认场景下优先级固定为1000"
                      rules={[{ required: true, message: '请输入优先级' }]}>
                      <InputNumber
                        placeholder="请输入优先级"
                        disabled={type === 'view' || isDefaultScenes}
                        min={1}
                        max={1000}
                        precision={0}
                        style={{ width: '100%' }}
                        title="数字越小优先级越高，限制范围为1-1000"
                      />
                    </FormItem>
                  )
                }}
              </ProFormDependency>
              {platform == platformEnum.NSE && (
                <FormItem
                  label="Trip流量比例:"
                  name="tripFlowRatio"
                  rules={[{ required: true, message: '请输入Trip流量比例' }]}>
                  <InputNumber
                    placeholder="请输入Trip流量比例"
                    disabled={true}
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                    style={{ width: '100%' }}
                  />
                </FormItem>
              )}
            </Col>
            {/* <Col span={8}>
              <FormItem
                label="优先级:"
                name="priority"
                rules={[{ required: true, message: '请输入优先级' }]}>
                <InputNumber
                  placeholder="请输入优先级"
                  disabled={type === 'view'}
                  min={1}
                  max={1000}
                  precision={0}
                  style={{ width: '100%' }}
                  title="数字越小优先级越高，限制范围为1-1000"
                />
              </FormItem>
            </Col> */}
            <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                {...formItemLayout2}
                rules={[{ required: true, message: '请选择风险域!' }]}>
                <Checkbox.Group disabled={type === 'view'}>
                  {/* <Row>
                     {teamRiskDomainSelect.map((item) => {
                      return (
                        <Col span={6} key={item.key}>
                          <Checkbox value={item.key}>{item.value}</Checkbox>
                        </Col>
                      )
                    })}
                  </Row> */}
                  {teamRiskDomainSelect.map((item, i) => {
                    return (
                      <div key={i} className={styles.item_row}>
                        <span className={styles.item_lable}>{item.teamName}:</span>
                        <Row gutter={16}>
                          {item.riskDomainList.map((item) => {
                            return (
                              <Col span={4} key={item.key}>
                                <Checkbox value={item.key}>{item.value}</Checkbox>
                              </Col>
                            )
                          })}
                        </Row>
                      </div>
                    )
                  })}
                </Checkbox.Group>
              </FormItem>
            </Col>
            {/* <Col span={24}>
              <FormItem
                label="风险域:"
                name="riskDomain"
                {...formItemLayout2}
                rules={[{ required: true, message: '请选择风险域!' }]}>
                <SelectTable />
              </FormItem>
            </Col> */}
            <Col span={8}>
              <FormItem label="备注:" name="remark">
                <TextArea
                  placeholder="请输入备注"
                  disabled={type === 'view'}
                  rows={4}
                  maxLength={256}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="场景识别">
          <FormItem name="identifyCondition" {...formItemLayout}>
            <Expression title="" name="identifyCondition" type={type} />
          </FormItem>
        </Card>
        <EditTable
          title="入参-基础信息"
          sceneCodeFunc={() => getSceneCode()}
          sceneVersionFunc={() => getSceneVersion()}
          dataSource={dataSource}
          setDataSource={setDataSource}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysInputBasic: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysInputBasic}
        />
        <EditTableTree
          title="入参-扩展属性"
          dataSource={inputExtendAttributeTree}
          setDataSource={setInputExtendAttributeTree}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysInputExtend: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysInputExtend}
        />
        <EditTable
          title="出参-基础信息"
          dataSource={outputBasicAttributeTree}
          setDataSource={setOutputBasicAttributeTree}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              editableKeysOutputBasic: val,
            })
          }}
          editableKeys={editableKeys?.editableKeysOutputBasic}
        />
        <EditTableReleva
          title="缓存-数据合并"
          sceneCodeFunc={() => getSceneCode()}
          relevaRef={tableRelevaRef}
          inputDataSource={mergeInputData()}
          dataSource={mergeDataSource}
          setDataSource={setMergeDataSource}
          type={type}
          setEditableRowKeys={(val) => {
            setEditableRowKeys({
              dataMergeKey: val,
            })
          }}
          editableKeys={editableKeys?.dataMergeKey}
        />
        {type !== 'view' && (
          <div className={styles.cpDetails_footer}>
            <div className={styles.cpDetails_footer_left}></div>
            <Space size={'large'}>
              <Button type="primary" htmlType="submit">
                提交
              </Button>
              <Button
                onClick={() => {
                  goto('/cp-manager/cp-info')
                }}>
                关闭
              </Button>
              <Button onClick={checkoutScript}>标准化校验脚本</Button>
            </Space>
          </div>
        )}
      </Form>
      {type === 'view' && (
        <SceneLog
          param={{
            epNo: details?.epNo,
            sceneCode: details?.sceneCode,
          }}
          goto={goto}
        />
      )}
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, teamRiskDomainSelect },
  } = state.common
  return { eventPointSelect, teamRiskDomainSelect }
}
export default connect(mapStateToProps)(Details)
