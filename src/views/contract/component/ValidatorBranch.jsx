import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { Button, Col, Form, Popconfirm, Row, Select, Space, Tag, Tooltip, message,Input } from 'antd'
import { useRef, useState,useEffect } from 'react'
import './ValidatorBranch.scss'

import { generateid } from '@/components/AndOr/utility'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CopyOutlined,
  DeleteOutlined, 
  DownCircleOutlined,
  PlusCircleOutlined,
  RightCircleOutlined,
} from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { Card } from 'antd'
import { cloneDeep } from 'lodash-es'
import AndOrConfig from '@/components/RuleConfig/AndOrConfig'
import AssignConfig from '@/components/RuleConfig/AssignConfig'
import { generateCloneId } from '@/components/RuleConfig/transform'
import ValidatorInput from './ValidatorInput'

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 24,
  },
}


Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}

const colorList = ['#108ee9', '#87d068', '#f50']
const DEFAULT_RULE_BORDER = '1px solid #eee'
const HIGHLIGHT_BORDER_OUTER = '1px solid #fe941b'
const HIGHLIGHT_BORDER_INNER = '1px solid #f50'

function getHighlightBorder(level, isHighlighted) {
  if (!isHighlighted) return DEFAULT_RULE_BORDER
  return level === 1 ? HIGHLIGHT_BORDER_OUTER : HIGHLIGHT_BORDER_INNER
}

/** 分支行是否允许删除：default 行仅剩它自己时才能删；if 行一级永远可删，更深层要保留至少一个 if + 一个 default */
function canDeleteBranchRow(index, count, level) {
  const isDefaultRow = index === count - 1   //是否default节点true是
  if (!isDefaultRow) {
    if (level === 1) return true
    return count > 2
  }
  return count === 1
}

/** 按节点 name，或按条件 id 匹配 decisionNode 的 conditionResult */
function resolveConditionResult(name, expressionJson, nodeConditionMap = {}) {
  if (name && nodeConditionMap[name]) {
    return nodeConditionMap[name]
  }
  const conditionIds = new Set()
  expressionJson?.conditions?.forEach((group) => {
    group?.conditions?.forEach((item) => {
      if (item?.id) conditionIds.add(item.id)
    })
  })
  if (!conditionIds.size) return null
  return (
    Object.values(nodeConditionMap).find((result) =>
      Object.keys(result?.conditionResults || {}).some((id) => conditionIds.has(id))
    ) || null
  )
}

