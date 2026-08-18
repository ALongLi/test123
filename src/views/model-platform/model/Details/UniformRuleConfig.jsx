import { getNSEFetchUrl } from '@/config'
import { generateid } from '@/components/AndOr/utility'
import { downloadNSEFFileWithUrl } from '@/utils/file'
import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
  ProFormUploadButton,
} from '@ant-design/pro-form'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownCircleOutlined,
  PlusCircleOutlined,
  RightCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { Button, Card, Col, Form, Popconfirm, Row, Space, Tag, Tooltip, message, notification } from 'antd'
import { cloneDeep } from 'lodash-es'
import { useRef, useState, useMemo } from 'react'
import ModelAndOrConfig from './ModelAndOrConfig'
import './uniformRule.scss'

const customLayout = {
  labelCol: { span: 2 },
  wrapperCol: { span: 24 },
}

const nestLayout = {
  wrapperCol: { span: 23 },
}

const colorList = ['#108ee9', '#87d068', '#f50']

const TEMPLATE_URL = '/static/入出参归一化模板.json'

const buildExpressionJson = () => ({
  conditions: [
    {
      alias: '',
      id: generateid(),
      logical: 'OR',
      conditions: [{
        id: generateid(),
        leftType: 'CUSTOM',
        leftValue: '',
        operator: '',
        rightValue: '',
      }],
    },
  ],
  logical: 'AND',
})

const parseExpressionJson = (raw) => {
  if (!raw) return ''
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return ''
  }
}

const getDefaultEndNode = (list) => {
  if (Array.isArray(list) && list.length > 0) {
    return list[list.length - 1]?.endNode || {}
  }
  return {}
}

