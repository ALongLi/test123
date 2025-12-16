/*
 * @Author: Charles.qu
 * @Date: 2022-03-14 09:59:34
 * @Last Modified by: mikey.zhaopeng
 * @Last Modified time: 2022-03-19 17:15:00
 */
import React from 'react'
import { TreeSelect, Select, Input, Button, Tooltip, message } from 'antd'
import { DeleteOutlined, CopyOutlined, EyeOutlined, FileTextOutlined } from '@ant-design/icons'
import { LeftType } from '@/components/AndOr/config/nodes'
import { TreeNode } from 'antd/lib/tree-select'
import { getAttrFeature } from '@/services/graph'
import { getCookie } from '@ctrip/nfes-util'
import { getAuthDomainKey } from '@/utils'
import * as clogging from '@/utils/clogging'
import { PageNameEnum } from '@/config/pageName'
import './index.scss'

interface IProp {
  data: Record<string, any>
  treeSelectData: Array<any>
  operatorData: Array<any>
  node: any
  mode?: string
  extend?: any
  isRuleFlag: boolean
}

interface IState {
  operatorList: any
  showRight: boolean
  title: string
  treeData: Array<any>
}

const NOTSHOWRIGHTLIST = ['empty', 'notEmpty']

/**
 * 规则组件优化：支持使用中文搜索
 * 规则组件优 名称、描述、数据类型展示在一行，且不同颜色区分
 * @param param
 * @returns
 */
