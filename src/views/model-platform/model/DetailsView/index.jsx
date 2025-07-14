import React, { useState, useEffect, useRef } from 'react'
import {
  Card,
  Row,
  Space,
  Col,
  Button,
  Modal,
  Cascader,
  Tooltip,
  notification,
  Collapse,
  message,
  Popover
} from 'antd'
const { Panel } = Collapse
import styles from './index.module.scss'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProForm, {
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormUploadButton,
} from '@ant-design/pro-form'
import { downloadNSEFFileWithUrl } from '@/utils/file'
import { connect } from 'react-redux'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import TestModal from '../Modal/TestModal'
import './index.ctc.css'
import UniformModal from '../Modal/UniformModal'
import { FileTextOutlined, CopyTwoTone, InfoCircleOutlined } from '@ant-design/icons'
import * as clogging from '@/utils/clogging'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 22,
  },
}

const paramLayout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}

const DetailsView = (props) => {
  const { details, goto, dataTypeSelect = [], ruleVersion, roles, modelInputValueMap = [] } = props
  console.log("🚀 ~ DetailsView ~ details:", details)

  const [testModalVisible, setTestModalVisible] = useState(false)
  const [targetUniformParam, setTargetUniformParam] = useState('')
  const [targetUniformParamType, setTargetUniformParamType] = useState('')
  const [isUniformModalOpen, setUniformModalOpen] = useState(false);
  const formRef = useRef()
  const actionRef = useRef()
  const actionRef2 = useRef()
  const uploadProps = {
    name: 'file',
    label: '模型文件上传',
    accept: '.pmml',
    fieldProps: {
      withCredentials: true,
      listType: 'text',
      onDownload: (file) => {
        return downloadNSEFFileWithUrl(`modelFile/download?fileId=${file?.fileId}&fileName=${file?.name}`, file)
      },
      showUploadList: {
        showDownloadIcon: true,
        showRemoveIcon: false,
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
    max: 1,
  }
  const uploadUniformProps = {
    name: 'uniformFile',
    title: '添加文件',
    label: '归一化文件',
    accept: '.json',
    fieldProps: {
      withCredentials: true,
      listType: 'text',
      onDownload: (uniformFile) => {
        return downloadNSEFFileWithUrl(`model-uniform-file/download?fileId=${uniformFile?.fileId}&fileName=${uniformFile?.name}`, uniformFile)
      },
      showUploadList: {
        showDownloadIcon: true,
        showRemoveIcon: false,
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
    max: 1,
  }
  useEffect(() => {
    ; (async () => {
      formRef.current.setFieldsValue({ ...details })
    })()
  }, [details?.modelName])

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
    const copyContent = copyValueArr[1]
    // 复制
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(copyContent) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: "error",
            title: "复制失败",
            message: error.message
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
    <div className="con-bg">
      <ProForm
        {...layout}
        formRef={formRef}
        layout="horizontal"
        submitter={false}
        initialValues={details}>
        <Card title="基础信息">
          <ProDescriptions
            labelStyle={{
              width: '100px',
              justifyContent: 'flex-end',
            }}
            column={1}
            title=""
            dataSource={details}
            columns={[
              {
                title: '模型名称',
                dataIndex: 'modelName',
                copyable: true,
              },
              {
                title: '模型描述',
                dataIndex: 'desc',
                ellipsis: true,
              },
              {
                title: '模型备注',
                dataIndex: 'remark',
              },
            ]}></ProDescriptions>
        </Card>
        <Card
          title="文件信息"
          style={{
            marginTop: '20px',
          }}>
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
            disabled={true}
          />
          <ProFormUploadButton {...uploadProps} />
          {
            details?.uniformFile ? <ProFormUploadButton  {...uploadUniformProps} /> : <ProFormText
              width="md"
              label="归一化文件"
              disabled={true}
              value='无'
              readonly
            />
          }
          <ProFormText
            width="md"
            label="归一化模板"
            disabled={true}
            value={<a href={'/static/入出参归一化模板.json'} download>下载</a>}
            readonly
          />
        </Card>
        <Card
          title="配置信息"
          style={{
            marginTop: '20px',
          }}
          extra={
            <Button type="primary" onClick={() => setTestModalVisible(true)}>
              模型测试
            </Button>
          }>
          <Row>
            <Col span={24}>
              <Collapse defaultActiveKey={details?.inputs?.length < 20 ? '1' : ''} className="mb20">
                <Panel header="入参明细" key="1">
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
                                disabled={true}
                                name="key"
                                width="md"
                                label="模型入参名"
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={6}>
                              <div>
                                <ProForm.Item
                                  width="md"
                                  name="valueSelect"
                                  label="引擎参数名"
                                  className="engineClassName"
                                  labelCol={{
                                    span: 6
                                  }}
                                  wrapperCol={{
                                    span: 18
                                  }}
                                  addonAfter={
                                    <CopyTwoTone
                                      className="ml-8 pt5"
                                      onClick={() => copyToPaste(index)}
                                    />
                                  }>
                                  <Cascader
                                    style={{ width: '300px' }}
                                    options={modelInputValueMap || []}
                                    allowClear={false}
                                    disabled={true}
                                    className={styles.antCascaderPickerDisabled}
                                  />
                                </ProForm.Item>
                              </div>
                            </Col>
                            <Col span={6}>
                              <ProFormText
                                width="md"
                                disabled={true}
                                name="desc"
                                label="参数描述"
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={4}>
                              <ProFormSelect
                                disabled={true}
                                options={dataTypeSelect}
                                width="md"
                                name="dataType"
                                label="数据类型"
                                {...paramLayout}
                              />
                            </Col>
                            {
                              details?.uniformFileId
                                ? <a style={{ position: 'relative', top: '-2px', left: '10px' }} onClick={() => uniformModalClick(actionRef.current?.get(index)?.key, 'INPUT')} >归一化</a>
                                : null
                            }

                          </Row>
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
              <Collapse defaultActiveKey={details?.outputs?.length < 20 ? '1' : ''}>
                <Panel header="出参明细" key="1">
                  <ProFormList
                    name="outputs"
                    alwaysShowItemLabel
                    copyIconProps={false}
                    deleteIconProps={false}
                    actionRef={actionRef2}
                    creatorButtonProps={false}
                    labelCol={{
                      span: 0,
                    }}
                    wrapperCol={{
                      span: 24,
                    }}>
                    {(f, index, action) => {
                      return (
                        <ProForm.Group key="outputsGroup">
                          <Row>
                            <Col span={8}>
                              <ProFormText
                                disabled={true}
                                width="md"
                                name="key"
                                label="参数名称"
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={7}>
                              <ProFormText
                                disabled={true}
                                width="md"
                                name="desc"
                                label="参数描述"
                                {...paramLayout}
                              />
                            </Col>
                            <Col span={7}>
                              <ProFormSelect
                                disabled={true}
                                options={dataTypeSelect}
                                width="md"
                                name="dataType"
                                label="数据类型"
                                {...paramLayout}
                              />
                            </Col>
                            {
                              details?.uniformFileId
                                ? <a style={{ position: 'relative', top: '3px', left: '20px' }} onClick={() => uniformModalClick(actionRef2.current?.get(index)?.key, 'OUTPUT')}>归一化</a>
                                : null
                            }
                          </Row>
                        </ProForm.Group>)
                    }}
                  </ProFormList>
                </Panel>
              </Collapse>
            </Col>
          </Row>
        </Card>
        {!!ruleVersion && (
          <Card
            style={{
              marginTop: '20px',
            }}>
            <ProFormTextArea disabled={true} width="xl" name="comment" label="变更描述" />
          </Card>
        )}
        <CommonHistoryList
          historyType="MODEL"
          ruleNo={details?.modelName}
          editAuth={isCanOption(roles, ['nse_model:edit', 'B00000097'])}
        />
      </ProForm>
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/model-platform/model')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
      <TestModal
        form={formRef}
        testModalVisible={testModalVisible}
        setTestModalVisible={setTestModalVisible}></TestModal>
      <UniformModal
        isUniformModalOpen={isUniformModalOpen}
        setUniformModalOpen={setUniformModalOpen}
        params={{
          fileId: details?.uniformFileId,
          fileName: details?.uniformFileName,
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
export default connect(mapStateToProps)(DetailsView)
