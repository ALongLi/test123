import React, { useState, useCallback, useEffect } from 'react'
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
  TreeSelect,
  Modal,
} from 'antd'
const { TextArea } = Input;
import moment from 'moment'
// import SceneLog from '../../Components/SceneLog'
import { connect } from 'react-redux'
import {
  saveFeature,
  updateFeature,
  getEditorData,
  addRelease,
  batchAddRelease,
} from '@/services/feature-manage'
import { getAllUserOption } from '@/services/user'
import { checkQualified } from '@/utils/common'
import { compile, parse, testHis } from '@/services/script'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import styles from './index.module.scss'
import { useSetState } from 'ahooks'
import { ExclamationCircleOutlined } from '@ant-design/icons'

import { querystring } from '@ctrip/nfes-util'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import AuthWrapper from '@/components/AuthWrapper/index'
// import CommonHistoryList from '@/components/CommonHistoryList'
// import SelectTable from '../../Components/SelectTable'
const FormItem = Form.Item
const layout = {
  labelCol: {
    xs: { span: 8 },
    sm: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 16 },
    sm: { span: 10 },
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
// const { Option } = Select
const { TextArea } = Input

const Details = (props) => {
  const { details, goto, treeData, type = 'add',roles, featureEnum, currentDomain, query } = props
  // 辑器所有数据 - 特征、函数、数据视图,属性
  const [dataSource, setDataSource] = useState([[], [], [], []])
  const [form] = Form.useForm()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'Feature',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? query.ruleNo : '',
    ruleVersion: query.ruleVersion,
  })
  const [inputParams, setInputParams] = useState([])
  const [allUserOpt, setAllUserOpt] = useState([])



  useEffect(() => {
    ;(async () => {
      form.setFieldsValue({
        ...details,
        comment: '',
        fname: type === 'copy' ? `${details?.fname}_copy` : details?.fname,
      })
      let res = await getEditorData({
        dvScopeTypes: ['FEATURE', 'ATTRIBUTE_AND_FEATURE'],
        fname: details?.fname,
      })
      if (res.code === '0') {
        const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
        setDataSource([dataViews, functions, features, attributeDicts])
      }
    })()
  }, [details?.fname])



  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values, publish = false) => {
   
  }


  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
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
        message.success('编译成功!')
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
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
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
        })
        setIsModalVisible(true)
      } else {
        Modal.error({
          width: '50%',
          title: '编译失败',
          content: <pre className="code">{res2.message}</pre>,
        })
      }
    } else {
      Modal.error({
        width: '50%',
        title: '编译失败',
        content: <pre className="code">{res.message}</pre>,
      })
    }
  }

  return (
    <div className={styles.fmDetails}>
      <ProForm
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        form={form}
        {...layout}
        onFinish={() => {
          submit()
        }}
        initialValues={{
          ...details,
          comment: '',
          fname: type === 'copy' ? `${details?.fname}_copy` : details?.fname,
        }}>
        <Card title="基础信息">
          <Row gutter={16}>
            <Col span={24}>
            <FormItem
                label="接入点:"
                name="epNos"
                rules={[{ required: true, message: '请选择接入点' }]}>
                <Select
                  placeholder="请选择接入点"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  // mode="multiple"
                  disabled={type === 'edit'}
                  >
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
              <FormItem
                label="特征描述:"
                name="desc"
                rules={[{ required: true, message: '请输入特征描述' }]}>
                <TextArea placeholder="请输入特征中文名,如:特征" rows={4} maxLength={256} />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="特征分类:"
                name="fcno"
                rules={[{ required: true, message: '请选择特征分类!' }]}>
                <TreeSelect
                  style={{ width: '100%' }}
                  showSearch
                  treeNodeFilterProp="title"
                  allowClear
                  dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                  treeData={treeData}
                  placeholder="请选择特征分类"
                  treeDefaultExpandAll
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                label="特征数据类型:"
                name="dataType"
                rules={[{ required: true, message: '请选择特征类型' }]}>
                <Select
                  placeholder="请选择特征类型"
                  options={featureEnum}
                  disabled={type === 'edit'}
                />
              </FormItem>
            </Col>
            <Col span={24}>
              <FormItem
                shouldUpdate={(prevValues, currentValues) =>
                  prevValues.dataType !== currentValues.dataType
                }
                noStyle>
                {({ getFieldValue }) => {
                  const dataTypeVal = getFieldValue('dataType')
                  return (
                    <FormItem
                      label="默认值:"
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
            {currentDomain?.code == 'consumerLoanCredit' && (
              <Col span={24}>
                <FormItem label="需求方:" name="demandProposer">
                  <Select
                    showSearch
                    mode={'multiple'}
                    placeholder="请选择需求方"
                    options={allUserOpt}
                  />
                </FormItem>
              </Col>
            )}
            <Col span={24}>
              <FormItem label="特征异常值" {...layoutillegalValues}>
                <ProFormList
                  className="propError"
                  name="illegalValues"
                  creatorButtonProps={{
                    creatorButtonText: '新建',
                    icon: false,
                    type: 'link',
                    style: { width: 'unset' },
                  }}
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
            </Col>
            <Col span={24}>
              <FormItem label="备注信息:" name="remark">
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <Card title="脚本信息" name="scriptBody">
          <FormItem
            label=""
            name="scriptBody"
            {...formItemLayout2}
            rules={[{ required: true, message: '请输入脚本信息' }]}>
            <CodeEditor
              side={{ dataSource: dataSource, width: 404 }}
              onCompile={onCompile}
              historyType="FEATURE"
              originalScript={details?.scriptBody}
              ruleNo={details?.fname}
              onTest={onTest}
            />
          </FormItem>
        </Card>

        
        {type === 'edit' && (
          <Row gutter={16}>
            <Col span={24}>
              <FormItem
                label="变更描述:"
                name="comment"
                rules={[{ required: true, message: '请输入变更描述' }]}>
                <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
              </FormItem>
            </Col>
          </Row>
        )}
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" id="btnSubmit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/feature-manage/feature')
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
    featureList: { treeData, featureEnum },
  } = state.common
  return { treeData, featureEnum }
}
export default connect(mapStateToProps)(Details)