const COLOR_ARR: React.CSSProperties[] = [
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
function renderNode(param: string) {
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
function filterTreeNode(inputValue: string, treeNode: any): boolean {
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
function renderFeature(param: any) {
  return param.children.map((item: any) => {
    if (item.type === 'root') {
      //是一个根节点，还要再循环下chileren
      return (
        <TreeNode
          key={item.code}
          selectable={false}
          value={item.code}
          title={<b style={{ color: '#003DD8' }}>{item.title}</b>}>
          {item.children.map((childItem: any) => {
            if (childItem.type == 'root') {
              return (
                <TreeNode
                  key={childItem.code}
                  selectable={false}
                  value={childItem.code}
                  title={<b style={{ color: '#003DD8' }}>{childItem.title}</b>}>
                  {childItem.children.map((threeItem: any) => {
                    if (threeItem.type == 'root') {
                      return (
                        <TreeNode
                          key={threeItem.code}
                          selectable={false}
                          value={threeItem.code}
                          title={<b style={{ color: '#003DD8' }}>{threeItem.title}</b>}>
                          {threeItem.children.map((last: any) => {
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
function renderAttr(param: any) {
  return param.children.map((item: any) => {
    return <TreeNode key={item.code} value={item.code} title={renderNode(item.title)} />
  })
}
export function renderTreeNode(attrFeature: Array<any>) {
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

export function findItem(code: string, data: any): Record<string, any> {
  let res = null
  ;(function recursion(data) {
    for (const item of data) {
      if (!res) {
        const { code: itemCode, children } = item
        if (String(code) === String(itemCode)) {
          if (!res) {
            res = item
          }
        } else {
          recursion(children)
        }
      }
    }
  })(data)
  return res
}

let timeid = null
class Calculate extends React.Component<IProp, IState> {
  constructor(prop: IProp) {
    super(prop)
    const { data = {}, treeSelectData, configType } = prop
    const { leftValue, operator } = data as any
    this.state = {
      operatorList: this.filterOperator(
        (this.findItem(leftValue, treeSelectData) || {})['dataType']
      ),
      showRight: this.showRight(operator),
      title: (this.findItem(leftValue, treeSelectData) || {})['title'],
      treeData: this.initTreeData(treeSelectData),
    }
  }
  initTreeData = (treeSelectData) => {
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
      return treeSelectData
    }
  }
  findItem = (code: string, data: any): Record<string, any> => {
    let res = null
    ;(function recursion(data) {
      for (const item of data) {
        if (!res) {
          const { code: itemCode, children } = item
          if (String(code) === String(itemCode)) {
            if (!res) {
              res = item
            }
          } else {
            recursion(children)
          }
        }
      }
    })(data)
    return res
  }

  filterOperator = (dataType: string): Array<any> => {
    const { operatorData } = this.props
    const operatorList = operatorData.filter((v) => {
      const { dataTypes } = v
      return dataTypes.includes(dataType)
    })
    return operatorList
  }

  handleSelectLeftFocus = () => {
    this.setState({ title: '' })
  }

  handleSelectLeftBlur = () => {
    const { data = {} } = this.props
    const { getNodeData, id } = data
    const { treeData } = this.state
    const { leftValue } = getNodeData(id) || {}
    const { title } = this.findItem(leftValue, treeData) || {}
    this.setState({ title })
  }
  // 左边值变化的方法
  handleSelectLeft = (v = '') => {
    const { data = {} } = this.props
    const { changeNodeData, id } = data as any
    const { treeData } = this.state
    const { dataType, ruleType } = this.findItem(v, treeData) || {}

    const newLVal = v.indexOf('-') > -1 ? v.split('-')[1] : v
    // const lval=v.indexOf('-')>-1?v.split('-')[1]:v
    changeNodeData(id, {
      leftValue: v,
      leftType: ruleType,
      operator: null,
      rightValue: '',
      offlineObj: { ruleType: ruleType, ruleNo: newLVal },
    })
    this.setState({ operatorList: this.filterOperator(dataType), showRight: true })
  }
  // 旗子图表点击
  handleFlagClick = (leftVal: any, flag: string) => {
    flag = flag ? flag : 'gray'
    // 切换状态值
    const { data = {} } = this.props
    const { changeNodeData, id, getNodeData } = data as any
    const { leftValue, leftType } = getNodeData(id) || {}
    const newLVal = leftValue?.indexOf('-') > -1 ? leftValue?.split('-')[1] : leftValue

    changeNodeData(id, {
      flagStatus: flag && flag === 'gray' ? 'light' : 'gray',
      offlineObj: { ruleType: leftType, ruleNo: newLVal },
    })
    console.log('this.state.flagStatus', getNodeData(id), this.state, leftValue, leftType)
  }
  // 删除按钮点击
  handleClickDel = () => {
    const { data } = this.props
    const { delNode, id } = data as any
    delNode(id)
  }
  handleSearch = async (v: string) => {
    const { extend, configType } = this.props
    if (v.length >= 3) {
      const attrResult = await getAttrFeature({
        masterDecisionFlowNo: extend.masterFlowNo,
        onlyQueryAttribute: configType == 'sceneCache' ? true : false,

        queryText: v,
      })
      this.setState({
        treeData: attrResult?.list || [],
      })
    } else if (v == '') {
      //删除完搜索内容后，用初始值填充
      this.setState({
        treeData: this.props.treeSelectData,
      })
    }
  }
  debounce = (func, wait, param) => {
    return function () {
      if (timeid) {
        clearTimeout(timeid)
      }
      timeid = setTimeout(function () {
        func(param)
      }, wait)
    }
  }

  handleSelectOperator = (v: string) => {
    const { data = {} } = this.props
    const { changeNodeData, id } = data as any
    changeNodeData(id, { operator: v, rightValue: '' })
    this.setState({ showRight: this.showRight(v) })
  }

  showRight = (value: string): boolean => {
    return !NOTSHOWRIGHTLIST.includes(value)
  }

  handleInputChange = (e: any) => {
    const { value } = e.target
    const { data = {} } = this.props
    const { changeNodeData, id } = data as any
    changeNodeData(id, { rightValue: value })
  }

  handleHandleCopy = () => {
    const { data = {} } = this.props
    const { addNode, getNodeData, id } = data as any
    const { leftValue, leftType } = getNodeData(id) || {}
    addNode(id, { leftValue, leftType })
  }
  toDetailForType = () => {
    const { data = {}, extend } = this.props
    const { getNodeData, id } = data as any
    const { leftValue = '', leftType } = getNodeData(id) || {}
    const newLVal = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue
    // const { ruleType } = this.findItem(leftValue, treeSelectData) || {}
    switch (leftType) {
      case LeftType.FEATURE:
        window.open(`/feature-manage/feature/detailsView?ruleNo=${newLVal}`)
        break
      case LeftType.ATTRIBUTE:
        window.open(`/cp-manager/attribute?ruleNo=${newLVal}`)
        break
      case LeftType.DI:
        window.open(`/flow/deciFlow/detailsView?ruleNo=${extend.masterFlowNo}`)
        break
    }
  }

  handleCopyInfo = (leftValue) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: 'error',
            title: '组件AndOrBus.handleCopyInfo方法出错',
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

  render(): React.ReactNode {
    const {
      data = {},
      node,
      mode = 'edit',
      isRuleFlag = false,
      operatorData,
      configType,
    } = this.props
    let placeholder = '请选择左值(特征、属性、指标)'
    if (configType === 'fastRule') {
      placeholder = '请选择左值(特征、属性)'
    }
    if (configType === 'sceneCache') {
      placeholder = '请选择左值(属性)'
    }
    if (window.tenantAndDomain?.rsk_tenant_id != 'finance') {
      placeholder = '请选择左值(特征、属性)'
    }
    const { treeData } = this.state
    const style = node.prop('style')
    const { width, height, getNodeData, id } = data as any
    const { leftValue, operator, rightValue, runtimeValue, flagStatus } = getNodeData(id) || {}
    const flagSrc = flagStatus === 'light' ? '/static/greenFlag.svg' : '/static/grayFlag.svg'
    // console.log(runtimeValue)
    const { operatorList, showRight, title } = this.state
    return (
      <div className="calculate__con" style={{ height, width }}>
        <div className="calculate__con_leftselect" style={style}>
          {/* 左值输入的提示框有三个按钮 */}
          {/* 复制一个节点到下面 */}
          {mode == 'edit' && (
            <div className="calculate__con_leftselect-btn">
              <Tooltip placement="top" title="复制">
                <Button
                  icon={<CopyOutlined className="calculate__con_leftselect-btn-icon" />}
                  onClick={this.handleHandleCopy}></Button>
              </Tooltip>
            </div>
          )}
          {/* 跳转前往详情页 */}
          <div className="calculate__con_leftLink-btn">
            <Tooltip placement="top" title="查看">
              <Button
                icon={<EyeOutlined className="calculate__con_leftselect-btn-icon" />}
                onClick={this.toDetailForType}></Button>
            </Tooltip>
            {/* 复制输入框的信息 */}
            <Tooltip placement="top" title="复制信息">
              <Button
                icon={<FileTextOutlined className="calculate__con_leftselect-btn-icon" />}
                onClick={() => {
                  this.handleCopyInfo(leftValue)
                }}></Button>
            </Tooltip>
          </div>

          <Tooltip placement="topLeft" title={title}>
            <TreeSelect
              placeholder={placeholder}
              onBlur={this.handleSelectLeftBlur}
              onFocus={this.handleSelectLeftFocus}
              onChange={this.handleSelectLeft}
              onSearch={(value) => {
                const run = this.debounce(this.handleSearch, 1000, value)
                run()
              }}
              value={leftValue}
              showSearch
              styles={{
                popup: {
                  root: {
                    maxHeight: 600,
                    overflow: 'auto',
                  },
                },
              }}
              allowClear
              disabled={mode != 'edit'}
              // treeNodeFilterProp="title"
              filterTreeNode={filterTreeNode}
              treeDefaultExpandAll>
              {renderTreeNode(treeData)}
            </TreeSelect>
          </Tooltip>
        </div>
        <div className="calculate__con_midoperator" style={style}>
          <Select
            placeholder="运算符"
            onChange={this.handleSelectOperator}
            allowClear
            value={operator}
            disabled={mode != 'edit'}
            options={mode == 'edit' ? operatorList : operatorData}></Select>
        </div>

        <div className="calculate__con_rightvalue" style={showRight ? style : {}}>
          {showRight && (
            <Input
              placeholder="右值"
              onChange={this.handleInputChange}
              //   disabled={mode != 'edit'}
              readOnly={mode != 'edit'}
              value={rightValue}></Input>
          )}
        </div>

        {mode == 'edit' && (
          <div className="calculate__con_delicon" onClick={this.handleClickDel}>
            <DeleteOutlined className="calculate__con_delicon-icon" />
          </div>
        )}
        {isRuleFlag && (
          <div
            className="flagSvg"
            onClick={() => {
              this.handleFlagClick(leftValue, flagStatus)
            }}>
            <img src={flagSrc} />
          </div>
        )}
        {mode == 'view' && runtimeValue != null && (
          <div className="calculate__con_rightvalue">
            <Input placeholder="运行值" readOnly={true} value={runtimeValue}></Input>
          </div>
        )}
      </div>
    )
  }
}
export default Calculate
