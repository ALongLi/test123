import { Button, Form, Input, Modal, TreeSelect, message } from 'antd'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ProTable from '@ant-design/pro-table'
import { MyHocPage } from '@/components/BasePage'
import AuthWrapper from '@/components/AuthWrapper'

import '@/pages/api-platform/tag-library/index.less'
import {
  deleteApiTag,
  getApiTagList,
  getTagTreeData,
  saveApiTag,
  updateApiTag,
} from '@/services/api-platform'

const TAG_NAME_LEVEL_INDENT_PX = 22
/** 展开按钮与右侧「标签名称」文案间距（一级与多级统一，用 margin 避免展开列被压窄时 padding 不生效） */
const TAG_EXPAND_ICON_RIGHT_GAP_PX = 12

/** 新建：一级、二级均可选为父级（在一级下新增子标签，或在二级下新增子标签） */
function mapNewDataToParentTreeSelectCreate(newData) {
  if (!Array.isArray(newData)) return []
  return newData.map((n) => ({
    title: n.name,
    value: String(n.code),
    key: String(n.code),
    children:
      Array.isArray(n.children) && n.children.length > 0
        ? n.children.map((c) => ({
            title: c.name,
            value: String(c.code),
            key: String(c.code),
          }))
        : undefined,
  }))
}

/** 编辑二级：父级仅能选一级（二级节点禁用，仅用于展开查看） */
function mapNewDataToParentTreeSelectEditLevel1(newData) {
  if (!Array.isArray(newData)) return []
  return newData.map((n) => ({
    title: n.name,
    value: String(n.code),
    key: String(n.code),
    children:
      Array.isArray(n.children) && n.children.length > 0
        ? n.children.map((c) => ({
            title: c.name,
            value: String(c.code),
            key: String(c.code),
            disabled: true,
          }))
        : undefined,
  }))
}

/** 编辑三级：父级仅能选二级（一级禁用，仅用于展开） */
function mapNewDataToParentTreeSelectEditLevel2(newData) {
  if (!Array.isArray(newData)) return []
  return newData.map((n) => ({
    title: n.name,
    value: String(n.code),
    key: String(n.code),
    disabled: true,
    children:
      Array.isArray(n.children) && n.children.length > 0
        ? n.children.map((c) => ({
            title: c.name,
            value: String(c.code),
            key: String(c.code),
          }))
        : undefined,
  }))
}

/** 在 newData 树中按 code 查找从根到该节点的名称路径（父级选中后在输入框展示） */
function getParentNamePathByCode(newData, targetCode) {
  if (targetCode == null || targetCode === '' || !Array.isArray(newData)) return null
  const want = String(targetCode)
  function walk(nodes, prefixNames) {
    if (!nodes?.length) return null
    for (const n of nodes) {
      const seg = n?.name ?? ''
      const pathNames = seg ? [...prefixNames, seg] : [...prefixNames]
      if (String(n.code) === want) {
        return pathNames.length ? pathNames.join(' / ') : want
      }
      const hit = walk(n.children, pathNames)
      if (hit) return hit
    }
    return null
  }
  return walk(newData, [])
}

/** 表单父级字段可能是 labelInValue 对象或纯 code */
function pickParentCodeFromForm(raw) {
  if (raw == null || raw === '') return ''
  if (typeof raw === 'object' && raw.value != null && raw.value !== '') {
    return String(raw.value)
  }
  return String(raw)
}

function tagRecordHasChildren(record) {
  return Array.isArray(record?.children) && record.children.length > 0
}

