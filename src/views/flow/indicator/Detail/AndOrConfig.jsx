import ProForm, {
  ProFormDependency,
  ProFormList,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form'
import { getCookie } from '@ctrip/nfes-util'
import { Popconfirm, Space, Tooltip, TreeSelect, message, Button } from 'antd'
import { memo, useRef, useState } from 'react'

import { generateid } from '@/components/AndOr/utility'
import { findItem } from '@/components/AndOrBus/components/Cascade'
import { getAttrFeature, getOperators } from '@/services/graph'
import { getAuthDomainKey } from '@/utils'
import {
  CopyOutlined,
  DeleteOutlined,
  PlusCircleOutlined,
  FileTextOutlined,
  EyeTwoTone,
} from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { TreeNode } from 'antd/lib/tree-select'
import { cloneDeep } from 'lodash-es'
import './AndOrConfig.scss'
import * as clogging from '@/utils/clogging'
import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'
import { getAttrFeatureV2 } from '@/services/graph/andOrNew'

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

const debounce = (func, wait) => {
  let timeout
  return function (...args) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const context = this
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      func.apply(context, args)
    }, wait)
  }
}
/**
 * 规则组件优化：支持使用中文搜索
 * 规则组件优 名称、描述、数据类型展示在一行，且不同颜色区分
 * @param param
 * @returns
 */
const COLOR_ARR = [
  {
    color: '#000000',
    // fontWeight: '900',
  },
  {
    color: '#8c8c8c',
    // fontWeight: '700',
  },
  {
    color: '#8c8c8c',
  },
]
function renderNode(param) {
  const arr = param?.replace(/\)/g, '')?.split('(')
  const node = Array.isArray(arr)
    ? arr?.map((item, i) => (
        <span key={i} style={COLOR_ARR[i]}>
          {i > 0 ? `(${item})` : item}
        </span>
      ))
    : param
  return (
    <p key={param} style={{ margin: '0', wordBreak: 'break-all', wordWrap: 'break-word' }}>
      {node}
    </p>
  )
}
function renderFeature(param) {
  return param.children.map((item) => {
    if (item.type === 'root') {
      //是一个根节点，还要再循环下chileren
      return (
        <TreeNode
          key={item.code}
          selectable={false}
          value={item.code}
          title={<b style={{ color: '#003DD8' }}>{item.title}</b>}>
          {item.children.map((childItem) => {
            if (childItem.type == 'root') {
              return (
                <TreeNode
                  key={childItem.code}
                  selectable={false}
                  value={childItem.code}
                  title={<b style={{ color: '#003DD8' }}>{childItem.title}</b>}>
                  {childItem.children.map((threeItem) => {
                    if (threeItem.type == 'root') {
                      return (
                        <TreeNode
                          key={threeItem.code}
                          selectable={false}
                          value={threeItem.code}
                          title={<b style={{ color: '#003DD8' }}>{threeItem.title}</b>}>
                          {threeItem.children.map((last) => {
                            return (
                              <TreeNode
                                key={last.code}
                                value={last.code}
                                title={renderNode(last.title)}
                              />
                            )
                          })}
                        </TreeNode>
                      )
                    } else if (threeItem.type == 'node') {
                      return (
                        <TreeNode
                          key={threeItem.code}
                          value={threeItem.code}
                          title={renderNode(threeItem.title)}
                        />
                      )
                    }
                  })}
                </TreeNode>
              )
            } else if (childItem.type == 'node') {
              return (
                <TreeNode
                  key={childItem.code}
                  value={childItem.code}
                  title={renderNode(childItem.title)}
                />
              )
            }
          })}
        </TreeNode>
      )
    } else if (item.type == 'node') {
      //是一个元素节点
      return <TreeNode key={item.code} value={item.code} title={renderNode(item.title)} />
    }
  })
}
function renderAttr(param) {
  return param.children.map((item) => {
    return <TreeNode key={item.code} value={item.code} title={renderNode(item.title)} />
  })
}

