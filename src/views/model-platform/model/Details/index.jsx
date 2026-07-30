import { getNSEFetchUrl } from '@/config'
import { saveModel, updateModel } from '@/services/model-platform'
import * as clogging from '@/utils/clogging'
import { checkQualified, deepClone } from '@/utils/common'
import { downloadNSEFFileWithUrl } from '@/utils/file'
import { CopyTwoTone, DeleteTwoTone, QuestionCircleOutlined } from '@ant-design/icons'
import ProForm, {
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormUploadButton,
} from '@ant-design/pro-form'
import {
  Button,
  Card,
  Cascader,
  Col,
  Collapse,
  message,
  Modal,
  notification,
  Row,
  Space,
  Tooltip,
} from 'antd'
import { debounce } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'
import { useAsyncEffect } from 'ahooks'
import { connect } from 'react-redux'
import { getOperators } from '@/services/graph'
import BatchInputModal from '../Modal/BatchInputModal'
import BatchInputValues from '../Modal/BatchInputValues'
import TestModal from '../Modal/TestModal'
import UniformModal from '../Modal/UniformModal'
import UniformRuleConfig, { getDefaultEndNode } from './UniformRuleConfig'
import styles from './index.module.scss'
const { Panel } = Collapse

const { confirm, warning, info, error, success } = Modal

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}

const parseExpressionJson = (raw) => {
  if (!raw) return ''
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return ''
  }
}

const treePrefixMap = {
  FEATURE: 'feature',
  ATTRIBUTE: 'attr',
  DECISION_INDICATOR: 'indicator',
}

const parseUniformFlowExpressionJson = (items) => {
  if (!Array.isArray(items)) return items
  return items.map(({ ruleNode, expressionJson, ...item }) => ({
    ...item,
    collapsed: true,
    expressionJson: (() => {
      const parsed = parseExpressionJson(expressionJson)
      if (!parsed || typeof parsed !== 'object' || !parsed.conditions) return parsed
      return {
        ...parsed,
        conditions: parsed.conditions.map((group) => ({
          ...group,
          conditions: (group.conditions || []).map((cond) => {
            const lv = cond.leftValue || ''
            const lt = cond.leftType || ''
            const prefix = treePrefixMap[lt]
            // 后端数据无前缀时，根据 leftType 补上前缀供 AttrFeatTreeSelect 回显
            if (prefix && lv && lv.indexOf('-') === -1) {
              return { ...cond, leftValue: `${prefix}-${lv}` }
            }
            return cond
          }),
        })),
      }
    })(),
    ruleNode: ruleNode ? parseUniformFlowExpressionJson(ruleNode) : [],
  }))
}

const paramLayout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}