/** 树表格展开列：按 level 缩进；无子节点使用占位样式（不展示可点击加号） */
function TagTreeExpandIcon({ prefixCls = 'ant-table', expanded, onExpand, record }) {
  const lv = Number(record?.level)
  const level = Number.isFinite(lv) ? lv : 0
  const pad = level * TAG_NAME_LEVEL_INDENT_PX
  const hasKids = tagRecordHasChildren(record)
  const iconPrefix = `${prefixCls}-row-expand-icon`
  /** table td 内避免 inline-flex，否则易与同行其它单元格错位（加号跑到文字上方） */
  const wrapStyle = {
    display: 'inline-block',
    paddingLeft: pad,
    marginRight: TAG_EXPAND_ICON_RIGHT_GAP_PX,
    verticalAlign: 'middle',
    lineHeight: 1,
  }

  if (!hasKids) {
    return (
      <span style={wrapStyle}>
        <button
          type="button"
          disabled
          tabIndex={-1}
          className={`${iconPrefix} ${iconPrefix}-spaced`}
          aria-hidden
        />
      </span>
    )
  }

  return (
    <span style={wrapStyle}>
      <button
        type="button"
        className={`${iconPrefix} ${expanded ? `${iconPrefix}-expanded` : `${iconPrefix}-collapsed`}`}
        aria-expanded={expanded}
        aria-label={expanded ? '收起' : '展开'}
        onClick={(e) => {
          onExpand(record, e)
          e.stopPropagation()
        }}
      />
    </span>
  )
}

