import { getAttrFeature } from '@/services/graph'
import { queryFieldListAsTree } from '@/services/graph/andOrNew'
import { querystring } from '@ctrip/nfes-util'
import { debounce } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import { TreeSelect } from 'antd'
import { TreeNode } from 'antd/lib/tree-select'
import { memo, useRef, useState } from 'react'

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
// #ff4d4f
const originConfigTypeMap = {
  FEATURE: '特征',
  ATTRIBUTE: '属性',
}

export const filterExpandKeys = (data, arr = []) => {
  data?.forEach((item) => {
    if (item.children?.length > 0) {
      arr.push(item.code)
      filterExpandKeys(item.children, arr)
    }
  })
  return arr
}
/** Map / List 容器类型不能作为条件左值 */
const CONTAINER_TYPE_RE = /^(?:map|list)\b/i
const isContainerDataType = (dataType) =>
  CONTAINER_TYPE_RE.test(String(dataType ?? '').trim())

/** 左值节点是否不可选：数据类型为 Map 或 List 系列 */
const isUnselectableLeftNode = (itemNode) =>
  isContainerDataType(itemNode?.dataType) || isContainerDataType(itemNode?.type)

function renderNode(itemNode) {
  const { title, originConfigNo, originConfigType } = itemNode
  const unselectable = isUnselectableLeftNode(itemNode)
  const arr = title?.replace(/\)/g, '')?.split('(')
  const node = Array.isArray(arr)
    ? arr?.map((item, i) => (
        <span key={i} style={unselectable ? { color: '#bfbfbf' } : COLOR_ARR[i]}>
          {i > 0 ? `(${item})` : item}
        </span>
      ))
    : title
  return (
    <p
      key={title}
      style={{
        margin: '0',
        wordBreak: 'break-all',
        wordWrap: 'break-word',
        ...(unselectable ? { color: '#bfbfbf' } : {}),
      }}>
      {node}
      {originConfigNo ? (
        <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
          替代待下线{originConfigTypeMap[originConfigType]}:{originConfigNo}{' '}
        </span>
      ) : null}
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
                                selectable={!isUnselectableLeftNode(last)}
                                title={renderNode(last)}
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
                          selectable={!isUnselectableLeftNode(threeItem)}
                          title={renderNode(threeItem)}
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
                  selectable={!isUnselectableLeftNode(childItem)}
                  title={renderNode(childItem)}
                />
              )
            }
          })}
        </TreeNode>
      )
    } else if (item.type == 'node') {
      //是一个元素节点
      return (
        <TreeNode
          key={item.code}
          value={item.code}
          selectable={!isUnselectableLeftNode(item)}
          title={renderNode(item)}
        />
      )
    }
  })
}
function renderAttr(param) {
  return param.children.map((item) => {
    return (
      <TreeNode
        key={item.code}
        value={item.code}
        selectable={!isUnselectableLeftNode(item)}
        title={renderNode(item)}
      />
    )
  })
}
export function renderTreeNode(attrFeature) {
  return attrFeature.map((item) => {
    if(item.type=='node'){
      //第一层就是node类型，直接渲染
      return (
        <TreeNode
          key={item.code}
          value={item.code}
          selectable={!isUnselectableLeftNode(item)}
          title={item.title}
        />
      )
    }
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
export function removeEmptyParents(tree) {
  // 过滤掉所有 children 为空的节点
  return tree.filter((node) => {
    // 如果节点有子节点，递归处理子节点
    if (node.children && node.children.length > 0 && node.type == 'root') {
      node.children = removeEmptyParents(node.children)
    }

    // 保留有子节点的节点
    if (node.type !== 'root') {
      return true
    }
    return node.children && node.children.length > 0
  })
  // .filter((node) => node.children && node.children.length > 0)
}
function AttrFeatTreeSelect({
  value,
  onChange,
  placeholder,
  disabled,
  onlyQueryAttribute = false,
  onlyQueryOnline = false,
  masterDecisionFlowNo,
  queryDataType = '',
  configType='',
  configNo,
  epNo,
  style = {},
}) {
  const initTreeDataRef = useRef([])
  const leftDataMapRef = useRef([])
  const [treeData, setTreeData] = useState([])

  const [treeExpandedKeys, setTreeExpandedKeys] = useState([])
  function filterTreeNode(inputValue, treeNode) {
    // 调后端接口模糊搜索，始终返回true就行
    return true
    // console.log(inputValue, treeNode)
    // if (
    //   treeNode?.title?.props?.children?.indexOf(inputValue) > -1 ||
    //   treeNode?.key?.indexOf(inputValue) > -1 ||
    //   treeNode?.title?.key?.indexOf(inputValue) > -1
    // ) {
    //   return true
    // }
    // if (treeNode?.children?.length > 0) {
    //   for (let i = 0; i < treeNode.children.length; i++) {
    //     return treeNode.children[i]?.title?.key?.indexOf(inputValue) > -1
    //   }
    // }
  }
  const ruleVersion=querystring('ruleVersion',location.search)
  const handleSearch = debounce(async (v) => {
    if (v.length >= 3) {
      let attrResult = null
      if(configType=='BIZ_SCENE_CONTRACT'){
        //业务契约管理进来的，调这个接口
         attrResult = await queryFieldListAsTree({
          epNo,
          name:v,
          isOnline:true,
          validateType:"REQUEST",
          withAppId:true,
          isDraft:true,
          configNo,
          version:ruleVersion
        })
      }else{
         attrResult = await getAttrFeature({
          masterDecisionFlowNo: masterDecisionFlowNo,
          onlyQueryAttribute: onlyQueryAttribute,
          queryText: v,
          onlyQueryOnline: onlyQueryOnline,
          queryDataType: queryDataType,
        })
      }


      const data = removeEmptyParents(attrResult?.list)

      console.log('data', data)

      setTreeData(data || [])
      leftDataMapRef.current = {
        ...leftDataMapRef.current,
        ...(attrResult?.map || {}),
      }
      setTreeExpandedKeys(filterExpandKeys(attrResult?.list || []))
    } else if (v == '') {
      //删除完搜索内容后，用初始值填充

      setTreeData(initTreeDataRef.current || [])
      setTreeExpandedKeys(filterExpandKeys(initTreeDataRef.current || []))
    }
  }, 300)

  // useAsyncEffect(async () => {
  //   const attrRes = await getAttrFeature({
  //     masterDecisionFlowNo: '',
  //     queryText: '',
  //     onlyQueryAttribute: onlyQueryAttribute,
  //   })

  //   initTreeDataRef.current = attrRes?.list || []
  //   setTreeData(attrRes?.list || [])
  // }, [])
  return (
    <>
      <TreeSelect
        placeholder={placeholder}
        style={style}
        // onBlur={this.handleSelectLeftBlur}
        // onFocus={this.handleSelectLeftFocus}
        onChange={(v, t, e) => {
          const item = leftDataMapRef.current[v]
          onChange(v, item, t)
        }}
        onSearch={handleSearch}
        value={value}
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
        disabled={disabled}
        // treeNodeFilterProp="title"
        treeExpandedKeys={treeExpandedKeys}
        onTreeExpand={setTreeExpandedKeys}
        filterTreeNode={filterTreeNode}
        treeDefaultExpandAll>
        {renderTreeNode(treeData)}
      </TreeSelect>
    </>
  )
}

// 自定义 memo:组件唯一的外部输入是 value/onChange 和少量静态 props,style 为小对象按内容比较。
// 避免行级无关重渲染(如右值输入、组内其它行增删)时对每行内部缓存的整棵特征树做无谓重建
export default memo(AttrFeatTreeSelect, (prev, next) => {
  return (
    prev.value === next.value &&
    prev.disabled === next.disabled &&
    prev.placeholder === next.placeholder &&
    prev.onlyQueryAttribute === next.onlyQueryAttribute &&
    prev.onlyQueryOnline === next.onlyQueryOnline &&
    prev.queryDataType === next.queryDataType &&
    prev.masterDecisionFlowNo === next.masterDecisionFlowNo &&
    prev.configType === next.configType &&
    prev.configNo === next.configNo &&
    prev.epNo === next.epNo &&
    prev.onChange === next.onChange &&
    JSON.stringify(prev.style) === JSON.stringify(next.style)
  )
})
