import React, { useEffect, useState, useMemo } from 'react'
import { TreeSelect, Tooltip } from 'antd'
import { getAttrFeature } from '@/services/graph'
import { useSelector } from 'react-redux'
import { filterExpandKeys, removeEmptyParents, renderTreeNode } from '@/components/AttrFeatTreeSelect'

let timeid = null

const AttrFeatureSelect = (props) => {
  const { masterFlowNo = '', attrFeature = {}, onChange, value, style = {}, ...rest } = props
  const [featureVal, setAttrFeature] = useState({})
  const [treeData, setTreeData] = useState([])
  const [treeExpandedKeys, setTreeExpandedKeys] = useState([])
  
  const userInfo = useSelector((state) => state.common?.userInfo)

  useEffect(() => {
    if (Object.keys(attrFeature).length > 0) {
      const data = attrFeature.list
        .filter((item) => {
          return ['common', userInfo.currentDomain?.code].includes(item.code)
        })
        .map((item) => {
          return {
            ...item,
            children: item.children.slice(0, 10),
          }
        })

      setAttrFeature(attrFeature)
      setTreeData(data)
    }
  }, [attrFeature, userInfo])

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

  // Create a flattened map for efficient lookup
  const flatDataMap = useMemo(() => {
    const map = new Map()
    const traverse = (nodes) => {
      if (!nodes) return
      nodes.forEach(node => {
        map.set(String(node.code), node)
        if (node.children) traverse(node.children)
      })
    }
    // Traverse both the initial list (if any) and the currently displayed treeData
    // Note: treeData might be partial, so ideally we traverse the full 'attrFeature.list' if available,
    // or rely on 'featureVal.map' if 'LeftInput' logic stored it there.
    // 'LeftInput' stores 'attrResult.map' in 'leftDataMapRef' in 'AttrFeatTreeSelect', 
    // but here in 'LeftInput/index.jsx' it doesn't seem to use a mapRef, it uses 'findItem'.
    // We will use 'findItem' logic or 'attrFeature.list' traversal.
    traverse(attrFeature?.list)
    traverse(treeData)
    return map
  }, [attrFeature, treeData])

  const findItem = (code) => {
    return flatDataMap.get(String(code))
  }

  // 将 value 转换为 columnValue 的字符串（TreeSelect 需要的格式）
  const selectedValue = useMemo(() => {
    // 如果 value 是对象，取 columnValue
    if (value && typeof value === 'object') {
      return value.columnValue
    }
    return value
  }, [value])

  // 获取当前选中项的完整标题（用于Tooltip显示）
  const selectedTitle = useMemo(() => {
    if (!selectedValue) return ''
    const item = findItem(selectedValue)
    return item ? item.title : selectedValue
  }, [selectedValue, flatDataMap])

  const handleSearch = async (v) => {
    if (v.length >= 3) {
      const attrResult = await getAttrFeature({
        masterDecisionFlowNo: masterFlowNo,
        queryText: v,
      })

      const data = removeEmptyParents(attrResult?.list)
      setTreeData(data || [])
      setTreeExpandedKeys(filterExpandKeys(attrResult?.list || []))
    } else if (v == '') {
      setTreeData(featureVal.list || [])
      setTreeExpandedKeys(filterExpandKeys(featureVal.list || []))
    }
  }

  const handleSelectChange = (newValue) => {
    // newValue 是选中的 code (字符串)
    // 查找对应的数据项以获取类型
    const item = findItem(newValue)
    
    // 构造符合 ColumnDTO 结构的对象
    const newObject = {
      columnName: null,
      columnValue: newValue,
      // 优先从查找结果获取类型，如果找不到则尝试保留原有类型（如果有）
      columnValueType: item?.ruleType || item?.dataType || (value?.columnValue === newValue ? value?.columnValueType : undefined)
    }
    
    // 如果是扩展字段选择，需要特殊的返回格式或者仅仅columnName不同，但根据原ExtDataSingleSelect逻辑，
    // 它其实构造的是同样的结构，只是columnName注释掉了。
    // 为了兼容所有用法，我们这里保持 FeatureSingleSelect 的逻辑，
    // 如果外部需要不同的结构，可以在 onChange 外面再包一层处理，
    // 或者通过 props 传入 formatStrategy。
    // 观察 ExtDataSingleSelect 发现它其实返回的对象和这里是一样的（除了注释掉的 columnName）。
    // 所以直接透传即可。

    onChange(newObject)
  }

  return (
    <Tooltip title={selectedTitle} placement="right">
      <TreeSelect
        placeholder="请选择特征/属性"
        onChange={handleSelectChange}
        onSearch={(value) => {
          const run = debounce(handleSearch, 600, value)
          run()
        }}
        value={selectedValue}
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
        filterTreeNode={() => true}
        style={{ width: '100%', minWidth: 200, ...style }}
        treeExpandedKeys={treeExpandedKeys}
        onTreeExpand={setTreeExpandedKeys}
        treeDefaultExpandAll
        {...rest}
      >
        {renderTreeNode(treeData)}
      </TreeSelect>
    </Tooltip>
  )
}

export default AttrFeatureSelect

