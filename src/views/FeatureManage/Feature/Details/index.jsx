import React, { useState, useCallback, useEffect, useRef } from 'react'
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
  TreeSelect,
  Modal,
  Table,
} from 'antd'
import dayjs from 'dayjs'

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
import { isCanOption } from '@/utils/member'

import { querystring } from '@ctrip/nfes-util'
import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import AuthWrapper from '@/components/AuthWrapper/index'
import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'
import { replaceScript } from '@/services/common'
import { viewParamAiSuggestion } from '@/services/data-view'
import { showCompileFailWithAI } from '@/utils/aiAnalyze'
import ViewParamAiSuggestionModal from '@/components/ViewParamAiSuggestionModal'
// import CommonHistoryList from '@/components/CommonHistoryList'
// import SelectTable from '../../Components/SelectTable'
const VIEW_PARAM_INVALID_CODE = 'VIEW_PARAM_INVALID'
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

export const replaceSubmit = (submitFn) => {
  return async function (...args) {
    const { body } = await replaceScript({
      ...args[0],
      content: args[0].scriptBody || args[0].scriptContent || args[0].valueScript,
    })
    const { replaceItems, result } = body
    if (body?.replaceItems?.length > 0) {
      // 有替换的项
      Modal.confirm({
        title: '当前脚本引用了待下线变量，已有取值相同的规范变量，明细如下',
        icon: <ExclamationCircleOutlined />,
        width: '800px',
        content: (
          <>
            <Table
              dataSource={replaceItems}
              scroll={{ y: 55 * 5 }}
              columns={[
                {
                  title: '待下线变量',
                  dataIndex: 'originNo',
                },
                {
                  title: '待下线变量类型',
                  dataIndex: 'originType',
                },
                {
                  title: '替代变量',
                  dataIndex: 'replaceNo',
                },
                {
                  title: '替代变量类型',
                  dataIndex: 'replaceType',
                },
              ]}></Table>
          </>
        ),
        okText: '一键替换',
        cancelText: '返回修改',
        onOk: async () => {
          await submitFn.apply(this, [...args, result])
        },
        onCancel: () => {
          // message.info('已取消')
        },
      })
    } else {
      submitFn.apply(this, args)
    }
  }
}
const Details = (props) => {
  const { details, goto, treeData, type = 'add', roles, featureEnum, currentDomain, query } = props
  const canUseAIChat = isCanOption(roles || [], ['B00000364'])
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
  const [needDSLConvert, setNeedDSLConvert] = useState(false)
  const [inputParams, setInputParams] = useState([])
  const [allUserOpt, setAllUserOpt] = useState([])
  const [saveLoading, setSaveLoading] = useState(false)
  const [temporarySubmitLoading, setTemporarySubmitLoading] = useState(false)
  const [viewParamSuggestion, setViewParamSuggestion] = useState({
    open: false,
    data: null,
    originalCode: '',
  })
  const [scriptRollback, setScriptRollback] = useState(null)
  const codeEditorRef = useRef(null)

  const getSubmitValues = async () => {
    const values = await form.validateFields()
    const scriptBody = codeEditorRef.current?.getValue?.()
    if (scriptBody != null) {
      return { ...values, scriptBody }
    }
    return values
  }

  // 脚本测试 --end
  useEffect(() => {
    ; (async () => {
      // replaceConfigNo = details?.replaceConfigNo || ''
      const replaceConfigType = details?.replaceConfigType
      const replaceConfigNo =
        replaceConfigType == 'FEATURE'
          ? 'feature-' + details?.replaceConfigNo
          : 'attr-' + details?.replaceConfigNo

      form.setFieldsValue({
        ...details,
        comment: '',
        fname: type === 'copy' ? `${details?.fname}_copy` : details?.fname,
        configMark: type === 'copy' ? 'Normal' : details?.configMark,
        replaceConfigNo: type === 'copy' ? '' : replaceConfigNo,
      })
      let res = await getEditorData({
        dvScopeTypes: ['FEATURE', 'ATTRIBUTE_AND_FEATURE'],
        fname: details?.fname,
      })
      if (res.code === '0') {
        const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
        setDataSource([dataViews, functions, features, attributeDicts])
      }
      if (currentDomain?.code == 'consumerLoanCredit') {
        const userRes = await getAllUserOption()
        if (userRes.code == '0') {
          userRes.body.forEach((item) => {
            item.label = `${item.value}(${item.desc})`
          })
          setAllUserOpt(userRes.body)
        }
      }
    })()
  }, [details?.fname])

  /**
   * 保存
   * @param {Object} values
   */
  const showViewParamSuggestion = async (values, errMsg) => {
    const scriptNo = values?.fname || details?.fname
    const res = await viewParamAiSuggestion({
      scriptSceneType: 'Feature',
      scriptNo,
      scriptBody: values?.scriptBody || '',
    })
    if (res.code === '0') {
      setViewParamSuggestion({
        open: true,
        data: {
          ...res.body,
          reason: res.body?.reason || '',
        },
        requestParams: {
          scriptSceneType: 'Feature',
          scriptNo,
          scriptBody: values?.scriptBody || '',
          details: res.body?.details || [],
        },
        originalCode: values?.scriptBody || '',
      })
      return
    }
  }

  const handleReplaceViewParamSuggestion = (suggestionCode) => {
    setScriptRollback({
      scriptBody: form.getFieldValue('scriptBody'),
    })
    form.setFieldsValue({
      scriptBody: suggestionCode,
    })
    setViewParamSuggestion({
      open: false,
      data: null,
      originalCode: '',
    })
    message.success('已替换为 AI 建议代码，可点击脚本回退恢复')
  }

  const handleRollbackScript = () => {
    if (!scriptRollback) {
      return
    }
    form.setFieldsValue({
      scriptBody: scriptRollback.scriptBody,
    })
    setScriptRollback(null)
    message.success('已回退脚本')
  }

  const handleBeforeWhitelistApproval = async () => {
    const values = await getSubmitValues()
    const saveValues = { ...values, temporaryTag: true }
    if (values.configMark == 'Deprecated') {
      const [configType, configNo] = values.replaceConfigNo.split('-')
      saveValues.replaceConfigNo = configNo
      saveValues.replaceConfigType = configType == 'feature' ? 'FEATURE' : 'ATTRIBUTE'
    }
    let res
    if (type === 'edit') {
      res = await updateFeature({
        ...saveValues,
        needDSLConvert,
      })
    } else {
      res = await saveFeature({
        ...saveValues,
        needDSLConvert,
        fname: values?.fname?.toLowerCase(),
      })
    }
    if (res.code === '0' || res.code === '-5') {
      return true
    }
    return false
  }

  const submit = replaceSubmit(async (values, publish = false, replaceScript) => {
    const isTemporary = values?.temporaryTag
    if (!isTemporary) {
      setSaveLoading(true)
    }
    try {
      let res
      if (replaceScript) {
        form.setFieldsValue({
          scriptBody: replaceScript,
        })
        return
      }
      if (values.configMark == 'Deprecated') {
        const [type, configNo] = values.replaceConfigNo.split('-')
        values.replaceConfigNo = configNo
        values.replaceConfigType = type == 'feature' ? 'FEATURE' : 'ATTRIBUTE'
      }

      if (type === 'edit') {
        res = await updateFeature({
          ...values,
          needDSLConvert,
        })
      } else if (type === 'add' || type === 'copy') {
        res = await saveFeature({
          ...values,
          needDSLConvert,
          fname: values?.fname?.toLowerCase(),
        })
      }
      if (res.code === '0') {
        if (publish) {
          //加入待发布清单
          let { code } = await batchAddRelease([
            {
              ruleCartType: 'FEATURE',
              ruleNo: values?.fname,
            },
          ])
          if (code == 0) {
            message.success('保存并加入发布清单成功')
            goto('/feature-manage/feature')
          }
        } else {
          message.success(isTemporary ? '暂存成功' : '保存成功')
          goto('/feature-manage/feature')
        }
      } else if (res.code == '-5') {
        Modal.info({
          title: isTemporary ? '暂存成功' : '保存成功',
          content: (
            <div>
              <div> {res.message} </div>
            </div>
          ),
          onOk: () => {
            goto('/feature-manage/feature')
          },
        })
      } else if (res.code === VIEW_PARAM_INVALID_CODE) {
        message.warning('由于触发视图入参不规范，AI修改建议生成中，请耐心等待（超时时间一分钟）')
        await showViewParamSuggestion(values, res.message)
      } else {
        showCompileFailWithAI({
          errMsg: res.message,
          req: { ...scriptInfo, scriptBody: values.scriptBody, valueType: values.dataType || scriptInfo.valueType },
          canUseAIChat,
          title: '保存失败',
        })
      }
    } finally {
      if (!isTemporary) {
        setSaveLoading(false)
      }
    }
  })
  /**
   * 保存并加入待发布清单
   */
  const submitAndPublish = async (publish = false) => {
    const values = await getSubmitValues()
    const endAt = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const startAt = dayjs(endAt).subtract(1, 'days').format('YYYY-MM-DD HH:mm:ss')
    const { body } = await testHis({
      configNo: values.fname,
      sceneType: 'Feature',
      startAt,
      endAt,
    })
    // 编辑状态下，24小时未进行测试
    if (!body?.length && type == 'edit') {
      //未进行测试
      Modal.confirm({
        title: publish ? '确认保存并加入待发布清单？' : '确认保存?',
        icon: <ExclamationCircleOutlined />,
        content: '特征并未进行测试验证，是否继续',
        okText: '确认',
        cancelText: '取消',
        onOk: async (close) => {
          submit(values, publish)
          close()
        },
      })
    } else {
      submit(values, publish)
    }
  }
  /**
   * 暂存
   */
  const holdSubmit = async () => {
    try {
      setTemporarySubmitLoading(true)
      await submit({
        ...(await getSubmitValues()),
        temporaryTag: true,
      })
    } finally {
      setTemporarySubmitLoading(false)
    }
  }

  /**
   * 获取编译参数（用于一键转DSL）
   * @param {String} scriptBody 编辑器内容
   * @returns {Promise<Object>} 编译参数
   */
  const onGetCompileParams = async (scriptBody) => {
    const valueType = await form.getFieldValue('dataType')
    const currentCode = details?.fname || form.getFieldValue('fname')
    const currentScriptNo = currentCode || undefined

    // 先调用 parse 获取 paramDtoList
    const res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody,
      valueType: valueType || null,
    })

    if (res.code === '0') {
      // 返回完整的编译参数，和 compile 调用时完全一致
      return {
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      }
    } else {
      throw new Error(res.message || '解析脚本失败')
    }
  }

  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    const currentCode = details?.fname || form.getFieldValue('fname')
    const currentScriptNo = currentCode || undefined

    setScriptInfo({
      valueType: valueType || null,
      scriptNo: currentScriptNo,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      })
      if (res2.code === '0') {
        message.success('编译成功!')
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          valueType: valueType || null,
          needDSLConvert,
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
    const currentCode = details?.fname || form.getFieldValue('fname')
    const currentScriptNo = currentCode || undefined

    setScriptInfo({
      valueType: valueType || null,
      scriptNo: currentScriptNo,
      needDSLConvert,
    })
    let res = await parse({
      ...scriptInfo,
      scriptNo: currentScriptNo,
      scriptBody: value,
      valueType: valueType || null,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptNo: currentScriptNo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        needDSLConvert,
      })
      if (res2.code === '0') {
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          scriptNo: currentScriptNo,
          needDSLConvert,
        })
        setIsModalVisible(true)
      } else {
        showCompileFailWithAI({
          errMsg: res2.message,
          req: {
            ...scriptInfo,
            scriptNo: currentScriptNo,
            scriptBody: value,
            paramDtoList: res?.body?.paramDtoList,
            valueType: valueType || null,
            needDSLConvert,
          },
          canUseAIChat,
        })
      }
    } else {
      showCompileFailWithAI({
        errMsg: res.message,
        req: {
          ...scriptInfo,
          scriptNo: currentScriptNo,
          scriptBody: value,
          valueType: valueType || null,
          needDSLConvert,
        },
        canUseAIChat,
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
          submitAndPublish(false)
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
                label="特征名称:"
                name="fname"
                rules={[
                  { required: true, message: '请输入特征名称' },
                  type === 'edit' ? null : { validator: checkQualified },
                ].filter(Boolean)}>
                <Input placeholder="请输入特征英文名(小写),如:feature" disabled={type === 'edit'} />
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
                  styles={{
                    popup: {
                      root: {
                        maxHeight: 400,
                        overflow: 'auto',
                      },
                    },
                  }}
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

            <Col span={24}>
              <FormItem
                name="configMark"
                label="特征使用标记"
                placeholder="请选择"
                rules={[{ required: true, message: '不能为空' }]}>
                <Select
                  // disabled={details?.configMark !== 'Normal' || type === 'add' || type == 'copy'}
                  onChange={() => {
                    form.setFieldsValue({ replaceConfigNo: undefined })
                  }}
                  options={[
                    { label: '正常使用', value: 'Normal' },
                    { label: '待下线', value: 'Deprecated' },
                  ]}></Select>
              </FormItem>
            </Col>
            <ProFormDependency name={['configMark']}>
              {({ configMark }) => {
                if (configMark == 'Deprecated') {
                  return (
                    <>
                      <Col span={24}>
                        <FormItem
                          name="replaceConfigNo"
                          label="替代变量推荐"
                          rules={[{ required: true, message: '不能为空' }]}>
                          <AttrFeatTreeSelect
                            placeholder="请搜索选择"
                            queryDataType={details.dataType}
                            onlyQueryOnline></AttrFeatTreeSelect>
                        </FormItem>
                      </Col>
                    </>
                  )
                }
              }}
            </ProFormDependency>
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
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.fname !== currentValues.fname ||
              prevValues.desc !== currentValues.desc ||
              prevValues.remark !== currentValues.remark ||
              prevValues.dataType !== currentValues.dataType
            }
            noStyle>
            {({ getFieldValue }) => {
              const fname = getFieldValue('fname')
              const desc = getFieldValue('desc')
              const remark = getFieldValue('remark')
              const dataType = getFieldValue('dataType')

              return (
                <FormItem
                  label=""
                  name="scriptBody"
                  {...formItemLayout2}
                  rules={[{ required: true, message: '请输入脚本信息' }]}>
                  <CodeEditor
                    ref={codeEditorRef}
                    side={{ dataSource: dataSource, width: 404 }}
                    onCompile={onCompile}
                    historyType="FEATURE"
                    originalScript={details?.scriptBody}
                    ruleNo={details?.fname}
                    onTest={onTest}
                    configName={fname}
                    configDesc={desc}
                    configRemark={remark}
                    configDataType={dataType}
                    needDSLConvert={needDSLConvert}
                    onDSLConvertChange={setNeedDSLConvert}
                    onGetCompileParams={onGetCompileParams}
                  />
                </FormItem>
              )
            }}
          </FormItem>
        </Card>
        {isCanOption(roles, ['M00000020']) && (
          <Card
            title="血缘关系 "
            style={{
              marginTop: '20px',
              marginBottom: '20px',
            }}>
            <a
              href={`/feature-manage/blood-line/list?nodeType=feature&ruleNo=${query.ruleNo}`}
              target="_blank"
              rel="noreferrer">
              特征血缘关系查询
            </a>
          </Card>
        )}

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
        <div className="details_footer">
          <Space size={'large'}>
            {scriptRollback ? (
              <Button onClick={handleRollbackScript}>
                脚本回退
              </Button>
            ) : null}
            <AuthWrapper auth="B00000074">
              <Button
                type="primary"
                loading={saveLoading}
                onClick={() => {
                  submitAndPublish(true)
                }}>
                保存并加入待发布清单
              </Button>
            </AuthWrapper>
            <Button type="primary" htmlType="submit" id="btnSubmit" loading={saveLoading}>
              保存
            </Button>
            <Button onClick={holdSubmit} loading={temporarySubmitLoading}>
              暂存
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
      <ViewParamAiSuggestionModal
        open={viewParamSuggestion.open}
        data={viewParamSuggestion.data}
        originalCode={viewParamSuggestion.originalCode}
        approvalParams={viewParamSuggestion.requestParams}
        onBeforeApproval={handleBeforeWhitelistApproval}
        onReplace={handleReplaceViewParamSuggestion}
        onReturn={() => {
          setViewParamSuggestion({
            open: false,
            data: null,
            originalCode: '',
          })
        }}
        onApprovalSuccess={() => {
          setViewParamSuggestion({
            open: false,
            data: null,
            originalCode: '',
          })
          goto('/feature-manage/feature')
        }}
      />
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