function TagNameCell({ record }) {
  const text = record?.name ?? ''
  return (
    <span
      style={{
        display: 'inline-block',
        maxWidth: '100%',
        verticalAlign: 'middle',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
      title={text}>
      {text}
    </span>
  )
}

function ApiTagLibraryPage() {
  const actionRef = useRef()
  const [form] = Form.useForm()
  const [levelOneOptions, setLevelOneOptions] = useState([])
  const [newData, setNewData] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create')
  const [editingRecord, setEditingRecord] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const refreshTagTreeData = useCallback(async () => {
    const res = await getTagTreeData()
    if (res?.code === '0' && res.body) {
      const { treeData, newData: nd } = res.body
      setLevelOneOptions(
        Array.isArray(treeData) ? treeData.map((n) => ({ label: n.name, value: n.name })) : []
      )
      setNewData(Array.isArray(nd) ? nd : [])
    }
  }, [])

  const parentTreeData = useMemo(() => {
    if (!newData?.length) return []
    if (modalMode === 'create') return mapNewDataToParentTreeSelectCreate(newData)
    if (!editingRecord) return []
    if (editingRecord.level === 1) return mapNewDataToParentTreeSelectEditLevel1(newData)
    if (editingRecord.level === 2) return mapNewDataToParentTreeSelectEditLevel2(newData)
    return []
  }, [modalMode, editingRecord, newData])

  useEffect(() => {
    refreshTagTreeData()
  }, [refreshTagTreeData])

  /** newData 异步到达后，若仍在编辑且父级未改，刷新为名称全路径展示 */
  useEffect(() => {
    if (!modalOpen || modalMode !== 'edit' || !editingRecord || editingRecord.level === 0) return
    const initialPc = editingRecord.parentCode
    if (initialPc == null || initialPc === '') return
    const path = getParentNamePathByCode(newData, initialPc)
    if (!path) return
    const cur = form.getFieldValue('parentCode')
    if (!cur || String(cur.value) !== String(initialPc)) return
    form.setFieldValue('parentCode', { value: String(initialPc), label: path })
  }, [modalOpen, modalMode, editingRecord, newData, form])

  const showParentField =
    modalMode === 'create' || (modalMode === 'edit' && editingRecord != null && editingRecord.level > 0)

  const openCreate = () => {
    setModalMode('create')
    setEditingRecord(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (record) => {
    setModalMode('edit')
    setEditingRecord(record)
    form.resetFields()
    form.setFieldsValue({
      parentCode:
        record.parentCode != null && record.parentCode !== ''
          ? {
              value: String(record.parentCode),
              label:
                getParentNamePathByCode(newData, record.parentCode) || String(record.parentCode),
            }
          : undefined,
      name: record.name,
      desc: record.desc || '',
    })
    setModalOpen(true)
  }

  const handleModalOk = async () => {
    const values = await form.validateFields().catch(() => null)
    if (!values) return
    setSubmitting(true)
    try {
      if (modalMode === 'create') {
        const res = await saveApiTag({
          code: '',
          name: values.name,
          parentCode: pickParentCodeFromForm(values.parentCode),
          desc: values.desc || '',
        })
        if (res?.code === '0') {
          message.success(typeof res.body === 'string' ? `已创建，编码：${res.body}` : '保存成功')
          setModalOpen(false)
          await refreshTagTreeData()
          actionRef.current?.reload()
        } else {
          message.error(res?.message || '保存失败')
        }
      } else if (editingRecord) {
        const payload = {
          code: editingRecord.code,
          name: values.name,
          desc: values.desc ?? '',
        }
        if (editingRecord.level > 0) {
          const pc = pickParentCodeFromForm(values.parentCode)
          payload.parentCode = pc !== '' ? pc : undefined
        }
        const res = await updateApiTag(payload)
        if (res?.code === '0') {
          message.success('保存成功')
          setModalOpen(false)
          await refreshTagTreeData()
          actionRef.current?.reload()
        } else {
          message.error(res?.message || '保存失败')
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  const onDelete = (record) => {
    if (record.level === 0) return
    Modal.confirm({
      title: '确认删除该标签？',
      content: `将删除「${record.name}」（${record.code}）。若有子节点或已被 API 关联，将拒绝删除。`,
      okText: '删除',
      okType: 'danger',
      onOk: async () => {
        const res = await deleteApiTag(record.code)
        if (res?.code === '0') {
          message.success('删除成功')
          await refreshTagTreeData()
          actionRef.current?.reload()
        } else {
          message.error(res?.message || '删除失败')
        }
      },
    })
  }

  const columns = useMemo(
    () => [
      {
        title: '一级分类',
        dataIndex: 'levelOne',
        hideInTable: true,
        valueType: 'select',
        fieldProps: {
          options: levelOneOptions,
          allowClear: true,
          showSearch: true,
          placeholder: '请选择',
        },
      },
      {
        title: '二级分类',
        dataIndex: 'levelTwo',
        hideInTable: true,
        fieldProps: {
          allowClear: true,
          placeholder: '标签名称关键词',
        },
      },
      {
        title: '三级分类',
        dataIndex: 'levelThree',
        hideInTable: true,
        fieldProps: {
          allowClear: true,
          placeholder: '标签名称关键词',
        },
      },
      {
        title: '标签名称',
        dataIndex: 'name',
        hideInSearch: true,
        width: 400,
        render: (_, record) => <TagNameCell record={record} />,
      },
      {
        title: '标签编码',
        dataIndex: 'code',
        hideInSearch: true,
        width: 120,
        copyable: true,
        ellipsis: true,
      },
      {
        title: '标签描述',
        dataIndex: 'desc',
        hideInSearch: true,
        ellipsis: true,
        width: 200,
      },
      {
        title: '创建时间',
        dataIndex: 'createAt',
        hideInSearch: true,
        width: 168,
        ellipsis: true,
      },
      {
        title: '创建人',
        dataIndex: 'createBy',
        hideInSearch: true,
        width: 100,
        ellipsis: true,
      },
      {
        title: '更新时间',
        dataIndex: 'updateAt',
        hideInSearch: true,
        width: 168,
        ellipsis: true,
      },
      {
        title: '更新人',
        dataIndex: 'updateBy',
        hideInSearch: true,
        width: 100,
        ellipsis: true,
      },
      {
        title: '操作',
        valueType: 'option',
        hideInSearch: true,
        width: 140,
        fixed: 'right',
        render: (_, record) => {
          const nodes = [
            <AuthWrapper key="edit" auth={['B00000029']}>
              <a onClick={() => openEdit(record)}>
                编辑
              </a>
            </AuthWrapper>,
          ]
          if (record.level !== 0) {
            nodes.push(
              <AuthWrapper key="del" auth={['B00000029']}>
                <a onClick={() => onDelete(record)}>
                  删除
                </a>
              </AuthWrapper>
            )
          }
          return nodes
        },
      },
    ],
    [levelOneOptions]
  )

  return (
    <div className="main-con">
      <ProTable
        headerTitle="API 标签库"
        rowKey="code"
        actionRef={actionRef}
        columns={columns}
        tableClassName="api-tag-library-tree-table"
        scroll={{ x: 1560 }}
        expandable={{
          defaultExpandAllRows: true,
          childrenColumnName: 'children',
          indentSize: 0,
          expandIcon: (props) => <TagTreeExpandIcon {...props} />,
        }}
        pagination={{
          // 勿用固定 pageSize，否则分页条数切换会被每次渲染拉回默认
          defaultPageSize: 20,
          pageSizeOptions: ['10', '20', '50', '100'],
          showSizeChanger: true,
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          collapseRender: false,
        }}
        options={{
          search: false,
          reload: true,
          setting: true,
          density: true,
        }}
        toolBarRender={() => [
          <AuthWrapper key="add" auth={['B00000029']}>
            <Button type="primary" onClick={openCreate}>
              新建
            </Button>
          </AuthWrapper>,
        ]}
        request={async (params) => {
          const body = {
            levelOne: params.levelOne || '',
            levelTwo: params.levelTwo || '',
            levelThree: params.levelThree || '',
            pageNo: params.current || 1,
            pageSize: params.pageSize || 20,
          }
          const res = await getApiTagList(body)
          if (res?.code === '0' && res.body) {
            return {
              data: res.body.rows || [],
              success: true,
              total: res.body.totalResults ?? 0,
            }
          }
          return { data: [], success: false, total: 0 }
        }}
      />

      <Modal
        title="画像标签管理"
        open={modalOpen}
        width={520}
        destroyOnClose
        confirmLoading={submitting}
        onCancel={() => setModalOpen(false)}
        onOk={handleModalOk}
        okText="保存">
        <Form form={form} layout="vertical" preserve={false} style={{ marginTop: 12 }}>
          {modalMode === 'edit' && editingRecord ? (
            <Form.Item label="标签编码">
              <span>{editingRecord.code}</span>
            </Form.Item>
          ) : null}
          {showParentField ? (
            <Form.Item
              label="父级"
              name="parentCode"
              rules={[
                {
                  validator: (_, v) => {
                    const code = pickParentCodeFromForm(v)
                    if (!code) {
                      return Promise.reject(new Error('请选择父级节点'))
                    }
                    return Promise.resolve()
                  },
                },
              ]}>
              <TreeSelect
                labelInValue
                treeData={parentTreeData}
                showSearch
                treeNodeFilterProp="title"
                placeholder="请选择父级节点"
                allowClear={modalMode === 'edit'}
                treeDefaultExpandAll
                style={{ width: '100%' }}
                dropdownStyle={{ maxHeight: 360, overflow: 'auto' }}
                onChange={(val) => {
                  if (!val || val.value == null || val.value === '') {
                    form.setFieldValue('parentCode', undefined)
                    return
                  }
                  const code = String(val.value)
                  const path = getParentNamePathByCode(newData, code)
                  form.setFieldValue('parentCode', {
                    value: code,
                    label: path || (typeof val.label === 'string' ? val.label : '') || code,
                  })
                }}
              />
            </Form.Item>
          ) : null}
          <Form.Item
            label="分类名称"
            name="name"
            rules={[{ required: true, message: '请输入分类名称' }]}>
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item label="备注" name="desc">
            <Input.TextArea rows={4} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default MyHocPage(ApiTagLibraryPage)