const Details = (props) => {
  const { goto, type = 'add', dataTypeSelect = [], modelInputValueMap = [] } = props
  const filteredDataType = dataTypeSelect?.filter((item) => item.key !== 'MAP') || []
  const [details, setDetail] = useState(props.details || {})
  const formRef = useRef()
  const actionRef = useRef()
  const actionRef2 = useRef()
  const [modalVisible, setModalVisible] = useState(false)
  const [uniformModalVisible, setUniformModalVisible] = useState(false)
  const [batchInputsModalVisible, setBatchInputsModalVisible] = useState(false)
  const [testModalVisible, setTestModalVisible] = useState(false)
  // 归一化参数
  const [targetUniformParam, setTargetUniformParam] = useState('')
  const [targetUniformParamType, setTargetUniformParamType] = useState('')
  const [isUniformModalOpen, setUniformModalOpen] = useState(false)
  // 归一化条件树运算符 & 左值所属决策流（模型无流，留空由后端返回通用特征/属性树）
  const [uniformOperResult, setUniformOperResult] = useState()
  const masterFlowNo = ''
  useAsyncEffect(async () => {
    if (!uniformOperResult) {
      const res = await getOperators()
      setUniformOperResult(res)
    }
  }, [])
  // default 块的 endNode，供入/出参「归一化」链接与映射弹窗使用
  const getDefaultUniformFile = (detail) => {
    const endNode = getDefaultEndNode(detail?.uniformFlow)
    return {
      fileId: endNode?.uniformFileId || detail?.uniformFileId || '',
      fileName: endNode?.uniformFileName || detail?.uniformFileName || '',
    }
  }
  const [defaultUniformFile, setDefaultUniformFile] = useState(() => getDefaultUniformFile(props.details))
  const uploadProps = {
    name: 'file',
    action: getNSEFetchUrl('model/parseAndCheckPmml'),
    title: '添加文件',
    label: '模型文件上传',
    accept:
      '.pb,.pb.gz,.pb.zip,.pb.tar,.pb.tar.gz,.pmml,.pmml.gz,.pmml.tar.gz,.xml,.xml.gz,.xml.tar.gz',
    // headers:{
    //   'rsk_tenant_id':'finance',
    //  // ...window.cusReqHeads,
    // },

    fieldProps: {
      maxCount: 1,
      withCredentials: true,
      listType: 'text',
      onDownload: (file) => {
        return downloadNSEFFileWithUrl(
          `modelFile/download?fileId=${file?.fileId}&fileName=${file?.name}`,
          file
        )
      },
      showUploadList: {
        showDownloadIcon: true,
      },
      headers: {
        ...window.cusReqHeads,
      },
    },
    labelCol: {
      span: 2,
    },
    wrapperCol: {
      span: 8,
    },
    onChange(info) {
      if (info.file.status === 'done') {
        const res = info.file.response
        if (res.code === '0' && res.success) {
          info.file.fileId = res?.body?.fileId
          info.file.fileName = res?.body?.fileName
          const inputs = fillNewWithOld(formRef.current.getFieldValue('inputs'), res?.body?.inputs)
          const outputs = fillNewWithOld(
            formRef.current.getFieldValue('outputs'),
            res?.body?.outputs
          )
          formRef.current.setFieldsValue({
            inputs: inputs,
            outputs: outputs,
            fileId: res?.body?.fileId,
            fileName: res?.body?.fileName,
            fileVersion: res?.body?.fileVersion,
          })

          const newdata = deepClone(details)
          setDetail({
            ...newdata,
            inputs: inputs,
            outputs: outputs,
          })
        } else {
          info.file.status = 'error'
          notification['error']({
            message: '上传失败!!!',
            description: res?.message,
            duration: 5,
            key: 'error',
          })
        }
      } else if (info.file.status === 'removed') {
        formRef.current.setFieldsValue({
          inputs: [],
          outputs: [],
          fileId: '',
          fileName: '',
          fileVersion: '',
        })
      }
    },
  }
  useEffect(() => {
    if (details && details.modelName) {
      details.modelName = type === 'copy' ? `${details?.modelName}_copy` : details?.modelName
      const values = { ...details }
      // 只有 uniformFlow 为数组时才设置，否则由 ProFormList 的 initialValue 处理
      if (Array.isArray(details?.uniformFlow)) {
        values.uniformFlow = parseUniformFlowExpressionJson(details.uniformFlow)
      } else {
        delete values.uniformFlow
      }
      formRef.current.setFieldsValue(values)
    }
  }, [])

  // 旧的输入输出的值赋给新的输入输出
  const fillNewWithOld = (oldList, newList) => {
    if (oldList?.length > 0) {
      let currentMap = {}
      oldList.forEach((item) => {
        currentMap[item.key] = item
      })
      return newList.map((item) => {
        let oldItem = currentMap[item.key]

        item.valueSelect = oldItem?.valueSelect
          ? oldItem.valueSelect
          : [item?.valueType, item?.value].filter(Boolean)
        //source:即来源类型置，为null是文件导入
        return oldItem && oldItem.dataType === item.dataType ? { ...oldItem, source: null } : item
      })
    } else {
      return newList.map((item) => {
        //source:即来源类型置，为null是文件导入
        return {
          ...item,
          valueSelect: [item?.valueType, item?.value].filter(Boolean),
          source: null,
        }
      })
    }
  }

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    let res
    values?.inputs.map((input) => {
      input.valueType = input.valueSelect[0]
      input.value = input.valueSelect[1]
    })
    // uniformFlow 的 expressionJson 在 form 里是对象（AndOrConfig 读写），提交前转为 JSON 字符串；同时剔除前端上传组件的 uniformFile 字段（后端不需要）
    // 递归处理所有层级的 expressionJson 和 ruleNode
    // 提交前去除 leftValue 的前缀（如 "feature-xxx" → "xxx"），与指标规则处理逻辑一致
    const stripLeftValuePrefix = (expr) => {
      if (!expr || typeof expr !== 'object' || !expr.conditions) return expr
      return {
        ...expr,
        conditions: expr.conditions.map((group) => ({
          ...group,
          conditions: (group.conditions || []).map((cond) => {
            const lv = cond.leftValue || ''
            return {
              ...cond,
              leftValue: lv.indexOf('-') > -1 ? lv.split('-').slice(1).join('-') : lv,
            }
          }),
        })),
      }
    }
    const stringifyExpressionJson = (items) => {
      if (!Array.isArray(items)) return items
      return items.map(({ uniformFile, ruleNode, expressionJson, ...item }) => ({
        ...item,
        expressionJson:
          expressionJson && typeof expressionJson !== 'string'
            ? JSON.stringify(stripLeftValuePrefix(expressionJson))
            : expressionJson || '',
        ruleNode: ruleNode ? stringifyExpressionJson(ruleNode) : [],
      }))
    }
    if (Array.isArray(values?.uniformFlow)) {
      values.uniformFlow = stringifyExpressionJson(values.uniformFlow)
    }
    // try {
    //   const canSave = await draftPreCheck('MODEL', values.modelName)
    //   if (canSave) {
    if (type === 'edit') {
      res = await updateModel({
        ...values,
      })
    } else if (type === 'add' || type === 'copy') {
      res = await saveModel({
        ...values,
        modelName: values?.modelName,
      })
    }
    if (res.code === '0') {
      message.success('保存成功')
      goto('/model-platform/model')
    } else {
      notification['error']({
        message: '保存失败!!!',
        description: res.message,
        duration: 5,
        key: 'error',
      })
    }
  }
  // } catch (error) {
  //   console.error('草稿预检错误:', error);
  // }

  const delOutput = (index, action) => {
    const outputs = formRef.current.getFieldValue('outputs')
    if (outputs?.length == 1) {
      warning({
        title: '不可删除',
        content: '出参至少有一个',
      })
      return
    }
    action.remove(index)
  }

  const batchInputCallback = (inputs) => {
    const newdata = deepClone(details)
    newdata.inputs = inputs
    setDetail(newdata)
  }

  const filter = (inputValue, path) =>
    path.some((option) => option.label.toLowerCase().indexOf(inputValue.toLowerCase()) > -1)

  const copyToPaste = (index) => {
    const copyValueArr = formRef.current.getFieldValue('inputs')[index].valueSelect
    // 遍历，转换成中文label
    // let copyContent = ''
    // modelInputValueMap.map(item => {
    //   const type = copyValueArr[0]
    //   const param = copyValueArr[1]
    //   if (item.value == type) {
    //     copyContent += item.label
    //     item?.children.map(inItem => {
    //       if (inItem.value == param) {
    //         copyContent += ' / ' + inItem.label
    //       }
    //     })
    //   }
    // })
    if (!copyValueArr) {
      message.error('复制失败,引擎参数名为空')
      return
    }
    let copyContent = copyValueArr[1]
    // 复制
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(copyContent) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: 'error',
            title: '复制失败',
            message: error.message,
          })
          message.error('复制失败', error)
        })
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = copyContent
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      message.success('复制成功')
    }
  }

  const uniformModalClick = async (key, type) => {
    console.log('🚀 ~ uniformModalClick ~ key:', key)
    switch (type) {
      case 'INPUT':
        setTargetUniformParam(key)
        setTargetUniformParamType('INPUT')
        break
      case 'OUTPUT':
        setTargetUniformParam(key)
        setTargetUniformParamType('OUTPUT')
        break
    }
    setUniformModalOpen(true)
  }
  return (
    <div className={styles.fmDetails}>
      <ProForm
        {...layout}
        formRef={formRef}
        layout="horizontal"
        onFinish={submit}
        submitter={false}>
        <Card title="基础信息">
          <ProFormText
            width="md"
            name="modelName"
            label="模型名称"
            disabled={type === 'edit' || type === 'view'}
            rules={[{ required: true, message: '请输入模型名称' }, { validator: checkQualified }]}
          />
          <ProFormText
            width="md"
            name="desc"
            label="模型描述"
            rules={[{ required: true, message: '请输入模型描述' }]}
          />
          <ProFormTextArea width="xl" name="remark" label="模型备注" />
        </Card>
        <Card title="文件信息">
          <ProFormSelect
            options={[
              {
                value: true,
                label: '是',
              },
              {
                value: false,
                label: '否',
              },
            ]}
            width="md"
            name="iteration"
            label="是否自动迭代"
            rules={[{ required: true, message: '请选择是否自动迭代' }]}
          />
          <ProFormUploadButton
            {...uploadProps}
            rules={[{ required: true, message: '请上传文件' }]}
          />
          <ProFormText hidden={true} name="fileId" />
          <ProFormText hidden={true} name="fileName" />
          <ProFormText hidden={true} name="fileVersion" />
          <UniformRuleConfig
            masterFlowNo={masterFlowNo}
            operResult={uniformOperResult}
            mode="edit"
            initEnabled={Array.isArray(details?.uniformFlow) && details.uniformFlow.length > 0}
            onUniformFileChange={setDefaultUniformFile}
          />
          <ProFormText
            width="md"
            label="归一化模板"
            disabled={true}
            value={
              <a href={'/static/入出参归一化模板.json'} download>下载</a>
            }
            readonly
          />
        </Card>
        <Card
          title="配置信息"
          extra={
            <Space>
              <Button type="primary" onClick={() => setBatchInputsModalVisible(true)}>
                批量添加引擎参数（文件）
              </Button>
              {/* <Button type="primary" onClick={() => setModalVisible(true)}>批量添加引擎参数</Button> */}
              <Button type="primary" onClick={() => setTestModalVisible(true)}>
                模型测试
              </Button>
            </Space>
          }>
          <div className="text-right mb10">
            <Button
              type="primary"
              onClick={() => {
                const obj = {
                  dataType: '',
                  desc: '',
                  key: '',
                  value: '',
                  valueType: '',
                  source: 'manual',
                }
                actionRef.current?.add(obj)
                const newdata = deepClone(details)
                newdata.inputs = newdata.inputs || []
                newdata.inputs.push(obj)
                setDetail(newdata)
              }}>
              新增入参
            </Button>
          </div>
          <Row>
            <Col span={24}>
              <Collapse
                defaultActiveKey={(type == 'add' || details?.inputs?.length) < 20 ? '1' : ''}
                className="mb20">
                <Panel header="入参明细" key="1" forceRender>
                  <ProFormList
                    name="inputs"
                    alwaysShowItemLabel
                    copyIconProps={false}
                    deleteIconProps={false}
                    creatorButtonProps={false}
                    actionRef={actionRef}
                    labelCol={{
                      span: 0,
                    }}
                    wrapperCol={{
                      span: 24,
                    }}>
                    {(f, index, action) => {
                      const row = actionRef.current?.get(index)
                      return (
                        <ProForm.Group key="intputGroup">
                          <Row
                            style={{
                              justifyContent: 'space-between',
                              alignItems: 'baseline',
                              //width: '90%',
                            }}>
                            <Col span={6}>
                              <ProFormText
                                disabled={details?.inputs[index]?.source == 'manual' ? false : true} //手动添加的参数可改，导入文件添加的不可改
                                name="key"
                                width="md"
                                label="模型入参名"
                                onChange={debounce(
                                  ({ target: { value } }) => {
                                    if (value) {
                                      let selectItem,
                                        type = 'feature'
                                      // 特征"feature"
                                      selectItem = modelInputValueMap[0].children.filter(
                                        (item) => value == item.value
                                      )[0]

                                      if (!selectItem) {
                                        // 属性"attribute"
                                        type = 'attribute'
                                        selectItem = modelInputValueMap[1].children.filter(
                                          (item) => value == item.value
                                        )[0]
                                      }
                                      if (selectItem) {
                                        // 找到了
                                        action.setCurrentRowData({
                                          desc: selectItem.desc,
                                          valueSelect: [type, selectItem.value],
                                        })
                                      }
                                      //
                                    }
                                  },
                                  500,
                                  { leading: false }
                                )}
                                rules={[{ required: true, message: '请输入模型入参名称' }]}
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={6}>
                              <ProForm.Item
                                width="md"
                                name="valueSelect"
                                label="引擎参数名"
                                className="engineClassName"
                                allowClear
                                {...paramLayout}
                                labelCol={{
                                  span: 6,
                                }}
                                wrapperCol={{
                                  span: 18,
                                }}
                                addonAfter={
                                  <CopyTwoTone
                                    className="ml-8 pt5 z100"
                                    onClick={() => {
                                      copyToPaste(index)
                                    }}
                                  />
                                }
                                rules={[{ required: true, message: '引擎参数名称' }]}
                                fieldProps={{
                                  showSearch: true,
                                }}>
                                <Cascader
                                  style={{ width: '300px' }}
                                  onChange={(value) => {
                                    if (value && value.length > 0) {
                                      const selectItem =
                                        modelInputValueMap
                                          .filter((item) => value[0] == item.value)[0]
                                          .children.filter((item) => value[1] == item.value)[0] ||
                                        {}

                                      //
                                      action.setCurrentRowData({ desc: selectItem.desc })
                                    }
                                  }}
                                  options={modelInputValueMap || []}
                                  showSearch={{ filter }}
                                />
                              </ProForm.Item>
                              {/* <CopySelect modelInputValueMap={modelInputValueMap} filter={filter}/> */}
                            </Col>
                            <Col span={6}>
                              <ProFormText
                                name="desc"
                                width="md"
                                label="参数描述"
                                rules={[{ required: true, message: '请输入参数描述' }]}
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={4}>
                              <ProFormSelect
                                options={filteredDataType}
                                width="md"
                                name="dataType"
                                label="数据类型"
                                {...paramLayout}
                              />
                            </Col>

                            {details?.inputs[index]?.source == 'manual' ? (
                              <a
                                className="font-size-16"
                                onClick={() => {
                                  action.remove(index)
                                  const newdata = deepClone(details)
                                  newdata.inputs.splice(index, 1)
                                  setDetail(newdata)
                                }}>
                                <DeleteTwoTone />
                              </a>
                            ) : (
                              <Tooltip title="模型自动解析，不允许删除">
                                <QuestionCircleOutlined />
                              </Tooltip>
                            )}
                            {defaultUniformFile?.fileId ? (
                              <a
                                style={{ position: 'relative', top: '-2px', left: '10px' }}
                                onClick={() =>
                                  uniformModalClick(actionRef.current?.get(index)?.key, 'INPUT')
                                }>
                                归一化
                              </a>
                            ) : null}
                          </Row>
                          {/* <Col span={2}>
                      {row.source == 'manual' && (
                          <a className="fs16" onClick={() => action.remove(index)}>
                            <DeleteTwoTone />
                          </a>
                        )}
                      </Col> */}
                        </ProForm.Group>
                      )
                    }}
                  </ProFormList>
                </Panel>
              </Collapse>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Collapse
                defaultActiveKey={(type == 'add' || details?.outputs?.length) < 20 ? '1' : ''}>
                <Panel header="出参明细" key="1" forceRender>
                  <ProFormList
                    name="outputs"
                    alwaysShowItemLabel
                    copyIconProps={false}
                    deleteIconProps={false}
                    creatorButtonProps={false}
                    actionRef={actionRef2}
                    labelCol={{
                      span: 0,
                    }}
                    wrapperCol={{
                      span: 24,
                    }}>
                    {(f, index, action) => {
                      const row = actionRef2.current?.get(index)
                      console.log('🚀 ~ Details ~ row:', row)
                      return (
                        <ProForm.Group key="outputsGroup">
                          <Row
                            span={24}
                            style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <Col span={8}>
                              <ProFormText
                                disabled={true}
                                width="md"
                                name="key"
                                label="参数名称"
                                {...paramLayout}
                                rules={[{ required: true, message: '请输入参数名称' }]}
                              />
                            </Col>
                            <Col span={7}>
                              <ProFormText
                                width="md"
                                name="desc"
                                label="参数描述"
                                {...paramLayout}
                                rules={[{ required: true, message: '请输入参数描述' }]}
                              />
                            </Col>
                            <Col span={7}>
                              <ProFormSelect
                                options={filteredDataType}
                                width="md"
                                name="dataType"
                                label="数据类型"
                                {...paramLayout}
                              />
                            </Col>
                            <a
                              className="font-size-16"
                              onClick={() => {
                                delOutput(index, action)
                                const newdata = deepClone(details)
                                newdata.outputs.splice(index, 1)
                                setDetail(newdata)
                              }}>
                              <DeleteTwoTone />
                            </a>
                            {defaultUniformFile?.fileId ? (
                              <a
                                style={{ position: 'relative', top: '-2px', left: '10px' }}
                                onClick={() =>
                                  uniformModalClick(actionRef2.current?.get(index)?.key, 'OUTPUT')
                                }>
                                归一化
                              </a>
                            ) : null}
                          </Row>
                        </ProForm.Group>
                      )
                    }}
                  </ProFormList>
                </Panel>
              </Collapse>
            </Col>
          </Row>
        </Card>
        {type === 'edit' && (
          <Card>
            <ProFormTextArea
              width="xl"
              name="comment"
              label="变更描述"
              rules={[{ required: true, message: '请输入变更描述' }]}
            />
          </Card>
        )}
        <div className={styles.fmDetails_footer}>
          <div className={styles.fmDetails_footer_left}></div>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
            <Button
              onClick={() => {
                goto('/model-platform/model')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
      <TestModal
        form={formRef}
        testModalVisible={testModalVisible}
        setTestModalVisible={setTestModalVisible}></TestModal>
      <BatchInputValues
        form={formRef}
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}></BatchInputValues>
      <BatchInputModal
        form={formRef}
        modalVisible={batchInputsModalVisible}
        setModalVisible={setBatchInputsModalVisible}
        callback={batchInputCallback}
      />
      <UniformModal
        isUniformModalOpen={isUniformModalOpen}
        setUniformModalOpen={setUniformModalOpen}
        params={{
          fileId: defaultUniformFile?.fileId,
          fileName: defaultUniformFile?.fileName,
          name: targetUniformParam,
          type: targetUniformParamType,
        }}
      />
    </div>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { dataTypeSelect },
    modelList: { modelInputValueMap },
  } = state.common
  return { dataTypeSelect, modelInputValueMap }
}
export default connect(mapStateToProps)(Details)
