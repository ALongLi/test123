import React, { useState, useRef, useMemo, useEffect } from 'react'
import { useAsyncEffect } from 'ahooks'
import { withNavigation } from '@/components/BasePage'
import { Card, Space, Button, message, TreeSelect } from 'antd'
import { useSelector } from 'react-redux'
import ProForm, { ProFormTextArea, ProFormText, ProFormSelect, ProFormList } from '@ant-design/pro-form'
import { EditableProTable } from '@ant-design/pro-table'
import { getDataSourceDetail, saveDataSourceConfig } from '@/services/profile/data-source-manage'
import { getDimensionList } from '@/services/profile/dimension'
import AuthWrapper from '@/components/AuthWrapper'

const layout = {
  labelCol: {
    flex: '125px',
  },
  wrapperCol: {
    span: 10,
  },
}

/** 判断两条数据来源是否一致（用于定位被删的是哪一项） */
function equalDataSourceItem(a, b) {
  return JSON.stringify(a ?? {}) === JSON.stringify(b ?? {})
}

/** 在仅删除一项的前提下，返回被删项在 prevList 中的下标 */
function findDeletedDataSourceIndex(prevList, nextList) {
  if (!prevList || !nextList || prevList.length !== nextList.length + 1) return -1
  for (let i = 0; i < prevList.length; i++) {
    const candidate = prevList.filter((_, idx) => idx !== i)
    if (candidate.length !== nextList.length) continue
    let ok = true
    for (let j = 0; j < candidate.length; j++) {
      if (!equalDataSourceItem(candidate[j], nextList[j])) {
        ok = false
        break
      }
    }
    if (ok) return i
  }
  return -1
}

/** 删除第 deletedIndex 个来源后，将维度行里的 fieldName_* 按新序号左移重排 */
function remapDimensionRowsAfterDelete(rows, deletedIndex, oldColumnCount) {
  const newColumnCount = oldColumnCount - 1
  return rows.map((row) => {
    const next = { ...row }
    for (let i = 0; i < newColumnCount; i++) {
      const oldIdx = i < deletedIndex ? i : i + 1
      next[`fieldName_${i}`] = row[`fieldName_${oldIdx}`]
    }
    for (let j = newColumnCount; j < oldColumnCount; j++) {
      delete next[`fieldName_${j}`]
    }
    return next
  })
}

