import React, { useEffect, useMemo, useState } from 'react'
import { TreeSelect } from 'antd'
import { useSelector } from 'react-redux'
import { getAttrFeature } from '@/services/graph'
import { filterExpandKeys, removeEmptyParents, renderTreeNode } from '@/components/AttrFeatTreeSelect'

let timeid = null

const MultiAttrFeatureSelect = (props) => {
  const { masterFlowNo = '', attrFeature = {}, onChange, value, style = {}, ...rest } = props
  const [featureVal, setAttrFeature] = useState({})
  const [treeData, setTreeData] = useState([])
  const [treeExpandedKeys, setTreeExpandedKeys] = useState([])

  const userInfo = useSelector((state) => state.common?.userInfo)

  useEffect(() => {
    if (Object.keys(attrFeature).length > 0) {
      const data = attrFeature.list
        .filter((item) => ['common', userInfo.currentDomain?.code].includes(item.code))
        .map((item) => ({ ...item, children: item.children.slice(0, 10) }))
      setAttrFeature(attrFeature)
      setTreeData(data)
    }
  }, [attrFeature])

  const debounce = (func, wait, param) => {
    return function () {
      if (timeid) clearTimeout(timeid)
      timeid = setTimeout(function () {
        func(param)
      }, wait)
    }
  }

  const flatDataMap = useMemo(() => {
    const map = new Map()
    const traverse = (nodes) => {
      if (!nodes) return
      nodes.forEach((node) => {
        map.set(String(node.code), node)
        if (node.children) traverse(node.children)
      })
    }
    traverse(attrFeature?.list)
    traverse(treeData)
    return map
  }, [attrFeature, treeData])

  const findItem = (code) => flatDataMap.get(String(code))

  // value 是 [{columnValue, columnValueType}]，TreeSelect 用 code 数组
  const selectedValues = useMemo(() => {
    if (!Array.isArray(value)) return []
    return value.map((v) => v?.columnValue).filter((v) => v !== undefined && v !== null)
  }, [value])

  const handleSearch = async (v) => {
    if (v.length >= 3) {
      const attrResult = await getAttrFeature({
        masterDecisionFlowNo: masterFlowNo,
        queryText: v,
      })
      const data = removeEmptyParents(attrResult?.list)
      setTreeData(data || [])
      setTreeExpandedKeys(filterExpandKeys(attrResult?.list || []))
    } else if (v === '') {
      setTreeData(featureVal.list || [])
      setTreeExpandedKeys(filterExpandKeys(featureVal.list || []))
    }
  }

  const handleChange = (codes) => {
    const prev = Array.isArray(value) ? value : []
    const next = (codes || []).map((code) => {
      const existed = prev.find((v) => v?.columnValue === code)
      if (existed) return existed
      const item = findItem(code)
      return {
        columnValue: code,
        columnValueType: item?.ruleType || item?.dataType,
      }
    })
    onChange?.(next)
  }

  return (
    <TreeSelect
      multiple
      treeCheckable={false}
      placeholder="请选择左值(特征、属性、指标)"
      onChange={handleChange}
      onSearch={(v) => {
        const run = debounce(handleSearch, 600, v)
        run()
      }}
      value={selectedValues}
      showSearch
      allowClear
      maxTagCount="responsive"
      styles={{
        popup: { root: { maxHeight: 600, overflow: 'auto' } },
      }}
      filterTreeNode={() => true}
      style={{ width: '100%', minWidth: 200, ...style }}
      treeExpandedKeys={treeExpandedKeys}
      onTreeExpand={setTreeExpandedKeys}
      treeDefaultExpandAll
      {...rest}
    >
      {renderTreeNode(treeData)}
    </TreeSelect>
  )
}

export default MultiAttrFeatureSelect
