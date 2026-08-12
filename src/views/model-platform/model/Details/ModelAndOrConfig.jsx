/**
 * 模型归一化专用 AND/OR 条件树组件
 * 左值从模型入参中选择（Select），不依赖属性特征树，不使用 leftType
 */
import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { Popconfirm, Space, Tooltip, Select, message, Button } from 'antd'
import { memo, useRef } from 'react'

import { generateid } from '@/components/AndOr/utility'
import {
  CopyOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import { cloneDeep } from 'lodash-es'
import '@/views/flow/indicator/Detail/AndOrConfig.scss'
import * as clogging from '@/utils/clogging'

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 24,
  },
}

function ModelAndOrConfig({
  modelInputOptions,
  masterFlowNo,
  action,
  logical,
  operResult: initOperResult,
  mode,
  ...props
}) {
  const sourceAction = action
  const actionRef = useRef()

  const operatorList = initOperResult?.list || []

  // 模型入参 key -> dataType 映射，用于运算符过滤
  const inputDataTypeMap = {}
  ;(modelInputOptions || []).forEach((item) => {
    inputDataTypeMap[item.value] = item.dataType
  })

  const filterOperator = (dataType) => {
    if (!dataType) return operatorList
    const lowerType = dataType.toLowerCase()
    return operatorList.filter((v) => v.dataTypes?.includes(lowerType)) || []
  }

  const handleSelectLeft = (v, rowIndex, rowAction) => {
    rowAction?.setCurrentRowData({
      leftValue: v,
      leftType: 'CUSTOM',
      operator: null,
      rightValue: '',
    })
  }

  const handleCopyInfo = (leftValue) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue)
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
      textarea.value = leftValue
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      message.success('复制成功')
    }
  }

  return (
    <>
      <div className="test-container">
        <div className="sa-share_index_relation_7k2LJF sc-filter-relation" style={{}}>
          <span className="sa-share_index_split_2XaMwN sc-filter-split"></span>
          <div className="sa-share_index_relationController_4pmi4J">
            <div
              className={logical === 'AND' ? 'share-option active' : 'share-option'}
              value="AND"
              title="AND"
              onClick={() => {
                const rowData = sourceAction?.getCurrentRowData()
                rowData.expressionJson.logical = 'AND'
                sourceAction?.setCurrentRowData(rowData)
              }}>
              且
            </div>
            <div
              className={logical === 'OR' ? 'share-option active' : 'share-option'}
              value="OR"
              title="OR"
              onClick={() => {
                const rowData = sourceAction?.getCurrentRowData()
                rowData.expressionJson.logical = 'OR'
                sourceAction?.setCurrentRowData(rowData)
              }}>
              或
            </div>
          </div>
        </div>
        <ProFormList
          name={['expressionJson', 'conditions']}
          {...customLayout}
          actionRef={actionRef}
          className="pro-form-list andor-form-list"
          creatorButtonProps={false}
          min={1}
          copyIconProps={false}
          actionGuard={{
            beforeRemoveRow: async (index, count) => {
              return new Promise((resolve) => {
                if (index === 0 && index === count - 1) {
                  message.error('这行不能删')
                  resolve(false)
                  return
                }
                setTimeout(() => resolve(true), 100)
              })
            },
          }}
          deleteIconProps={false}>
          {(f, index, action) => {
            return (
              <>
                <div className="test-container inner">
                  <div className="sa-share_index_relation_7k2LJF sc-filter-relation" style={{}}>
                    <span className="sa-share_index_split_2XaMwN sc-filter-split"></span>
                    <div className="sa-share_index_relationController_4pmi4J">
                      <div
                        title="AND"
                        className={logical === 'OR' ? 'share-option active' : 'share-option'}
                        onClick={() => {
                          const rowData = sourceAction?.getCurrentRowData()
                          rowData.expressionJson.logical = 'OR'
                          sourceAction?.setCurrentRowData(rowData)
                        }}>
                        且
                      </div>
                      <div
                        title="OR"
                        className={logical === 'AND' ? 'share-option active' : 'share-option'}
                        onClick={() => {
                          const rowData = sourceAction?.getCurrentRowData()
                          rowData.expressionJson.logical = 'AND'
                          sourceAction?.setCurrentRowData(rowData)
                        }}>
                        或
                      </div>
                    </div>
                  </div>
                  <ProFormList
                    name="conditions"
                    className="andor-conditions-list"
                    copyIconProps={false}
                    creatorButtonProps={false}
                    creatorRecord={{
                      op: '=',
                    }}
                    min={1}
                    deleteIconProps={false}
                    actionGuard={{
                      beforeRemoveRow: async (index, count) => {
                        return new Promise((resolve) => {
                          if (index === 0 && index === count - 1) {
                            message.error('这行不能删')
                            resolve(false)
                            return
                          }
                          setTimeout(() => resolve(true), 100)
                        })
                      },
                    }}>
                    {(f, index, action) => {
                      const { _diffType } = action?.getCurrentRowData()
                      return (
                        <div>
                          <div className={'mb-[10px] flex  diffcolor_' + _diffType}>
                            <div className="calculate__con_leftselect">
                              <ProForm.Item
                                name="leftValue"
                                rules={[{ required: true, message: '不能为空' }]}>
                                <Select
                                  style={{ width: '300px' }}
                                  placeholder="请选择模型入参"
                                  showSearch
                                  optionFilterProp="label"
                                  allowClear
                                  disabled={mode !== 'edit'}
                                  options={modelInputOptions}
                                  onChange={(val) =>
                                    handleSelectLeft(val, index, action)
                                  }
                                />
                              </ProForm.Item>
                              <ProFormDependency key="leftValue" name={['leftValue']}>
                                {({ leftValue }) => {
                                  return leftValue ? (
                                    <div className="calculate__con_leftselect-div">
                                      <Tooltip placement="top" title="复制信息">
                                        <Button
                                          icon={
                                            <FileTextOutlined className="calculate__con_leftselect-btn-icon" />
                                          }
                                          className="calculate__con_leftselect-btn"
                                          onClick={() => {
                                            handleCopyInfo(leftValue)
                                          }}></Button>
                                      </Tooltip>
                                    </div>
                                  ) : (
                                    <></>
                                  )
                                }}
                              </ProFormDependency>
                            </div>

                            <ProFormDependency name={['leftValue']}>
                              {({ leftValue }) => {
                                const dataType = inputDataTypeMap[leftValue]
                                const options = filterOperator(dataType).map((op) => ({
                                  label: op.name,
                                  value: op.code,
                                }))
                                return (
                                  <ProFormSelect
                                    name="operator"
                                    style={{ width: '100px' }}
                                    placeholder={'运算符'}
                                    disabled={mode !== 'edit'}
                                    rules={[{ required: true, message: '不能为空' }]}
                                    options={options}
                                  />
                                )
                              }}
                            </ProFormDependency>

                            {mode === 'view' && masterFlowNo && (
                              <ProFormText
                                name="runtimeValue"
                                disabled
                                style={{ width: '200px' }}
                                placeholder={'快照值'}
                              />
                            )}

                            <ProFormDependency key="remark" name={['operator']}>
                              {({ operator }) => {
                                const NOTSHOWRIGHTLIST = ['empty', 'notEmpty']
                                if (NOTSHOWRIGHTLIST.includes(operator)) {
                                  return null
                                }

                                return (
                                  <ProFormText
                                    style={{ width: '200px' }}
                                    placeholder={'右值'}
                                    disabled={mode !== 'edit'}
                                    rules={[{ required: true, message: '不能为空' }]}
                                    name="rightValue"
                                  />
                                )
                              }}
                            </ProFormDependency>

                            {mode === 'edit' && (
                              <Space
                                style={{
                                  color: 'rgba(0, 0, 0, 0.6)',
                                }}>
                                <Tooltip title="新增一条">
                                  <PlusCircleOutlined
                                    style={{
                                      marginLeft: '8px',
                                      marginTop: '-18px',
                                      fontSize: '18px',
                                      display: 'block',
                                    }}
                                    onClick={() => {
                                      action.add?.(
                                        {
                                          id: generateid(),
                                        },
                                        index + 1
                                      )
                                    }}
                                  />
                                </Tooltip>

                                <Tooltip title="复制">
                                  <CopyOutlined
                                    style={{
                                      marginTop: '-18px',
                                      fontSize: '18px',
                                      display: 'block',
                                    }}
                                    onClick={() => {
                                      const row = action?.getCurrentRowData()
                                      const key = generateid()
                                      action.add?.({ ...row, name: key, id: key }, index + 1)
                                    }}
                                  />
                                </Tooltip>
                                <Tooltip title="删除">
                                  <Popconfirm
                                    key="delete"
                                    title={`确认删除吗?`}
                                    okText="确定"
                                    cancelText="取消"
                                    onConfirm={async () => {
                                      action.remove?.(index)
                                    }}>
                                    <DeleteOutlined
                                      style={{
                                        marginTop: '-18px',
                                        display: 'block',
                                        fontSize: '18px',
                                      }}
                                    />
                                  </Popconfirm>
                                </Tooltip>
                              </Space>
                            )}
                          </div>
                        </div>
                      )
                    }}
                  </ProFormList>
                </div>
                <div className="andor-container" style={{ display: 'flex', alignItems: 'center' }}>
                  {mode === 'edit' && (
                    <Space
                      style={{
                        color: 'rgba(0, 0, 0, 0.6)',
                      }}>
                      <Tooltip title="新增一条">
                        <PlusCircleOutlined
                          style={{
                            marginLeft: '8px',
                            marginTop: '-14px',
                            fontSize: '18px',
                            display: 'block',
                          }}
                          onClick={() => {
                            const row = action?.getCurrentRowData()
                            action.add?.(
                              {
                                id: generateid(),
                                logical: row.logical,
                                conditions: [
                                  {
                                    id: generateid(),
                                  },
                                ],
                              },
                              index + 1
                            )
                          }}
                        />
                      </Tooltip>
                      <Tooltip title="复制">
                        <CopyOutlined
                          style={{
                            marginTop: '-14px',
                            fontSize: '18px',
                            display: 'block',
                          }}
                          onClick={() => {
                            const row = action?.getCurrentRowData()
                            const cloneData = cloneDeep(row)
                            cloneData.id = generateid()
                            cloneData?.conditions?.forEach((item) => {
                              item.id = generateid()
                            })
                            action.add?.({ ...cloneData }, index + 1)
                          }}
                        />
                      </Tooltip>
                      <Tooltip title="删除">
                        <Popconfirm
                          key="delete"
                          title={`确认删除吗?`}
                          okText="确定"
                          cancelText="取消"
                          onConfirm={async () => {
                            action.remove?.(index)
                          }}>
                          <DeleteOutlined
                            style={{
                              marginTop: '-14px',
                              fontSize: '18px',
                              display: 'block',
                            }}
                          />
                        </Popconfirm>
                      </Tooltip>
                    </Space>
                  )}
                </div>
              </>
            )
          }}
        </ProFormList>
      </div>
    </>
  )
}

export default memo(ModelAndOrConfig)
