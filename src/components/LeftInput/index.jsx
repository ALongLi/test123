import React, { useEffect, useState } from 'react'
import { TreeSelect, Select, Input, Button, Tooltip } from 'antd'
import { TreeNode } from 'antd/lib/tree-select'
import { DeleteOutlined, CopyOutlined, EyeOutlined } from '@ant-design/icons'
import { getAttrFeature } from '@/services/graph'
import {useSelector } from 'react-redux'
import './index.scss'

let timeid = null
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
function Index(props) {
  const { masterFlowNo = '', attrFeature = {}, onChange, value,style={} } = props
  const [featureVal, setAttrFeature] = useState({})
  const [treeData, setTreeData] = useState([])
  const userInfo =  useSelector((state) => state.common?.userInfo)
//   useEffect(() => {
//     ;(async () => {
//       let attrResult = { map: {}, list: [] }
//       attrResult = await getAttrFeature({ masterDecisionFlowNo: masterFlowNo })
//       setAttrFeature(attrResult)
//       setTreeData(attrResult.list)
//     })()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [])
  useEffect(() => {
    //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
    if (Object.keys(attrFeature).length > 0) {
      //初始填充时取公共和当前风险域中各十条记录， 不然全量数据填充到下拉框页面都卡住了
      const data = attrFeature.list.filter((item) => {
         return ['common',userInfo.currentDomain?.code].includes(item.code) 
      }).map((item) => {
        return {
          ...item,
          children:item.children.slice(0,10)
        }
      })
      
        setAttrFeature(attrFeature)
        setTreeData(data)
    }
  }, [attrFeature])
  const debounce = (func, wait, param) => {
    return function () {
      if (timeid) {
        clearTimeout(timeid)
      }
      timeid = setTimeout(function () {
        func(param)
      }, wait)
    }
  }
  const findItem = (code, data) => {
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
  const handleSearch = async (v) => {
    if (v.length >= 3) {
      const attrResult = await getAttrFeature({
        masterDecisionFlowNo: masterFlowNo,
        queryText: v,
      })
      setTreeData(attrResult?.list || [])
    } else if (v == '') {
      //删除完搜索内容后，用初始值填充
      setTreeData(featureVal.list || [])
    }
  }
  const handleSelectLeft = (v) => {
    const { dataType, ruleType } = findItem(v, treeData) || {}
    console.log(dataType, ruleType)
    onChange && onChange({ value: v, dataType, ruleType })
  }
  return (
    <TreeSelect
      placeholder="请选择左值(特征、属性、指标)"
      // onBlur={this.handleSelectLeftBlur}
      // onFocus={this.handleSelectLeftFocus}
      onChange={handleSelectLeft}
      onSearch={(value) => {
        const run = debounce(handleSearch, 1000, value)
        run()
      }}
      value={value}
      showSearch
      dropdownStyle={{ maxHeight: 600, overflow: 'auto' }}
          allowClear
          style={style}
      treeDefaultExpandAll>
      {renderTreeNode(treeData)}
    </TreeSelect>
  )
}
export default Index

function renderTreeNode(attrFeature) {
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
    <p key={param} style={{ margin: '0' }}>
      {node}
    </p>
  )
}
