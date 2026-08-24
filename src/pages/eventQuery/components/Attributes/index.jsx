import CollapseText from '@/components/CollapseText'
import { getSimReport } from '@/services/emulation'
import { platform, platformEnum } from '@/utils'
import { getDetailLink } from '@/utils/common'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { Switch, Table, Tree, Input } from 'antd'
import { useMemo, useState } from 'react'
import './index.scss'

function Index(props) {
  const { tenantDomain, details, query } = props
  const { simId, eventId } = query
  const { rsk_tenant_id } = tenantDomain

  const [propertyList, setPropertyList] = useState([])
  const [propertyMatchText, setPropertyMatchText] = useState('')
  const [mergeCell, setMergeCell] = useState({})

  // 属性名称本地搜索（前端过滤，不影响 Ctrl+F）
  const filteredPropertyList = useMemo(() => {
    const kw = propertyMatchText.trim()
    if (!kw) return propertyList
    return propertyList.filter((item) => (item.name || '').indexOf(kw) > -1)
  }, [propertyList, propertyMatchText])

  // 分类列 rowSpan 随当前展示列表同步计算，避免异步 state 与搜索过滤不一致
  const propertyMergeCell = useMemo(() => {
    const map = {}
    filteredPropertyList.forEach((item, index) => {
      if (!map[item.categoryName]) {
        map[item.categoryName] = {
          index,
          length: filteredPropertyList.filter(
            (fil) => fil.categoryName === item.categoryName
          ).length,
        }
      }
    })
    return map
  }, [filteredPropertyList])
  const [simReport, setSimReport] = useState({ source: {}, filter: {} })
  const [attributeCollapsed, setAttributeCollapsed] = useState({
    //记录属性tree展开/收缩
    all: false,
  })
  const [attributeTreeSelected, setAttributeTreeSelected] = useState({
    //记录属性tree选中
    all: [],
  })

  useAsyncEffect(async () => {
    // qconfig请求日志折叠的上限
    const { propertyList, featureMap } = details
    let filteredPropertyList
    if (platformEnum.NSE == platform && rsk_tenant_id == 'finance') {
      const transPropertyList = details?.propertyList
        ?.map((item) => ({
          ...item,
          categoryName: item.multiLevelCategoryName,
        }))
        ?.sort((a, b) => a.categoryName?.localeCompare(b.categoryName))
      filteredPropertyList = transPropertyList.filter(
        (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
      )
      setPropertyList(filteredPropertyList)
    } else {
      // 初始的属性列表--默认不看空值、且不看默认值
      filteredPropertyList = propertyList.filter(
        (item) => item.value + '' != '' && item.value + '' != 'null' && item.isDefaultValue == false
      )
      setPropertyList(filteredPropertyList)
    }
    const celldata = cellMergeOpt(filteredPropertyList, {}, 'property')
    setMergeCell({ ...celldata })

    const getEmulationData = async () => {
      const { code, body } = await getSimReport({ simId: simId, eventId: eventId })
      if (code == '0') {
        const filAttr = body.calculatedAttributes?.filter((item) => {
          return !!item.value && item.defaultValue == false //属性默认不看空值，不看默认值
        })
        const filAttrHistory = body.historicalAttributes?.filter((item) => {
          return !!item.value && item.defaultValue == false //属性历史默认不看空值，不看默认值
        })
        setSimReport({
          source: {
            calculatedAttributes: body.calculatedAttributes,
            historicalAttributes: body.historicalAttributes,
          },
          filter: {
            attr: filAttr,
            attrHis: filAttrHistory,
          },
        })
      }
    }

    if (simId) {
      getEmulationData()
    }
  }, [Object.keys(details).length])

  const handleAttributeCollapse = (type) => {
    const newCollapsed = {
      ...attributeCollapsed,
      [type]: !attributeCollapsed[type],
    }
    setAttributeCollapsed(newCollapsed)
  }
  const [switchVal, setSwitchVal] = useState({
    onlyDefault: false, //只看默认值
    isEmpty: true, //不看控制
    isDefault: true, //不看默认值
  })
  const transformTree = (data, parentLevel = -1) => {
    return data.map((node) => {
      const currentLevel = parentLevel + 1
      return {
        code: node.categoryCode,
        name: node.categoryName,
        path: node.categoryName,
        level: currentLevel + 1,
        children: node.children?.length ? transformTree(node.children, currentLevel) : [],
      }
    })
  }
  const isEmptyChange = (checked) => {
    const selectedCategory = attributeTreeSelected.all[0] || ''

    const data =
      details.propertyList?.filter((item) => {
        // 分类路径过滤
        const categoryMatch =
          selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

        const value = item.value + ''
        let valueCondition = true

        if (checked) {
          if (switchVal['isDefault']) {
            valueCondition = value != '' && value != 'null' && item.isDefaultValue == false
          } else if (switchVal['onlyDefault']) {
            valueCondition = value != '' && value != 'null' && item.isDefaultValue == true
          } else {
            valueCondition = value != '' && value != 'null'
          }
        } else {
          if (switchVal['onlyDefault']) {
            valueCondition = item.isDefaultValue == true
          } else if (switchVal['isDefault']) {
            valueCondition = item.isDefaultValue == false
          } else {
            valueCondition = true
          }
        }

        return categoryMatch && valueCondition
      }) || []

    const attr = simReport.source.calculatedAttributes?.filter((item) => {
      let isCheck = true
      if (checked) {
        if (switchVal['isDefault']) {
          isCheck = !!item.value && item.defaultValue == false
        } else if (switchVal['onlyDefault']) {
          isCheck = !!item.value && item.defaultValue == true
        } else {
          isCheck = !!item.value
        }
      } else {
        if (switchVal['onlyDefault']) {
          isCheck = item.defaultValue == true
        } else if (switchVal['isDefault']) {
          isCheck = item.defaultValue == false
        } else {
          isCheck = true
        }
      }
      return isCheck
    })
    const attrHis = simReport.source.historicalAttributes?.filter((item) => {
      let isCheck = true
      if (checked) {
        if (switchVal['isDefault']) {
          isCheck = !!item.value && item.defaultValue == false
        } else if (switchVal['onlyDefault']) {
          isCheck = !!item.value && item.defaultValue == true
        } else {
          isCheck = !!item.value
        }
      } else {
        if (switchVal['onlyDefault']) {
          isCheck = item.defaultValue == true
        } else if (switchVal['isDefault']) {
          isCheck = item.defaultValue == false
        } else {
          isCheck = true
        }
      }
      return isCheck
    })
    setPropertyList(data)
    setSimReport({
      ...simReport,
      filter: {
        ...simReport.filter,
        attr,
        attrHis,
      },
    })

    const celldata = cellMergeOpt(data, '', 'property')
    setMergeCell({ ...celldata })
    setSwitchVal({ ...switchVal, isEmpty: checked })
  }

  // 属性列表不看默认值切换方法（整合分类路径过滤）
  const isDefaultChange = (checked, isOnlyDefalut) => {
    const selectedCategory = attributeTreeSelected.all[0] || ''

    const data = details.propertyList?.filter((item) => {
      // 分类路径过滤
      const categoryMatch =
        selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

      const value = item.value + ''
      let valueCondition = true

      if (checked) {
        if (isOnlyDefalut === 'onlyDefault') {
          if (switchVal['isEmpty']) {
            valueCondition = item.isDefaultValue == true && value != '' && value != 'null'
          } else {
            valueCondition = item.isDefaultValue == true
          }
        } else {
          if (switchVal['isEmpty']) {
            valueCondition = item.isDefaultValue == false && value != '' && value != 'null'
          } else {
            valueCondition = item.isDefaultValue == false
          }
        }
      } else {
        if (switchVal['isEmpty']) {
          valueCondition = value != '' && value != 'null'
        } else {
          valueCondition = true
        }
      }

      return categoryMatch && valueCondition
    })

    const attr = simReport.source.calculatedAttributes?.filter((item) => {
      let isCheck = true
      if (checked) {
        if (isOnlyDefalut === 'onlyDefault') {
          if (switchVal['isEmpty']) {
            isCheck = item.defaultValue == true && !!item.value
          } else {
            isCheck = item.defaultValue == true
          }
        } else {
          if (switchVal['isEmpty']) {
            isCheck = item.defaultValue == false && !!item.value
          } else {
            isCheck = item.defaultValue == false
          }
        }
      } else {
        if (switchVal['isEmpty']) {
          isCheck = !!item.value
        } else {
          isCheck = true
        }
      }
      return isCheck
    })
    const attrHis = simReport.source.historicalAttributes?.filter((item) => {
      let isCheck = true
      if (checked) {
        if (isOnlyDefalut === 'onlyDefault') {
          if (switchVal['isEmpty']) {
            isCheck = item.defaultValue == true && !!item.value
          } else {
            isCheck = item.defaultValue == true
          }
        } else {
          if (switchVal['isEmpty']) {
            isCheck = item.defaultValue == false && !!item.value
          } else {
            isCheck = item.defaultValue == false
          }
        }
      } else {
        if (switchVal['isEmpty']) {
          isCheck = !!item.value
        } else {
          isCheck = true
        }
      }
      return isCheck
    })
    setPropertyList(data)
    setSimReport({
      ...simReport,
      filter: {
        ...simReport.filter,
        attr,
        attrHis,
      },
    })
    const celldata = cellMergeOpt(data, null, 'property')
    setMergeCell({ ...celldata })

    if (isOnlyDefalut === 'onlyDefault') {
      setSwitchVal({
        ...switchVal,
        onlyDefault: checked,
        isDefault: checked ? false : switchVal.isDefault,
      })
    } else {
      setSwitchVal({
        ...switchVal,
        isDefault: checked,
        onlyDefault: checked ? false : switchVal.onlyDefault,
      })
    }
  }

  const cellMergeOpt = (propertyArr, featureArr, type) => {
    function propOpt() {
      let property = {}
      propertyArr?.forEach((item, index) => {
        if (!property[item.categoryName]) {
          property[item.categoryName] = {
            index,
            length: propertyArr.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      return property
    }
    function featureOpt() {
      let sync = {},
        async = {},
        all = {}
      featureArr.sync.forEach((item, index) => {
        if (!sync[item.categoryName]) {
          sync[item.categoryName] = {
            index,
            length: featureArr.sync.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      featureArr.async.forEach((item, index) => {
        if (!async[item.categoryName]) {
          async[item.categoryName] = {
            index,
            length: featureArr.async.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      featureArr.all.forEach((item, index) => {
        if (!all[item.categoryName]) {
          all[item.categoryName] = {
            index,
            length: featureArr.all.filter((fil) => {
              return fil.categoryName == item.categoryName
            }).length,
          }
        }
      })
      return { sync, async, all }
    }
    if (type == 'all') {
      const prop = propOpt()
      const { sync, async, all } = featureOpt()
      return {
        ...mergeCell,
        property: prop,
        sync,
        async,
        all,
      }
    } else if (type == 'property') {
      const prop = propOpt()
      return {
        ...mergeCell,
        property: prop,
      }
    } else if (type == 'feature') {
      const { sync, async, all } = featureOpt()
      return {
        ...mergeCell,
        sync,
        async,
        all,
      }
    }
  }
  const handleAttributeTreeSelected = (type, selectedKeys) => {
    setAttributeTreeSelected({
      ...attributeTreeSelected,
      [type]: selectedKeys,
    })

    const selectedCategory = selectedKeys[0] || ''
    const { isEmpty, isDefault, onlyDefault } = switchVal

    const filtered = details.propertyList.filter((item) => {
      // 分类路径匹配
      const categoryMatch =
        selectedCategory === '' || item.categoryName.startsWith(selectedCategory)

      // 值条件过滤
      const value = String(item.value)
      let valueCondition = true

      if (isEmpty) {
        valueCondition = value !== '' && value !== 'null'
      }

      if (onlyDefault) {
        valueCondition = valueCondition && item.isDefaultValue
      } else if (isDefault) {
        valueCondition = valueCondition && !item.isDefaultValue
      }

      return categoryMatch && valueCondition
    })

    setPropertyList(filtered)
    const celldata = cellMergeOpt(filtered, null, 'property')
    setMergeCell((prev) => ({
      ...prev,
      property: celldata.property,
    }))
  }

  return (
    <>
      <div className="attribute_filter_bar">
        <span className="mr5">属性名称</span>
        <Input
          style={{ width: '200px' }}
          placeholder="请输入"
          value={propertyMatchText}
          allowClear
          onChange={(e) => setPropertyMatchText(e.target.value)}
        />
        <span className="ml20 mr5">只看默认值</span>
        <Switch
          checked={switchVal['onlyDefault']}
          onChange={(checked) => isDefaultChange(checked, 'onlyDefault')}
        />
        <span className="ml20 mr5">不看空值</span>
        <Switch checked={switchVal['isEmpty']} onChange={isEmptyChange} />
        <span className="ml20 mr5">不看默认值</span>
        <Switch
          checked={switchVal['isDefault']}
          onChange={(checked) => isDefaultChange(checked, 'notDefault')}
        />
      </div>
      <div className="attribute_content">
        {platformEnum.NSE == platform && rsk_tenant_id == 'finance' && (
          <div
            className="attribute_tree_container"
            style={attributeCollapsed.all ? {} : { border: 'none' }}>
            {attributeCollapsed.all && (
              <Tree
                defaultExpandAll
                selectedKeys={attributeTreeSelected['all']}
                onSelect={(selectedKeys) => {
                  handleAttributeTreeSelected('all', selectedKeys)
                }}
                treeData={transformTree(details?.attributeCategoryTreeMap || [])}
                fieldNames={{ title: 'path', key: 'path', children: 'children' }}
                titleRender={(nodeData) => {
                  return nodeData.level == 1 ? (
                    <div style={{ fontWeight: '600' }}>{nodeData?.path}</div>
                  ) : (
                    <div>{nodeData?.path}</div>
                  )
                }}
              />
            )}
            <div onClick={() => handleAttributeCollapse('all')}>
              {attributeCollapsed.all ? (
                <LeftOutlined title="收缩" className="attribute_collase_icon" />
              ) : (
                <RightOutlined title="展开" className="attribute_collase_icon" />
              )}
            </div>
          </div>
        )}
        <div
          className={
            attributeCollapsed.all
              ? 'attribute_list_container'
              : 'attribute_list_container_allwidth'
          }>
          <Table
            dataSource={filteredPropertyList}
            rowKey="name"
            bordered
            scroll={{ y: window.innerHeight - 350 }}
            columns={[
              {
                title: '属性分类',
                dataIndex: 'categoryName',
                width: '15%',
                render(_, row, index) {
                  const cell = propertyMergeCell[row.categoryName]
                  if (cell?.index === index) {
                    return {
                      props: {
                        rowSpan: cell.length,
                      },
                      children: <span>{row.categoryName}</span>,
                    }
                  }
                  return {
                    props: {
                      rowSpan: 0,
                    },
                    children: <span>{row.categoryName}</span>,
                  }
                },
              },
              {
                title: '属性名称',
                dataIndex: 'name',
                copyable: true,
                width: '20%',
                render: (_, { attributeType, attributeKey, name }) => {
                  return (
                    <a
                      href={getDetailLink(attributeType, attributeKey)}
                      target="_blank"
                      style={{ wordBreak: 'break-word' }}
                      rel="noreferrer">
                      {name}
                    </a>
                  )
                },
              },
              {
                title: '属性描述',
                dataIndex: 'desc',
                valueType: 'select',
                width: '200',
                render: (_, { desc }) => {
                  return desc && desc.length != 0 ? (
                    <CollapseText content={desc} maxLength={50} />
                  ) : (
                    <></>
                  )
                },
              },
              {
                title: '属性值',
                dataIndex: 'value',
                width: '40%',
                render: (text) => text?.toString(),
              },
              {
                title: '默认值',
                dataIndex: 'isDefaultValue',
                render: (text) => (text.toString() == 'true' ? '是' : '否'),
              },
            ]}
            pagination={false}
          />
          {simId && (
            <>
              <div className="mt20">
                <span className="fs16 fwb">本次计算</span>
                <Table
                  dataSource={simReport.filter.attr}
                  rowKey="name"
                  bordered
                  rowClassName={(record, index) => {
                    return record.diff == true ? 'eventquery-light' : ''
                  }}
                  columns={[
                    {
                      title: '属性名称',
                      dataIndex: 'name',
                      copyable: true,
                      width: '20%',
                      render: (_, { attributeType, attributeKey, name }) => {
                        return (
                          <a
                            href={getDetailLink(attributeType, attributeKey)}
                            target="_blank"
                            style={{ wordBreak: 'break-word' }}
                            rel="noreferrer">
                            {name}
                          </a>
                        )
                      },
                    },
                    {
                      title: '属性值',
                      dataIndex: 'value',
                      width: '40%',
                    },
                    {
                      title: '默认值',
                      dataIndex: 'defaultValue',
                      render: (text) => (text == true ? '是' : '否'),
                    },
                  ]}
                  pagination={false}
                />
              </div>
              <div className="mt20">
                <span className="fs16 fwb">历史快照</span>
                <Table
                  dataSource={simReport.filter.attrHis}
                  rowKey="name"
                  bordered
                  rowClassName={(record, index) => {
                    return record.diff == true ? 'eventquery-light' : ''
                  }}
                  columns={[
                    {
                      title: '属性名称',
                      dataIndex: 'name',
                      copyable: true,
                      width: '20%',
                      render: (_, { attributeType, attributeKey, name }) => {
                        return (
                          <a
                            href={getDetailLink(attributeType, attributeKey)}
                            target="_blank"
                            style={{ wordBreak: 'break-word' }}
                            rel="noreferrer">
                            {name}
                          </a>
                        )
                      },
                    },
                    {
                      title: '属性值',
                      dataIndex: 'value',
                      width: '40%',
                    },
                    {
                      title: '默认值',
                      dataIndex: 'defaultValue',
                      render: (text) => (text == true ? '是' : '否'),
                    },
                  ]}
                  pagination={false}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
export default Index