function filterTreeNode(inputValue, treeNode) {
  // console.log(inputValue, treeNode)
  if (
    treeNode?.title?.props?.children?.indexOf(inputValue) > -1 ||
    treeNode?.key?.indexOf(inputValue) > -1 ||
    treeNode?.title?.key?.indexOf(inputValue) > -1
  ) {
    return true
  }
  if (treeNode?.children?.length > 0) {
    for (let i = 0; i < treeNode.children.length; i++) {
      return treeNode.children[i]?.title?.key?.indexOf(inputValue) > -1
    }
  }
}
export function renderTreeNode(attrFeature) {
  return attrFeature.map((item) => {
    return (
      <TreeNode
        key={item.code}
        selectable={false}
        value={item.code}
        title={
          <b style={{ color: '#003DD8' }}>{`${item.title}${
            item.shared == true ? '(共享)' : ''
          }`}</b>
        }>
        {item.name === 'prop' ? renderAttr(item) : renderFeature(item)}
      </TreeNode>
    )
  })
}
function AndOrConfig({
  attrList,
  masterFlowNo,
  action,
  logical,
  operResult: initoperResult,
  attrResult: initAttrResult,
  mode,
  highlightID = {},
  showRuntimeValue = false,
  ...props
}) {
  // const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const sourceAction = action
  const [operResult, setOperResult] = useState(() => initoperResult)
  const [attrResult, setAttrResult] = useState({
    list: initAttrResult?.list,
    map: initAttrResult?.map,
  })
  const [treeData, setTreeData] = useState([])
  const actionRef = useRef()

  const filterOperator = (dataType) => {
    if (mode == 'diff') return operResult?.list || []
    const operatorList =
      operResult?.list?.filter((v) => {
        const { dataTypes } = v
        return dataTypes.includes(dataType)
      }) || []
    return operatorList
  }
  // useAsyncEffect(async () => {
  //   if (!operResult) {
  //     const operResult = await getOperators()
  //     setOperResult(operResult)
  //   }
  // }, [])

  useAsyncEffect(async () => {
    console.log('initoperResult', initoperResult)
    if (Array.isArray(initoperResult) && initoperResult.length == 0) {
      const operResult = await getOperators()
      setOperResult(operResult)
    }
  }, [])

  useAsyncEffect(async () => {
    let attrResult = { map: {}, list: [] }
    if (initAttrResult && Object.keys(initAttrResult).length > 0) {
      //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
      attrResult = initAttrResult
    } else {
      attrResult = await getAttrFeatureV2({
        masterDecisionFlowNo: masterFlowNo,
        replaceConfigMark: false,
      })
    }
    setAttrResult(attrResult)

    setTreeData([])
  }, [initAttrResult])

  const initTreeData = (treeSelectData) => {
    //初始填充时取公共和当前风险域中各十条记录， 不然全量数据填充到下拉框页面都卡住了
    try {
      const authDomainKey = getAuthDomainKey({})
      const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code
      const data = treeSelectData
        .filter((item) => {
          return ['common', workDomain].includes(item.code)
        })
        .map((item) => {
          return {
            ...item,
            children: item.children.slice(0, 10),
          }
        })
      return data
    } catch (e) {
      clogging.custom({
        type: 'error',
        title: 'and|or初始左值特征时出错',
        message: e.message,
      })
      console.log('and|or初始左值特征时出错', e)
      return treeSelectData
    }
  }
  const handleSearch = async (v) => {
    if (v.length >= 3) {
      const attrRes = await getAttrFeature({
        masterDecisionFlowNo: masterFlowNo,
        queryText: v,
      })
      setTreeData(attrRes?.list || [])
    } else if (v == '') {
      //删除完搜索内容后，用初始值填充
      setTreeData(attrResult?.list || [])
    }
  }

  const handleSelectLeft = (v, rowIndex, action) => {
    // findItem
    const { dataType, ruleType } = findItem(v, attrList) || {}
    // rowData.valueCode = v
    // ;(rowData.valueType = ruleType), (rowData.valueDataType = dataType)
    // // console.log({ currentNode })
    // actionRef.current
    action?.setCurrentRowData({
      leftValue: v,
      leftType: ruleType,
      valueDataType: dataType,
    })
    // setCurrentNode(currentNode)
    // const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    // let isEqualBegin = false
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    // setCurrentNode(tmpCurrent)

    // changeNodeData(id, { 'leftValue': v, "leftType": ruleType, 'operator': null, 'rightValue': "" });
    // this.setState({ operatorList: this.filterOperator(dataType), showRight: true });
  }

  const handleCopyInfo = (leftValue) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue) //https下才能用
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
  const toDetailForType = (rowValue) => {
    let { leftValue = '', leftType } = rowValue || {}
    leftValue = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue
    switch (leftType) {
      case 'feature':
        window.open(`/feature-manage/feature/detailsView?ruleNo=${leftValue}`)
        break
      case 'attr':
        window.open(`/cp-manager/attribute?ruleNo=${leftValue}`)
        break
      case 'indicator':
        window.open(`/flow/deciFlow/detailsView?ruleNo=${masterFlowNo}`)
        break
    }
  }

  return (
    <>
      <div className="test-container">
        <div className="sa-share_index_relation_7k2LJF sc-filter-relation" style={{}}>
          <span className="sa-share_index_split_2XaMwN sc-filter-split"></span>
          <div className="sa-share_index_relationController_4pmi4J">
            {/* <ProForm.Item name={['expressionJson', 'logical']}>
              <AndOrSwitch
                onSwitchChange={(v) => {
                  setAndOrValue(v)
                  action?.setCurrentRowData({
                    logical: v,
                  })
                }}
              />
            </ProForm.Item> */}
            <div
              className={logical === 'AND' ? 'share-option active' : 'share-option'}
              value="AND"
              title="AND"
              onClick={() => {
                //   setAndOrValue('and')
                //   value.logical = 'and'
                //   JSON.stringify(value)
                //   JSON.parse(JSON.stringify(value))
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
                //   setAndOrValue('or')
                const rowData = sourceAction?.getCurrentRowData()
                rowData.expressionJson.logical = 'OR'
                sourceAction?.setCurrentRowData(rowData)
              }}>
              或
            </div>
          </div>
        </div>
        <ProFormList
          // name="conditions"
          name={['expressionJson', 'conditions']}
          {...customLayout}
          actionRef={actionRef}
          className="pro-form-list andor-form-list"
          creatorButtonProps={false}
          min={1}
          copyIconProps={false}
          actionGuard={{
            // beforeAddRow: async (defaultValue, insertIndex) => {
            //   return new Promise((resolve) => {
            //     console.log(defaultValue, insertIndex)
            //     setTimeout(() => resolve(true), 1000)
            //   })
            // },
            beforeRemoveRow: async (index, count) => {
              return new Promise((resolve) => {
                if (index == 0 && index === count - 1) {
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
                      {/* <ProForm.Item name="logical">
                        <AndOrSwitch />
                      </ProForm.Item> */}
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
                    // initialValue={[]}
                    className="andor-conditions-list"
                    copyIconProps={false}
                    creatorButtonProps={false}
                    creatorRecord={{
                      op: '=',
                    }}
                    min={1}
                    deleteIconProps={false}
                    actionGuard={{
                      // beforeAddRow: async (defaultValue, insertIndex) => {
                      //   return new Promise((resolve) => {
                      //     console.log(defaultValue, insertIndex)
                      //     setTimeout(() => resolve(true), 1000)
                      //   })
                      // },
                      beforeRemoveRow: async (index, count) => {
                        return new Promise((resolve) => {
                          if (index == 0 && index === count - 1) {
                            message.error('这行不能删')
                            resolve(false)
                            return
                          }
                          setTimeout(() => resolve(true), 100)
                        })
                      },
                    }}
                    // itemRender={({ listDom, action }) => {
                    //   return <div className="cus-container">{listDom}</div>
                    // }}
                  >
                    {(f, index, action, count) => {
                      // console.log(f, index, action, count)
                      const rowData = action?.getCurrentRowData() || {}
                      const { _diffType, id } = rowData
                      const execResult = highlightID?.[id]
                      let execStyle = {}
                      if (execResult === true) {
                        execStyle = {
                          border: '1px solid #09aa00',
                          borderRadius: 4,
                          padding: '8px 8px 0',
                          marginBottom: 8,
                        }
                      } else if (execResult === false) {
                        execStyle = {
                          border: '1px solid #cf1322',
                          borderRadius: 4,
                          padding: '8px 8px 0',
                          marginBottom: 8,
                        }
                      }
                      return (
                        <div style={execStyle}>
                          <div className={'mb-[10px] flex  diffcolor_' + _diffType}>
                            <div className="calculate__con_leftselect">
                              <ProForm.Item
                                name="leftValue"
                                rules={[{ required: true, message: '不能为空' }]}>
                                {/* <TreeSelect
                                  style={{
                                    width: '300px',
                                    backgroundColor: 'pink',
                                    position: 'relative',
                                  }}
                                  placeholder="请选择左值(特征、属性、指标)"
                                  // onBlur={this.handleSelectLeftBlur}
                                  // onFocus={this.handleSelectLeftFocus}
                                  // onChange={handleSelectLeft}
                                  onChange={(val) => handleSelectLeft(val, index, action)}
                                  onSearch={debounce(handleSearch, 1000)}
                                  // value={leftV alue}
                                  showSearch
                                  dropdownStyle={{ maxHeight: 600, overflow: 'auto' }}
                                  allowClear
                                  disabled={mode != 'edit'}
                                  // treeNodeFilterProp="title"
                                  filterTreeNode={filterTreeNode}
                                  treeDefaultExpandAll>
                                  {renderTreeNode(treeData)}
                                </TreeSelect> */}
                                <AttrFeatTreeSelect
                                  style={{
                                    width: '300px',
                                    backgroundColor: 'pink',
                                    position: 'relative',
                                  }}
                                  masterDecisionFlowNo={masterFlowNo}
                                  placeholder="请选择左值(特征、属性、指标)"
                                  onChange={(val) => handleSelectLeft(val, index, action)}
                                  allowClear
                                  disabled={mode != 'edit'}
                                />
                              </ProForm.Item>
                              <ProFormDependency key="leftValue" name={['leftValue']}>
                                {({ leftValue }) => {
                                  return leftValue ? (
                                    <div className="calculate__con_leftselect-div">
                                      <Tooltip placement="top" title="查看">
                                        <Button
                                          icon={
                                            <EyeTwoTone className="calculate__con_leftselect-btn-icon" />
                                          }
                                          className="calculate__con_leftselect-btn"
                                          onClick={() => {
                                            const newLeftArr =
                                              leftValue.indexOf('-') > -1
                                                ? leftValue.split('-')
                                                : []
                                            toDetailForType({
                                              leftType: newLeftArr[0],
                                              leftValue: newLeftArr[1],
                                            })
                                          }}></Button>
                                      </Tooltip>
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

                            <ProFormDependency key="leftValue" name={['leftValue']}>
                              {({ leftValue }) => {
                                const dataItem = attrResult?.map?.[leftValue] || {}
                                // debugger
                                const filterList = filterOperator(dataItem.dataType) || []
                                return (
                                  <ProFormSelect
                                    name="operator"
                                    // {...customLayout}
                                    style={{ width: '100px' }}
                                    placeholder={'运算符'}
                                    disabled={mode != 'edit'}
                                    rules={[{ required: true, message: '不能为空' }]}
                                    fieldProps={{
                                      options: filterList,
                                      fieldNames: { label: 'name', value: 'code' },
                                    }}
                                  />
                                )
                              }}
                            </ProFormDependency>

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
                                    disabled={mode != 'edit'}
                                    rules={[{ required: true, message: '不能为空' }]}
                                    name="rightValue"
                                  />
                                )
                              }}
                            </ProFormDependency>

                            {mode == 'view' && showRuntimeValue && (
                              <ProFormText
                                name="runtimeValue"
                                disabled
                                style={{ width: '200px' }}
                                placeholder={'快照值'}
                              />
                            )}

                            {mode == 'edit' && (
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
                                      // if (count - 1 == index) {
                                      //   // 最后一行操作
                                      //   action.add?.({}, index)
                                      // } else {
                                      // }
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
                  {mode == 'edit' && (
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

export default memo(AndOrConfig)