export default function RuleConfig(props) {
  const {
    operResult,
    masterDecisionFlowNo,
    attrList,
    attrResult,
    level,
    formRef,
    key,
    mode,
    hilightNodes = [],
    highlightID = {},
    nodeConditionMap = {},
    showRuntimeValue = false,
    ruleNodeName = 'ruleNode',
    validateBranches = [],
    validatorList = [],
    epNo,
    configNo,
    validateType,
    parentPath,
    draftFields = [],
  } = props

  const actionRef = useRef()
  // 独立的 Form 实例，避免与 EditTableScene 表格行编辑共用的 tableForm 冲突
  // （ValidatorBranch 渲染在 EditableProTable 单元格内，若复用外层 Form 上下文，
  // 这里任意字段的变化都会被 pro-table 误判为某一行的数据变化，污染 dataSource）
  const [branchForm] = Form.useForm()

  return (
    <ProForm
      form={branchForm}
      component={false}
      submitter={false}
      // branchForm 是独立表单实例，分支/条件的新增、删除、上移、下移、复制以及字段编辑
      // 只会更新它自己，不会进入外层 EditableProTable。这里统一回传给 EditTableScene，
      // 否则保存时提交的仍是旧 validateBranches。
      // 注意：setCurrentRowData 走的是 setFieldsValue（external），不会触发该回调，
      // 因此校验器类型/ValidatorInput 的 onChange 里仍显式同步。
      onValuesChange={() => {
        props.onChange?.(branchForm.getFieldValue('validateBranches') || [])
      }}>
      <ProFormList
        {...customLayout}
        name={'validateBranches'}
        className="pro-form-list ruleconfig_contract"
        creatorButtonProps={false}
        min={1}
        key={key}
        actionRef={actionRef}
        copyIconProps={false}
        deleteIconProps={false}
        actionGuard={{
          beforeRemoveRow: async (index, count) => {
            return new Promise((resolve) => {
              if (index === count - 1 && count > 1) {
                message.error('这行不能删')
                resolve(false)
                return
              }
              setTimeout(() => resolve(true), 100)
            })
          },
        }}
        initialValue={validateBranches?.length ? validateBranches : []}
        //
      >
        {(f, index, action, count) => {
          console.log(`第${index}行数据`, action.getCurrentRowData())
          const { name, collapsed, expressionJson, assignmentNode, _diffType, ...rest } =
            action.getCurrentRowData()
          const logical = expressionJson?.logical
          const conditionResult = resolveConditionResult(name, expressionJson, nodeConditionMap)
          const hasExecCondition = expressionJson?.conditions?.some((group) =>
            group?.conditions?.some((item) => highlightID?.[item?.id] !== undefined)
          )
          const isPathHighlighted = hilightNodes?.includes(name) || hasExecCondition
          // 校验器类型只有「有校验器 / 无固定格式」两种；
          // 历史数据可能是 ENUM/FORMAT 或未设置，统一按「有校验器」回显（默认选中）
          const displayValidateMode = rest.validateMode === 'NONE' ? 'NONE' : 'EXIST'
          return (
            <Card
              style={{
                border: getHighlightBorder(level, isPathHighlighted),
                marginBottom: '10px',
                paddingBottom:"10px"
              }}
              className={'diffcolor_' + _diffType}>
              <Row>
                <div>
                  <Tag
                    color={colorList[level - 1]}
                    style={{
                      position: 'relative',
                      top: '5px',
                    }}>
                    {count - 1 == index ? 'default' : index == 0 ? 'if' : 'else if'}
                  </Tag>
                </div>

                {/* <Button type="primary"></Button> */}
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
                              // const row = actionRef.current?.getList()
                              // console.log(row)
                              if (count >= 30) {
                                return message.error('最多只能有30条规则')
                              }
                              if (count - 1 == index) {
                                // 最后一行操作
                                action.add?.(
                                  {
                                    desc: '',
                                    name: generateid(),
                                    branchType: 'IF',

                                    expressionJson: {
                                      conditions: [
                                        {
                                          alias: '',
                                          id: generateid(),
                                          logical: 'OR',
                                          conditions: [{ id: generateid() }],
                                        },
                                      ],
                                      logical: 'AND',
                                    },
                                    validateMode:"EXIST",
                                    validatorConfigList: []
                                  },
                                  index
                                )
                              } else {
                                action.add?.(
                                  {
                                    desc: '',
                                    name: generateid(),
                                    branchType: 'IF',
                                    expressionJson: {
                                      conditions: [
                                        {
                                          alias: '',
                                          id: generateid(),
                                          logical: 'OR',
                                          conditions: [
                                            {
                                              id: generateid(),
                                            },
                                          ],
                                        },
                                      ],
                                      logical: 'AND',
                                    },
                                    validateMode:"EXIST",
                                    validatorConfigList: []
                                  },
                                  index + 1
                                )
                              }
                            }}
                          />
                        </Tooltip>
                        {count - 1 != index && (
                          <>
                            <Tooltip title="上移一条">
                              <ArrowUpOutlined
                                style={{
                                  marginTop: '8px',
                                  fontSize: '18px',
                                }}
                                onClick={() => {
                                  action.move?.(index, index - 1)
                                }}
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
                                  const row = action?.getCurrentRowData()
                                  const cloneData = cloneDeep(row)
                                  generateCloneId(cloneData)
                                  action.add?.({ ...cloneData }, index + 1)
                                }}
                              />
                            </Tooltip>
                          </>
                        )}

                        {/* 二层后面的删除必须有if default；default 只有在没有 if 分支（count===1）时才能删 */}
                        {canDeleteBranchRow(index, count, level) && (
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
                                  marginTop: '8px',
                                  fontSize: '18px',
                                }}
                              />
                            </Popconfirm>
                          </Tooltip>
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

              {count - 1 != index && (
                <div
                  style={{
                    height: collapsed ? '0px' : 'auto',
                    overflow: 'hidden',

                    transition: 'height 0.3s',
                  }}>
                  <AndOrConfig
                    masterFlowNo={masterDecisionFlowNo}
                    operResult={operResult}
                    mode={mode}
                    attrList={attrList}
                    attrResult={attrResult}
                    action={action}
                    logical={logical}
                    index={index}
                    highlightID={highlightID}
                    epNo={epNo}
                    configNo={configNo}
                    validateType={validateType}
                    showRuntimeValue={showRuntimeValue}
                  />
                </div>
              )}
              <div
                style={{
                  height: collapsed ? '0px' : 'auto',
                  overflow: 'hidden',
                  paddingTop: '10px',
                  transition: 'height 0.3s',
                }}>
                校验器类型:    <Select
                  style={{ width: 120, marginBottom: '20px' }}
                  value={displayValidateMode}
                  disabled={mode !== 'edit'}
                  onChange={(newValidateMode) => {
                    if(newValidateMode=='NONE'){
                      action?.setCurrentRowData({ validateMode: newValidateMode,validatorConfigList: [] })
                    }else{
                      action?.setCurrentRowData({ validateMode: newValidateMode,validatorConfigList: [{"configN":"",constantParams:[],expressionParams:[]}] })
                    }
                    // 同步回传完整的 validateBranches 列表给 EditTableScene，用于落盘
                    props.onChange?.(actionRef.current?.getList() || [])
                  }}
                  options={[
                    { value: 'EXIST', label: '有校验器' },
                    { value: 'NONE', label: '无固定格式' },
                  ]}
                />
                {displayValidateMode === 'NONE' ? (
                  <div className="xiaoyan_desc">该分支不做格式校验</div>
                ) : (
                  <ValidatorInput
                    value={(rest.validatorConfigList || []).map((item, i) => ({
                      id: i,
                      configNo: item?.configNo,
                    }))}
                    validatorConfigList={rest.validatorConfigList || []}
                    // 传全量校验器，不再按 validateMode 过滤
                    validatorList={validatorList || []}
                    // 默认「有校验器」时自动带一个校验器，无需手动添加
                    autoCreateDefault
                    // 最多两个校验器
                    maxCount={2}
                    readOnly={mode !== 'edit'}
                    epNo={epNo}
                    validateType={validateType}
                    parentPath={parentPath}
                    draftFields={draftFields}
                    onChange={(newValidate, newConfigList) => {
                      action?.setCurrentRowData({
                        validatorConfigList: newConfigList,
                        // 清空后回退「无固定格式」，否则统一存为「有校验器」
                        validateMode: newConfigList?.length ? 'EXIST' : 'NONE',
                      })
                      // 同步回传完整的 validateBranches 列表给 EditTableScene，用于落盘
                      props.onChange?.(actionRef.current?.getList() || [])
                    }}
                  />
                )}
              </div>
            </Card>
          )
        }}
      </ProFormList>
      {mode === 'edit' && (
        <ProFormDependency name={['validateBranches']}>
          {({ validateBranches: currentBranches }) => {
            if (currentBranches?.length) return null
            return (
              <Button
                type="dashed"
                block
                style={{width:"50%"}}
                onClick={() => {
                  actionRef.current?.add?.({
                    desc: '默认执行规则',
                    name: generateid(),
                    branchType: 'DEFAULT',
                    validateMode: 'EXIST',
                    validatorConfigList: [],
                  })
                }}>
                + 添加条件
              </Button>
            )
          }}
        </ProFormDependency>
      )}
    </ProForm>
  )
}
