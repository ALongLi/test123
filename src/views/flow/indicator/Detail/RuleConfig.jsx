import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { Button, Col, Popconfirm, Row, Space, Tag, Tooltip, message } from 'antd'
import { useRef, useState } from 'react'
import './index.scss'

import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownCircleOutlined,
  DownCircleTwoTone,
  MinusCircleOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  RightCircleOutlined,
  RightCircleTwoTone,
} from '@ant-design/icons'
import { Card } from 'antd'
import AndOrConfig from './AndOrConfig'
import AssignConfig from './AssignConfig'
import { generateid } from '@/components/AndOr/utility'
import { formatDomData, generateCloneId } from './transform'
import { useAsyncEffect } from 'ahooks'
import { getOperators } from '@/services/graph'
import { cloneDeep } from 'lodash-es'

const customLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 24,
  },
}
const nestLayout = {
  wrapperCol: {
    span: 23,
  },
}

Array.prototype.myForEach = async function (callback, thisArg) {
  for (let i = 0; i < this.length; i++) {
    await callback.call(thisArg, this[i], i, this)
  }
}

const colorList = ['#108ee9', '#87d068', '#f50']
export default function RuleConfig(props) {
  const {
    masterFlowNo,
    operResult,
    indicatorList,
    masterDecisionFlowNo,
    assignList,
    attrList,
    attrResult,
    level,
    formRef,
    key,
    mode,
    ...rest
  } = props
  // const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)

  const actionRef = useRef()
  // const [operResult, setOperResult] = useState([])

  // useAsyncEffect(async () => {
  //   const operResult = await getOperators()
  //   debugger
  //   setOperResult(operResult)
  // }, [])
  return (
    <>
      <ProFormList
        {...customLayout}
        name="ruleNode"
        className="pro-form-list"
        {...props}
        creatorButtonProps={false}
        min={1}
        key={key}
        actionRef={actionRef}
        copyIconProps={false}
        deleteIconProps={false}
        creatorRecord={{ name: '', id: generateid(), items: [{ desc: '', conditions: [] }] }}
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
        }}
        initialValue={[
          {
            desc: '默认执行规则',
            name: generateid(),
            type: 'ASSIGN',
            assignmentNode: {
              name: 'AS_' + generateid(),
              expression: [
                {
                  id: generateid(),
                  rightType: 'script',
                },
              ],
            },
          },
        ]}
        //
      >
        {(f, index, action, count) => {
          const { name, collapsed, expressionJson, assignmentNode, ...rest } =
            action.getCurrentRowData()
          const logical = expressionJson?.logical
          debugger
          console.log(`第${index}行数据`, action.getCurrentRowData())
          return (
            <Card
              style={{
                border: props.hilightNodes?.includes(name) ? '1px solid #f50' : '1px solid #ccc',
                marginBottom: '10px',
              }}>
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
                <Col span={6}>
                  <ProFormText
                    name="desc"
                    label="规则名称"
                    disabled={mode !== 'edit'}
                    rules={[{ required: true, message: '不能为空' }]}
                  />
                </Col>
                <Col span={12}>
                  <Space
                    style={{
                      color: 'rgba(0, 0, 0, 0.6)',
                    }}>
                    <Tooltip title="新增一条">
                      <PlusCircleOutlined
                        style={{
                          marginLeft: '8px',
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
                                type: 'ASSIGN',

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
                                assignmentNode: {
                                  name: 'AS_' + generateid(),
                                  expression: [
                                    {
                                      id: generateid(),
                                      rightType: 'script',
                                    },
                                  ],
                                },
                              },
                              index
                            )
                          } else {
                            action.add?.(
                              {
                                desc: '',
                                name: generateid(),
                                type: 'ASSIGN',
                                assignmentNode: {
                                  name: 'AS_' + generateid(),
                                  expression: [
                                    {
                                      id: generateid(),
                                      rightType: 'script',
                                    },
                                  ],
                                },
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

                        {/* 二层后面的删除必须有if default */}

                        {level == 1 ? (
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
                        ) : (
                          count > 2 && (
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
                          )
                        )}
                      </>
                    )}
                    {/* <Button
                      type="dashed"
                      onClick={() => {
                        const row = actionRef.current?.getList()
                        console.log(row)
                        // const { rootNode: ruleNode, exprList } = formatDomData(row)
                        console.log(row)
                      }}>
                      获取所有数据
                    </Button> */}

                    {collapsed ? (
                      <Tooltip title="展开">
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
                      </Tooltip>
                    ) : (
                      <Tooltip title="收起">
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
                      </Tooltip>
                    )}
                    {/* <Button
                      type="primary"
                      onClick={() => {
                        action.setCurrentRowData({
                          collapsed: !collapsed,
                        })
                      }}>
                      {collapsed ? '展开' : '收起'}
                      {collapsed ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                    </Button> */}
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
                  />
                </div>
              )}

              <Row
                style={{
                  height: collapsed ? '0px' : 'auto',
                  overflow: 'hidden',

                  transition: 'height 0.3s',
                }}>
                {/* <Col span={3}> */}
                <ProFormSelect
                  name="type"
                  // {...customLayout}
                  style={{ width: '100px' }}
                  allowClear={false}
                  placeholder={'赋值'}
                  disabled={mode !== 'edit'}
                  onChange={(val) => {
                    if (val === 'ASSIGN') {
                      action.setCurrentRowData({
                        assignmentNode: {
                          name: 'AS_' + generateid(),
                          expression: [
                            {
                              id: generateid(),
                              rightType: 'script',
                            },
                          ],
                        },
                      })
                    } else {
                      action.setCurrentRowData({
                        ruleNode: [
                          {
                            desc: '',
                            name: generateid(),
                            type: 'ASSIGN',
                            assignmentNode: {
                              name: 'AS_' + generateid(),
                              expression: [
                                {
                                  id: generateid(),
                                  rightType: 'script',
                                },
                              ],
                            },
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
                          },
                          {
                            desc: '默认执行规则',
                            name: generateid(),
                            type: 'ASSIGN',
                            assignmentNode: {
                              name: 'AS_' + generateid(),
                              expression: [
                                {
                                  id: generateid(),
                                  rightType: 'script',
                                },
                              ],
                            },
                          },
                        ],
                      })
                    }
                    // const values = formRef.current.getFieldsValue()
                    // debugger
                    // formRef.current.setFieldsValue({ ...values })
                    // if (val === 'assignment') {
                    //   action.setCurrentRowData({
                    //     ruleNode: '',
                    //   })
                    // } else {
                    //   action.setCurrentRowData({
                    //     ruleNode: {
                    //       assignList: '',
                    //       name: '',
                    //       id: generateid(),
                    //       type: 'rule',
                    //       expressionJson: {
                    //         conditions: [{ desc: '', conditions: [{}] }],
                    //         logical: 'and',
                    //       },
                    //     },
                    //   })
                    // }
                  }}
                  valueEnum={
                    level >= 3
                      ? {
                          ASSIGN: '赋值',
                        }
                      : {
                          RULE: '规则',
                          ASSIGN: '赋值',
                        }
                  }
                />
                {/* </Col> */}
                <ProFormDependency key="remark" name={['type']}>
                  {({ type }) => {
                    if (type === 'RULE') {
                      return (
                        <>
                          <Col span={24} offset={1}>
                            <RuleConfig
                              {...props}
                              label=""
                              mode={mode}
                              // key={generateid()}
                              {...nestLayout}
                              type={type}
                              level={level + 1}
                            />
                          </Col>
                        </>
                      )
                    }
                    return (
                      <Col
                        span={20}
                        className="assign_container"
                        style={{
                          border: props.hilightNodes?.includes(assignmentNode?.name)
                            ? '1px solid #f50'
                            : 'none',
                          marginLeft: '10px',
                        }}>
                        <ProForm.Item
                          name={['assignmentNode', 'expression']}
                          rules={[
                            {
                              validator: (_, value) => {
                                let isCheck = true
                                if (value?.length === 0 || value === undefined) {
                                  return Promise.reject(new Error('赋值条件至少有一项'))
                                }
                                if (value) {
                                  value.forEach((item) => {
                                    const { rightType, rightValue } = item
                                    if (rightType == 'decision_table') {
                                      if (!rightValue.inputs) {
                                        isCheck = false
                                        return
                                      }
                                      const paramsValue = rightValue.inputs.filter(
                                        (item) => item.valueCode
                                      )
                                      // 决策表
                                      if (
                                        !rightValue.output ||
                                        paramsValue.length != rightValue.inputs.length
                                      ) {
                                        // 决策表没有输出参数，入参没全部填值
                                        isCheck = false
                                        return
                                      }
                                    } else {
                                      if (!item.leftValue || !item.rightType || !item.rightValue) {
                                        isCheck = false
                                        return
                                      }
                                    }
                                  })
                                }
                                if (!isCheck) {
                                  return Promise.reject(new Error('请检查赋值条件是否正确'))
                                }
                                return Promise.resolve()
                                // : Promise.reject(new Error('Should accept agreement'))
                              },
                            },
                          ]}>
                          <AssignConfig
                            attrList={attrList}
                            originAssignList={assignList}
                            // {...customLayout}
                            mode={mode}
                            indicatorList={indicatorList}
                            masterDecisionFlowNo={masterDecisionFlowNo}
                            style={{ width: '100px' }}
                            placeholder={'规则配置'}
                            fieldProps={{
                              options: [],
                              fieldNames: { label: 'name', value: 'value' },
                            }}
                          />
                        </ProForm.Item>
                      </Col>
                    )
                  }}
                </ProFormDependency>
              </Row>
            </Card>
          )
        }}
      </ProFormList>
    </>
  )
}