function UniformRuleConfig(props) {
  const {
    masterFlowNo = '',
    mode = 'edit',
    operResult: initOperResult,
    onUniformFileChange,
    level = 1,
    name = 'uniformFlow',
    label = '归一化文件',
    initEnabled = true,
  } = props
  const actionRef = useRef()
  const [enabled, setEnabled] = useState(level === 1 ? initEnabled : true)

  // 监听模型入参，供归一化条件树左值选择使用
  const formInputs = Form.useWatch('inputs')
  const modelInputOptions = useMemo(() => {
    if (!Array.isArray(formInputs) || formInputs.length === 0) return null
    return formInputs
      .filter((item) => item?.key)
      .map((item) => ({
        label: item.key,
        value: item.key,
        dataType: item.dataType,
      }))
  }, [formInputs])

  const getRowUploadProps = (action, isDefault, endNode) => {
    // 根据 endNode 数据回显文件列表
    const defaultFileList = endNode?.uniformFileId
      ? [
        {
          uid: '-1',
          name: endNode.uniformFileName || '文件',
          status: 'done',
          fileId: endNode.uniformFileId,
          fileName: endNode.uniformFileName,
          fileVersion: endNode.uniformFileVersion,
        },
      ]
      : []

    return {
      name: 'uniformFile',
      action: getNSEFetchUrl('model-uniform-file/parse'),
      title: '添加文件',
      label: '',
      accept: '.json',
      key: endNode?.uniformFileId || 'empty',
      fieldProps: {
        maxCount: 1,
        withCredentials: true,
        listType: 'text',
        disabled: mode !== 'edit',
        defaultFileList: defaultFileList,
        onDownload: (file) => {
          return downloadNSEFFileWithUrl(
            `model-uniform-file/download?fileId=${file?.fileId || endNode?.uniformFileId}&fileName=${file?.name || endNode?.uniformFileName}`,
            file
          )
        },
        showUploadList: {
          showDownloadIcon: true,
          showRemoveIcon: mode === 'edit',
        },
        headers: {
          ...window.cusReqHeads,
        },
      },
      labelCol: { span: 0 },
      wrapperCol: { span: 24 },
      onChange(info) {
        if (info.file.status === 'done') {
          const res = info.file.response
          if (res.code === '0' && res.success) {
            info.file.fileId = res?.body?.fileId
            info.file.fileName = res?.body?.fileName
            info.file.response = undefined
            action?.setCurrentRowData({
              endNode: {
                name: generateid(),
                desc: '',
                uniformFileId: res?.body?.fileId,
                uniformFileName: res?.body?.fileName,
                uniformFileVersion: res?.body?.fileVersion ?? 0,
              },
            })
            if (isDefault) {
              onUniformFileChange?.({
                fileId: res?.body?.fileId,
                fileName: res?.body?.fileName,
                version: res?.body?.fileVersion,
              })
            }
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
          action?.setCurrentRowData({
            endNode: {
              name: '',
              desc: '',
              uniformFileId: '',
              uniformFileName: '',
              uniformFileVersion: 0,
            },
          })
          if (isDefault) {
            onUniformFileChange?.({ fileId: '', fileName: '', version: 0 })
          }
        }
      },
    }
  }

  const listContent = (
    <>
      {level === 1 && mode === 'edit' && (
        <div className="uniform-rule-box-actions">
          <Popconfirm
            title="删除后将清空归一化文件配置，确认删除？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => {
              setEnabled(false)
              onUniformFileChange?.({ fileId: '', fileName: '', version: 0 })
            }}
          >
            <DeleteOutlined style={{ fontSize: '14px', color: '#ff4d4f' }} />
          </Popconfirm>
        </div>
      )}
      <ProFormList
        {...customLayout}
        name={name}
        className="pro-form-list uniform-rule-list"
        label=""
        creatorButtonProps={false}
        min={1}
        actionRef={actionRef}
        copyIconProps={false}
        deleteIconProps={false}
        initialValue={
          level === 1
            ? [
              {
                desc: '默认执行文件',
                name: generateid(),
                type: 'END',
                collapsed: false,
                expressionJson: '',
                ruleNode: [],
                endNode: {
                  desc: '',
                  name: '',
                  uniformFileId: '',
                  uniformFileName: '',
                  uniformFileVersion: 0,
                },
              },
            ]
            : undefined
        }
        actionGuard={{
          beforeRemoveRow: async (index, count) => {
            return new Promise((resolve) => {
              if (index === count - 1) {
                message.error('这行不能删')
                resolve(false)
                return
              }
              setTimeout(() => resolve(true), 100)
            })
          },
        }}>
        {(f, index, action, count) => {
          const rowData = action?.getCurrentRowData() || {}
          const { name: rowName, collapsed, expressionJson, type, _diffType, endNode, ...rest } = rowData
          const logical = expressionJson?.logical
          const isDefault = count - 1 === index

          return (
            <Card
              style={{
                border: '1px solid #eee',
                marginBottom: '10px',
              }}
              bodyStyle={{ padding: '14px' }}>
              <Row>
                <div>
                  <Tag
                    color={colorList[level - 1]}
                    style={{
                      position: 'relative',
                      top: '5px',
                    }}>
                    {isDefault ? 'default' : index === 0 ? 'if' : 'else if'}
                  </Tag>
                </div>
                <Col span={6} style={{ minWidth: '320px' }}>
                  <ProFormText
                    name="desc"
                    label="规则名称"
                    disabled={mode !== 'edit'}
                    rules={[{ required: true, message: '不能为空' }]}
                  />
                </Col>
                <Col>
                  <Space
                    style={{
                      color: 'rgba(0, 0, 0, 0.6)',
                      marginLeft: '8px',
                    }}>
                    {mode === 'edit' && (
                      <>
                        <Tooltip title="新增一条">
                          <PlusCircleOutlined
                            style={{
                              fontSize: '18px',
                              marginTop: '8px',
                            }}
                            onClick={() => {
                              if (count >= 30) {
                                return message.error('最多只能有30条规则')
                              }
                              if (count - 1 === index) {
                                action.add?.(
                                  {
                                    desc: '',
                                    name: generateid(),
                                    type: 'END',
                                    collapsed: false,
                                    expressionJson: buildExpressionJson(),
                                    ruleNode: [],
                                    endNode: {
                                      desc: '',
                                      name: '',
                                      uniformFileId: '',
                                      uniformFileName: '',
                                      uniformFileVersion: 0,
                                    },
                                  },
                                  index
                                )
                              } else {
                                action.add?.(
                                  {
                                    desc: '',
                                    name: generateid(),
                                    type: 'END',
                                    collapsed: false,
                                    expressionJson: buildExpressionJson(),
                                    ruleNode: [],
                                    endNode: {
                                      desc: '',
                                      name: '',
                                      uniformFileId: '',
                                      uniformFileName: '',
                                      uniformFileVersion: 0,
                                    },
                                  },
                                  index + 1
                                )
                              }
                            }}
                          />
                        </Tooltip>
                        {count - 1 !== index && (
                          <>
                            <Tooltip title="上移一条">
                              <ArrowUpOutlined
                                style={{
                                  marginTop: '8px',
                                  fontSize: '18px',
                                }}
                                onClick={() => action.move?.(index, index - 1)}
                              />
                            </Tooltip>
                            <Tooltip title="下移一条">
                              <ArrowDownOutlined
                                style={{
                                  marginTop: '8px',
                                  fontSize: '18px',
                                }}
                                onClick={() => {
                                  if (index + 1 === count - 1) {
                                    message.error('这行不能下移')
                                    return
                                  }
                                  action.move?.(index, index + 1)
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="复制">
                              <CopyOutlined
                                style={{
                                  marginTop: '8px',
                                  fontSize: '18px',
                                }}
                                onClick={() => {
                                  if (count >= 30) {
                                    return message.error('最多只能有30条规则')
                                  }
                                  const cloneData = cloneDeep(rowData)
                                  cloneData.name = generateid()
                                  const expr = typeof cloneData.expressionJson === 'string'
                                    ? parseExpressionJson(cloneData.expressionJson)
                                    : cloneData.expressionJson
                                  expr?.conditions?.forEach((item) => {
                                    item.id = generateid()
                                  })
                                  cloneData.expressionJson = expr
                                  action.add?.({ ...cloneData }, index + 1)
                                }}
                              />
                            </Tooltip>
                            {/* 二层后面的删除必须有if default */}
                            {level === 1 ? (
                              <Tooltip title="删除">
                                <Popconfirm
                                  title="确认删除吗?"
                                  okText="确定"
                                  cancelText="取消"
                                  onConfirm={() => action.remove?.(index)}>
                                  <DeleteOutlined
                                    style={{
                                      marginTop: '8px',
                                      fontSize: '18px',
                                    }}
                                  />
                                </Popconfirm>
                              </Tooltip>
                            ) : (
                              count > 2 && (
                                <Tooltip title="删除">
                                  <Popconfirm
                                    title="确认删除吗?"
                                    okText="确定"
                                    cancelText="取消"
                                    onConfirm={() => action.remove?.(index)}>
                                    <DeleteOutlined
                                      style={{
                                        marginTop: '8px',
                                        fontSize: '18px',
                                      }}
                                    />
                                  </Popconfirm>
                                </Tooltip>
                              )
                            )}
                          </>
                        )}
                      </>
                    )}
                    {collapsed ? (
                      <RightCircleOutlined
                        style={{
                          marginTop: '8px',
                          fontSize: '18px',
                          marginRight: '18px',
                        }}
                        onClick={() => {
                          action.setCurrentRowData({
                            collapsed: !collapsed,
                          })
                        }}
                      />
                    ) : (
                      <DownCircleOutlined
                        style={{
                          marginTop: '8px',
                          fontSize: '18px',
                          marginRight: '18px',
                        }}
                        onClick={() => {
                          action.setCurrentRowData({
                            collapsed: !collapsed,
                          })
                        }}
                      />
                    )}
                  </Space>
                </Col>
              </Row>

              {/* 非默认块：且/或条件树（所有非默认块都显示） */}
              {count - 1 !== index && (
                <div
                  style={{
                    height: collapsed ? '0px' : 'auto',
                    overflow: 'hidden',
                    transition: 'height 0.3s',
                  }}>
                  <ModelAndOrConfig
                    masterFlowNo={masterFlowNo}
                    operResult={initOperResult}
                    mode={mode}
                    action={action}
                    logical={logical}
                    index={index}
                    modelInputOptions={modelInputOptions}
                  />
                </div>
              )}

              <Row
                style={{
                  height: collapsed ? '0px' : 'auto',
                  overflow: 'hidden',
                  paddingTop: '5px',
                  transition: 'height 0.3s',
                }}>
                {/* 类型选择器 */}
                <ProFormSelect
                  name="type"
                  style={{ width: '100px' }}
                  allowClear={false}
                  placeholder={'归一化'}
                  disabled={mode !== 'edit'}
                  onChange={(val) => {
                    if (val === 'END') {
                      action.setCurrentRowData({
                        type: 'END',
                        ruleNode: [],
                      })
                    } else {
                      action.setCurrentRowData({
                        type: 'RULE',
                        ruleNode: [
                          {
                            desc: '',
                            name: generateid(),
                            type: 'END',
                            collapsed: false,
                            expressionJson: buildExpressionJson(),
                            ruleNode: [],
                            endNode: {
                              desc: '',
                              name: '',
                              uniformFileId: '',
                              uniformFileName: '',
                              uniformFileVersion: 0,
                            },
                          },
                          {
                            desc: '默认执行文件',
                            name: generateid(),
                            type: 'END',
                            collapsed: false,
                            expressionJson: '',
                            ruleNode: [],
                            endNode: {
                              desc: '',
                              name: '',
                              uniformFileId: '',
                              uniformFileName: '',
                              uniformFileVersion: 0,
                            },
                          },
                        ],
                      })
                    }
                  }}
                  valueEnum={
                    level >= 3
                      ? {
                        END: '归一化',
                      }
                      : {
                        RULE: '规则',
                        END: '归一化',
                      }
                  }
                />
                {/* 根据类型显示不同内容 */}
                <ProFormDependency name={['type']}>
                  {({ type }) => {
                    if (type === 'RULE') {
                      return (
                        <Col span={24} offset={1} style={{ marginTop: '10px' }}>
                          <UniformRuleConfig
                            {...props}
                            onUniformFileChange={undefined}
                            name="ruleNode"
                            label=""
                            level={level + 1}
                            {...nestLayout}
                          />
                        </Col>
                      )
                    }
                    return null
                  }}
                </ProFormDependency>
                {/* 归一化类型：上传文件 */}
                <ProFormDependency name={['type']}>
                  {({ type }) => {
                    if (type === 'END' || !type) {
                      return (
                        <Col style={{ marginLeft: '16px' }}>
                          <ProFormUploadButton {...getRowUploadProps(action, isDefault, endNode)} />
                        </Col>
                      )
                    }
                    return null
                  }}
                </ProFormDependency>
                <ProFormText hidden name={['endNode', 'uniformFileId']} />
                <ProFormText hidden name={['endNode', 'uniformFileName']} />
              </Row>
            </Card>
          )
        }}
      </ProFormList>
    </>
  )

  return (
    <>
      {level === 1 ? (
        enabled ? (
          <Form.Item
            {...customLayout}
            label={label}
            className="uniform-rule-box-form-item"
          >
            <div className="uniform-rule-box">
              {listContent}
            </div>
          </Form.Item>
        ) : (
          mode === 'edit' && (
            <Form.Item {...customLayout} label={label}>
              <Button onClick={() => setEnabled(true)}>
                <UploadOutlined />
                <span style={{ marginLeft: 4 }}>添加文件</span>
              </Button>
            </Form.Item>
          )
        )
      ) : (
        listContent
      )}
    </>
  )
}

export default UniformRuleConfig
export { getDefaultEndNode, parseExpressionJson }
