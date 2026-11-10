import { Button, Card, Col, Form, message, Modal, notification, Row, Space } from 'antd'
import React, { useEffect, useRef, useState } from 'react'

import ProForm, { ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'

// import Params from '@/components/ExServiceMeter/Params'
// import EditTable from '../components/EditTable'
import { CodeEditor } from '@/components/CodeEditor'
import { ModalTest } from '@/components/ScriptTest/index'
import { check, create, edit, view } from '@/services/custom-decision'
import { getAllScenesForCPS } from '@/services/common'
import { compile, parse } from '@/services/script'
import { getNewEnumMap } from '@/utils'
import { checkQualified } from '@/utils/common'
import { querystring } from '@ctrip/nfes-util'
import { useSelector } from 'react-redux'
import styles from './index.module.scss'

import { getEditorData } from '@/services/feature-manage'
import { useSetState } from 'ahooks'
import { replaceSubmit } from '@/views/FeatureManage/Feature/Details'

const FormItem = Form.Item
const layout = {
  labelCol: {
    span: 2,
    xl: { span: 3 },
  },
  wrapperCol: {
    span: 10,
  },
}

const customLayout = {
  labelCol: {
    span: 2,
    xl: { span: 3 },
  },
  wrapperCol: {
    span: 24,
  },
}

export default function Detail(props) {
  const { goto, type, query } = props
  const eventPointSelect = useSelector(({ common }) => common?.eventPointWrite?.writeList)
  const currentDomain = useSelector(({ common }) => common?.userInfo?.currentDomain)

  const eventPointSelectEnum = getNewEnumMap(eventPointSelect)

  const [details, setDetails] = useState({})
  const [detailId, setDetailId] = useState()
  const [scenes, setScenes] = useState({ list: [], map: {} })
  const [currentEpNo, setCurrentEpNo] = useState('')

  const editTableRef = useRef()

  const [scenesCustoms] = useState(() => details.scenesCustoms || [])

  // 辑器所有数据 - 特征、函数、数据视图,属性
  const [dataSource, setDataSource] = useState([[], [], [], []])
  const [form] = Form.useForm()
  // 脚本测试
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [scriptInfo, setScriptInfo] = useSetState({
    sceneType: 'CUSTOM_DECISION',
    scriptBody: '',
    scriptNo: '',
    scriptType: 'JAVA',
    valueType: null,
    ruleNo: type == 'edit' ? querystring('ruleNo', location.href) : '',
    ruleVersion: querystring('ruleVersion', location.href),
  })
  const [inputParams, setInputParams] = useState([])
  // 脚本测试 --end

  const formRef = useRef()

  // useEffect(() => {
  //   ;(async () => {
  //     let dvScopeTypes = []
  //     let res = await getEditorData({
  //       dvScopeTypes,
  //     })
  //     if (res.code === '0') {
  //       const { dataViews = [], features = [], functions = [], attributeDicts = [] } = res.body
  //       setDataSource([dataViews, functions, features, attributeDicts])
  //     }
  //   })()
  // }, [])
  useEffect(() => {
    ;(async () => {
      const searchParams = new URL(location.href).searchParams
      const ruleNo = searchParams.get('ruleNo') || ''
      const ruleVersion = +searchParams.get('ruleVersion') || ''
      if (ruleNo) {
        const { body } = await view({
          code: ruleNo,
          version: ruleVersion,
        })
        setDetails(body || {})
        setCurrentEpNo(body?.epNo || '')
        form.setFieldsValue({
          ...body,
          sceneCodes: body.sceneCodes || [],
        })
        setDetailId(body?.id)

        if (['edit', 'copy'].includes(type)) {
          let dvScopeTypes = []
          let res = await getEditorData({
            dvScopeTypes,
            includeIndicators: true,
            epNo: body?.epNo,
          })
          if (res.code === '0') {
            const {
              dataViews = [],
              features = [],
              functions = [],
              attributeDicts = [],
              decisionIndicators = [],
            } = res.body
            setDataSource([dataViews, functions, features, attributeDicts, decisionIndicators])
          }

          const { list, map } = await getAllScenesForCPS({
            epNos: [body.epNo],
            ruleNo: query.ruleNo || '',
            ruleType: 'CUSTOM_DECISION',
            enabled: true,
          })
          setScenes({ list, map })
        }
      }
    })()
  }, [])

  /**
   * 保存
   * @param {Object} values
   */
  const submit = replaceSubmit(async (values, replaceScript) => {
    const type = querystring('type', location.href)

    if (editTableRef?.current?.isEdit()) {
      message.error('请先保存所有场景配置')
      return
    }

    if (replaceScript) {
      form.setFieldsValue({
        scriptBody: replaceScript,
      })
      return
    }
    let res,
      params = {
        ...values,
        scenesCustoms: scenesCustoms
          ?.filter(({ scenesCode, scriptBody }) => scriptBody && scenesCode)
          .map(({ scenesCode, scriptBody }) => ({ scenesCode, scriptBody })),
      }
    if (type == 'edit') {
      res = await edit({
        ...params,
        id: detailId,
      })
    } else {
      res = await create({
        ...params,
      })
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/strategy-manage/custom-decision')
    } else if (res.code == '-5') {
      Modal.info({
        title: '保存成功',
        content: (
          <div>
            <div> {res.message} </div>
          </div>
        ),
        onOk: () => {
          goto('/strategy-manage/custom-decision')
        },
      })
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  })

  const handleCpChange = async (epNo) => {
    setCurrentEpNo(epNo)
    const { list, map } = await getAllScenesForCPS({
      epNos: [epNo],
      ruleNo: query.ruleNo || '',
      ruleType: 'CUSTOM_DECISION',
      enabled: true,
    })
    setScenes({ list, map })
    formRef?.current?.setFieldsValue({
      sceneCodes: [],
    })
    const { code } = await check({
      epNo,
      riskDomain: currentDomain.code,
    })
    if (code != 0) return
    let dvScopeTypes = []
    let res = await getEditorData({
      dvScopeTypes,
      includeIndicators: true,
      epNo,
    })
    if (res.code === '0') {
      const {
        dataViews = [],
        features = [],
        functions = [],
        attributeDicts = [],
        decisionIndicators = [],
      } = res.body
      setDataSource([dataViews, functions, features, attributeDicts, decisionIndicators])
    }
  }
  /**
   * 编译
   * @param {String} value  编辑器输入得内容
   */
  const onCompile = async (value) => {
    const valueType = await form.getFieldValue('dataType')
    const eventPoint = await form.getFieldValue('epNo')
    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
      eventPoint: eventPoint,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        eventPoint: eventPoint,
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
    const eventPoint = await form.getFieldValue('epNo')

    setScriptInfo({
      valueType: valueType || null,
    })
    let res = await parse({
      ...scriptInfo,
      scriptBody: value,
      valueType: valueType || null,
      eventPoint: eventPoint,
    })
    if (res.code === '0') {
      let res2 = await compile({
        ...scriptInfo,
        scriptBody: value,
        paramDtoList: res.body.paramDtoList,
        valueType: valueType || null,
        eventPoint: eventPoint,
      })
      if (res2.code === '0') {
        // message.success('编译成功!')
        setInputParams(res?.body?.paramDtoList)
        setScriptInfo({
          scriptBody: value,
          eventPoint: eventPoint,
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
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        initialValues={{
          ...details,
          comment: '',
        }}>
        <Card title="基础信息">
          <Row>
            <Col span={24}>
              <ProFormText
                name="code"
                label="决策结果编码"
                placeholder="请输入自定义决策结果编码"
                rules={[
                  { required: true, message: '请输入自定义决策结果编码' },
                  {
                    validator: checkQualified,
                  },
                ]}
                disabled={type === 'edit'}
              />
            </Col>

            <Col span={24}>
              <ProFormText
                name="name"
                label="决策结果名称"
                placeholder="请输入自定义决策结果名称"
                rules={[{ required: true, message: '自定义决策结果名称' }]}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                valueEnum={eventPointSelectEnum}
                name="epNo"
                label="接入点"
                placeholder="请选择接入点"
                showSearch
                onChange={handleCpChange}
                rules={[{ required: true, message: '不能为空' }]}
                // disabled={type === 'edit'}
              />
            </Col>
            <Col span={24}>
              <ProFormSelect
                name="sceneCodes"
                showSearch
                valueEnum={scenes.map}
                label="场景"
                //disabled={type == 'edit' ? true : false}
                mode="multiple"
                placeholder="请输入场景"
                options={scenes.list}
              />
            </Col>
            <Col span={24}>
              <ProFormTextArea
                label="备注信息:"
                name="remark"
                placeholder="请输入备注"
                rows={4}
                maxLength={256}
              />
            </Col>
            {type == 'edit' && (
              <Col span={24}>
                <ProFormTextArea
                  label="变更描述:"
                  name="comment"
                  placeholder="请输入变更描述"
                  rules={[{ required: true, message: '请输入变更描述' }]}
                  rows={4}
                  maxLength={256}
                />
              </Col>
            )}
          </Row>
        </Card>
        <Card title="脚本信息">
          <Row>
            <Col span={24}>
              <FormItem
                label=""
                name="scriptBody"
                {...customLayout}
                rules={[{ required: true, message: '请输入脚本信息' }]}>
                <CodeEditor
                  side={{
                    dataSource: dataSource,
                    width: 404,
                    showTags: [false, true, true, true, true],
                  }}
                  originalScript={details?.scriptBody}
                  eventPoint={currentEpNo}
                  historyType="CUSTOM_DECISION"
                  ruleNo={details?.code}
                  onCompile={onCompile}
                  onTest={onTest}
                />
              </FormItem>
            </Col>
          </Row>
        </Card>
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button id="submitBtn" type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              id="returnListBtn"
              onClick={() => {
                // history.back()
                goto('/strategy-manage/custom-decision')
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