/** 新增一个来源后，为每一行追加最后一列离线表字段 */
function remapDimensionRowsAfterAdd(rows, oldColumnCount) {
  const newKey = `fieldName_${oldColumnCount}`
  return rows.map((row) => ({
    ...row,
    [newKey]: row[newKey] ?? '',
  }))
}
function Index({ goto, query }) {
  const { name, type } = query
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const formRef = useRef()
  const prevDataSourcesRef = useRef(null) // 用于对比数据来源增删，同步维度配置列
  const editableActionRef = useRef() // 用于获取可编辑表格的操作引用
  const [dimensionConfigData, setDimensionConfigData] = useState([]) //维度配置表格数据--根据选择的离线表动态请求
  const [details, setDetails] = useState({})
  const [editableKeys, setEditableKeys] = useState([]) // 正在编辑的行的keys
  const [dimensionTreeData, setDimensionTreeData] = useState([]) // 维度树形数据
  const [dataSourceCount, setDataSourceCount] = useState(1) // 数据来源数量，用于动态生成离线表列

  // 处理树形数据，添加 label 字段
  const processTreeData = (nodes) => {
    return nodes.map((node) => ({
      ...node,
      label: node.desc ? `${node.name}(${node.desc})` : node.name,
      value: node.name,
      children:
        node.children && node.children.length > 0 ? processTreeData(node.children) : undefined,
    }))
  }

  // 获取维度列表
  useAsyncEffect(async () => {
    const { code, data } = await getDimensionList({})
    if (code === '0' && data) {
      const treeData = processTreeData(data)
      setDimensionTreeData(treeData)
    }
  }, [])

  // 与表单初始 dataSources 对齐（新建页默认 [{}]），避免首次操作前 ref 为空
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const ds = formRef.current?.getFieldValue?.('dataSources')
      if (ds != null) {
        prevDataSourcesRef.current = ds
      }
    })
    return () => cancelAnimationFrame(id)
  }, [])

  useAsyncEffect(async () => {
    if (name) {
      const { code, data, message: msg } = await getDataSourceDetail({ name })
      if (code === '0') {
        setDetails(data)
        // 使用 sourceList 回填数据来源列表
        const sourceList = data.sourceList || []
        const dataSources = sourceList.length > 0 ? sourceList.map((source) => ({
          platform: source.platform,
          sourceFrom: source.sourceFrom,
          topic: source.topic,
          hiveTable: source.hiveTable,
        })) : [{}]
        setDataSourceCount(dataSources.length)
        prevDataSourcesRef.current = dataSources
        formRef.current.setFieldsValue({
          ...data,
          dataSources,
        })
        // 将 fields 中的 fieldNames（以 index 为 key）展开为 fieldName_0、fieldName_1...
        const dimensionConfigData = (data.fields || []).map((item, index) => {
          const fieldNameEntries = Object.entries(item.fieldNames || {}).reduce((acc, [key, val]) => {
            acc[`fieldName_${key}`] = val
            return acc
          }, {})
          return {
            id: `${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}`,
            dimension: item.dimension,
            ...fieldNameEntries,
          }
        })
        setDimensionConfigData(dimensionConfigData)
      } else {
        message.error(msg)
      }
    }
  }, [])

  // 根据查看模式及数据来源数量动态生成列配置
  const dimensionColumns = useMemo(() => {
    const baseColumns = []

    // 每个数据来源对应一列离线表字段
    for (let i = 0; i < dataSourceCount; i++) {
      baseColumns.push({
        title: `离线表${i + 1}`,
        dataIndex: `fieldName_${i}`,
        width: 200,
      })
    }

    baseColumns.push({
      title: '维度名称',
      dataIndex: 'dimension',
      width: 300,
      renderFormItem: (dom, { defaultRender, type: formType }) => {
        if (formType === 'form') {
          return (
            <TreeSelect
              placeholder="请选择维度名称"
              showSearch
              treeData={dimensionTreeData}
              treeDefaultExpandAll
              fieldNames={{ label: 'label', value: 'name' }}
              filterTreeNode={(inputValue, treeNode) => {
                const name = treeNode.name || ''
                const desc = treeNode.desc || ''
                return name.toLowerCase().includes(inputValue.toLowerCase()) ||
                  desc.toLowerCase().includes(inputValue.toLowerCase())
              }}
              allowClear
            />
          )
        }
        return defaultRender(dom)
      },
    })

    // 查看模式下不显示操作列
    if (type !== 'view') {
      baseColumns.push({
        title: '操作',
        valueType: 'option',
        width: 200,
        fixed: 'right',
        render: (text, record, _, action) => {
          return [
            <a
              key="editable"
              onClick={() => {
                action?.startEditable?.(record.id)
              }}>
              编辑
            </a>,
            <a
              key="delete"
              onClick={() => {
                setDimensionConfigData(dimensionConfigData.filter((item) => item.id !== record.id))
              }}>
              删除
            </a>,
          ]
        },
      })
    }

    return baseColumns
  }, [type, dimensionConfigData, setDimensionConfigData, dimensionTreeData, dataSourceCount])

  const submit = async (values) => {
    // 检查是否有正在编辑的行
    if (editableKeys && editableKeys.length > 0) {
      message.warning('请先保存或取消正在编辑的内容')
      return
    }

    const dataSources = values.dataSources || []

    // 构建 sourceList，每个来源加上 index 字段
    const sourceList = dataSources.map((source, index) => ({
      index,
      platform: source.platform,
      sourceFrom: source.sourceFrom,
      topic: source.topic,
      hiveTable: source.hiveTable,
    }))

    // 构建 fields，fieldNames 以 sourceList 中每个来源的 index 为 key，对应列输入值为 value
    const fields = dimensionConfigData.map((item) => {
      const fieldNames = {}
      sourceList.forEach((source) => {
        fieldNames[source.index] = item[`fieldName_${source.index}`] || ''
      })
      return {
        dimension: item.dimension,
        fieldNames,
      }
    })

    const { code, message: msg } = await saveDataSourceConfig({
      sourceName: values.sourceName,
      desc: values.desc,
      remark: values.remark,
      sourceList,
      fields,
    })
    if (code === '0') {
      message.success(msg || '保存成功')
      goto('/profile/dataSource')
    } else {
      message.error(msg)
    }
  }

  return (
    <div className="data-source-details-container">
      <ProForm
        formRef={formRef}
        {...layout}
        readonly={type == 'view' ? true : false}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
        onValuesChange={(changedValues, allValues) => {
          const next = allValues.dataSources || []
          const newCount = next.length || 1
          const prev = prevDataSourcesRef.current
          const prevLen = prev != null ? prev.length : dataSourceCount
          if (prevLen !== next.length) {
            if (next.length < prevLen && prev) {
              const deletedIdx = findDeletedDataSourceIndex(prev, next)
              if (deletedIdx >= 0) {
                setDimensionConfigData((rows) =>
                  remapDimensionRowsAfterDelete(rows, deletedIdx, prev.length),
                )
              }
            } else if (next.length > prevLen) {
              setDimensionConfigData((rows) => remapDimensionRowsAfterAdd(rows, prevLen))
            }
          }
          setDataSourceCount(newCount)
          prevDataSourcesRef.current = next
        }}
      >
        {/* <div className='fs16 pb12 ml10'>基础信息</div> */}
        <Card title="基础信息">
          <ProFormText
            name="sourceName"
            label="数据源名称"
            placeholder="请输入名称"
            disabled={type == 'edit' ? true : false}
            rules={[{ required: true, message: '请输入' }]}
          />
          <ProFormText
            name="desc"
            label="数据源描述"
            placeholder="请输入数据源描述"
            rules={[{ required: true, message: '请输入' }]}
          />
          <ProFormTextArea
            name="remark"
            label="数据源备注"
            placeholder="请输入数据源备注"
            rules={[{ required: true, message: '请输入' }]}
          />
        </Card>

        <Card title='数据来源'>
          <ProFormList
            name="dataSources"
            label=""
            min={1}
            creatorButtonProps={{
              creatorButtonText: '添加数据来源',
            }}
            copyIconProps={false}
            deleteIconProps={type === 'view' ? false : undefined}
            itemRender={({ listDom, action }, { index }) => (
              <Card
                bordered
                size="small"
                title={`来源${index + 1}`}
                style={{ marginBottom: 16, width: '100%' }}
                extra={type !== 'view' && action}
                bodyStyle={{ width: '100%' }}
              >
                {listDom}
              </Card>
            )}
            initialValue={[{}]}
            itemContainerRender={(dom) => (
              <div style={{ width: '100%' }}>{dom}</div>
            )}
          >
            {(_, index) => (
              <>
                <ProFormSelect
                  name="platform"
                  label="站点"
                  placeholder="请选择"
                  mode="multiple"
                  valueEnum={webSite.map}
                  rules={[{ required: true, message: '请选择' }]}
                  fieldProps={{ style: { width: '100%' } }}
                />
                <ProFormText
                  name="sourceFrom"
                  label="数据来源"
                  placeholder="请输入数据来源"
                  rules={[{ required: true, message: '请输入' }]}
                  fieldProps={{ style: { width: '100%' } }}
                />
                <ProFormText
                  name="topic"
                  label="实时topic"
                  placeholder="请输入"
                  rules={[{ required: true, message: '请输入' }]}
                  fieldProps={{ style: { width: '100%' } }}
                />
                <ProFormText
                  name="hiveTable"
                  label={`离线表${index + 1}`}
                  placeholder="请选择"
                  rules={[{ required: true, message: '请选择' }]}
                  fieldProps={{ style: { width: '100%' } }}
                />
              </>
            )}
          </ProFormList>
        </Card>

        <Card title="维度配置">
          <EditableProTable
            actionRef={editableActionRef}
            columns={dimensionColumns}
            rowKey="id"
            value={dimensionConfigData}
            onChange={setDimensionConfigData}
            tableLayout="fixed"
            editable={{
              type: 'multiple',
              editableKeys,
              onChange: setEditableKeys,
              onSave: async (rowKey, data, row) => {
                // 校验每个离线表字段是否为空
                for (let i = 0; i < dataSourceCount; i++) {
                  const val = data[`fieldName_${i}`]
                  if (!val || val.trim() === '') {
                    message.error(`离线表${i + 1}字段不能为空`)
                    return Promise.reject()
                  }
                }
                if (!data.dimension || data.dimension.trim() === '') {
                  message.error('维度名称不能为空')
                  return Promise.reject()
                }
                return Promise.resolve()
              },
              actionRender: (row, config, defaultDom) => {
                return [defaultDom.save, defaultDom.cancel]
              },
            }}
            recordCreatorProps={type === 'view' ? false : {
              record: () => ({
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              }),
              newRecordType: 'dataSource',
              position: 'end',
              creatorButtonText: '添加一行数据',
            }}
          />
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <AuthWrapper auth={['B00000361']}>
                <Button type="primary" htmlType="submit">
                  保存
                </Button>
              </AuthWrapper>
            )}
            <Button
              onClick={() => {
                goto('/profile/dataSource')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}
export default withNavigation(Index)
