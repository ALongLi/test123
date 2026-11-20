import React, { useMemo, useRef, useState } from 'react'
import { Button, Drawer, Input, message, Modal, Table, Tag, Tooltip } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import './EnumValueMaintain.scss'

/* ===================== 枚举值维护 ===================== */
const ENUM_INLINE_MAX = 50
const ENUM_DRAWER_MAX = 1000
const ENUM_DRAWER_THRESHOLD = 10
const ENUM_DRAWER_PAGE_SIZE = 20
const ENUM_IMPORT_PREVIEW_LIMIT = 100
const ENUM_TEXT_MAX_LENGTH = 64

/** 格式化枚举列表 */
const normalizeEnumList = (list) =>
  (Array.isArray(list) ? list : []).map((item) => ({
    enumKey: String(item?.enumKey ?? ''),
    desc: String(item?.desc ?? ''),
  }))

const trimEnumList = (list) =>
  list.map((item) => ({ enumKey: item.enumKey.trim(), desc: item.desc.trim() }))

/** 校验枚举列表：值、含义必填，枚举值不可重复 */
const validateEnumList = (list) => {
  const enumKeyIndexMap = new Map()
  for (let index = 0; index < list.length; index++) {
    const enumKey = list[index].enumKey.trim()
    const desc = list[index].desc.trim()
    if (!enumKey) return { index, field: 'enumKey', msg: '请输入枚举值' }
    if (!desc) return { index, field: 'desc', msg: '请输入含义' }
    if (enumKeyIndexMap.has(enumKey)) {
      return { index, field: 'enumKey', msg: `枚举值「${enumKey}」重复，请修改` }
    }
    enumKeyIndexMap.set(enumKey, index)
  }
  return null
}

/** 只按第一个分隔符切分，含义中的逗号会被保留 */
const splitEnumImportLine = (line) => {
  const matched = line.match(/^([\s\S]*?)\s*[,，\t|;；]\s*([\s\S]*)$/)
  return matched ? [matched[1], matched[2]] : [line]
}

/** 解析批量导入文本，并与现有枚举比对出新增/更新/无变化/错误 */
const parseEnumImport = (text, existing) => {
  const descByEnumKey = new Map()
  existing.forEach((item) => descByEnumKey.set(item.enumKey, item.desc))

  const rows = []
  const seenLineMap = new Map()
  const counts = { new: 0, update: 0, same: 0, error: 0 }

  text.split(/\r?\n/).forEach((raw, lineIndex) => {
    const line = raw.trim()
    if (!line) return
    const [rawEnumKey = '', rawDesc = ''] = splitEnumImportLine(line)
    const enumKey = rawEnumKey.trim()
    const desc = rawDesc.trim()
    let status = 'new'
    let note = ''

    if (!enumKey) {
      status = 'error'
      note = '枚举值为空'
    } else if (seenLineMap.has(enumKey)) {
      status = 'error'
      note = `与第 ${seenLineMap.get(enumKey)} 行枚举值重复`
    } else if (!desc) {
      status = 'error'
      note = '缺少含义，需用逗号 / 制表符分隔两列'
    } else if (enumKey.length > ENUM_TEXT_MAX_LENGTH) {
      status = 'error'
      note = `枚举值超过 ${ENUM_TEXT_MAX_LENGTH} 字符`
    } else if (desc.length > ENUM_TEXT_MAX_LENGTH) {
      status = 'error'
      note = `含义超过 ${ENUM_TEXT_MAX_LENGTH} 字符`
    } else if (!descByEnumKey.has(enumKey)) {
      status = 'new'
    } else if (descByEnumKey.get(enumKey) === desc) {
      status = 'same'
    } else {
      status = 'update'
      note = `原含义：${descByEnumKey.get(enumKey)}`
    }

    if (status !== 'error') seenLineMap.set(enumKey, lineIndex + 1)
    counts[status] += 1
    rows.push({ line: lineIndex + 1, enumKey, desc, status, note })
  })

  return { rows, counts }
}

/** 追加合并：新增项追加到末尾，更新项原地改含义，无变化/错误跳过 */
const mergeEnumImport = (list, rows) => {
  const next = list.map((item) => ({ ...item }))
  const indexByEnumKey = new Map(next.map((item, index) => [item.enumKey, index]))
  let added = 0
  let updated = 0

  rows.forEach((row) => {
    if (row.status === 'new') {
      indexByEnumKey.set(row.enumKey, next.length)
      next.push({ enumKey: row.enumKey, desc: row.desc })
      added += 1
    } else if (row.status === 'update') {
      const index = indexByEnumKey.get(row.enumKey)
      if (index !== undefined) {
        next[index] = { enumKey: row.enumKey, desc: row.desc }
        updated += 1
      }
    }
  })

  return { list: next, added, updated }
}

const ENUM_IMPORT_STATUS_META = {
  new: { label: '新增', color: 'success' },
  update: { label: '更新', color: 'processing' },
  same: { label: '无变化', color: 'default' },
  error: { label: '错误', color: 'error' },
}

/**
 * 枚举值维护：≤10 组单元格内联编辑，>10 组打开右侧抽屉；
 * 两种模式均支持批量导入。
 */
function EnumValueMaintain({ value, onChange, disabled, fieldName, fieldDesc, type = 'edit' }) {
  const viewOnly = type === 'view'
  const enumList = useMemo(() => normalizeEnumList(value), [value])

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState([])
  const [error, setError] = useState(null)
  const inlineInputRefs = useRef({})

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerDraft, setDrawerDraft] = useState([])
  const [drawerError, setDrawerError] = useState(null)
  const [drawerDirty, setDrawerDirty] = useState(false)
  const [drawerQuery, setDrawerQuery] = useState('')
  const [drawerPage, setDrawerPage] = useState(1)

  const [importOpen, setImportOpen] = useState(false)
  const [importTarget, setImportTarget] = useState('inline')
  const [importStage, setImportStage] = useState('paste')
  const [importText, setImportText] = useState('')
  const [importRows, setImportRows] = useState([])
  const [importOnlyError, setImportOnlyError] = useState(false)

  const stopPropagation = (event) => event.stopPropagation()

  const openEditor = () => {
    if (disabled) return
    if (enumList.length > ENUM_DRAWER_THRESHOLD) {
      setDrawerDraft(
        enumList.length ? enumList.map((item) => ({ ...item })) : [{ enumKey: '', desc: '' }]
      )
      setDrawerError(null)
      setDrawerDirty(false)
      setDrawerQuery('')
      setDrawerPage(1)
      setDrawerOpen(true)
      return
    }
    setDraft(enumList.length ? enumList.map((item) => ({ ...item })) : [{ enumKey: '', desc: '' }])
    setError(null)
    setEditing(true)
  }

  /* ---------- 内联编辑 ---------- */
  const updateDraftPair = (index, field, fieldValue) => {
    setDraft((prev) =>
      prev.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: fieldValue } : item))
    )
    setError((prev) => (prev && prev.index === index && prev.field === field ? null : prev))
  }

  const focusInlineInput = (index, field) => {
    inlineInputRefs.current[`${index}-${field}`]?.focus?.()
  }

  const addInlinePair = () => {
    if (viewOnly) return
    if (draft.length >= ENUM_INLINE_MAX) {
      message.warning(`内联最多维护 ${ENUM_INLINE_MAX} 组，更多请使用批量导入`)
      return
    }
    const nextIndex = draft.length
    setDraft((prev) => [...prev, { enumKey: '', desc: '' }])
    setError(null)
    setTimeout(() => focusInlineInput(nextIndex, 'enumKey'), 0)
  }

  const removeInlinePair = (index) => {
    if (viewOnly) return
    setDraft((prev) => {
      const next = prev.filter((_, itemIndex) => itemIndex !== index)
      return next.length ? next : [{ enumKey: '', desc: '' }]
    })
    setError(null)
  }

  const cancelInlineEdit = () => {
    setEditing(false)
    setDraft([])
    setError(null)
  }

  const saveInlineEdit = () => {
    if (viewOnly) {
      message.warning('查看模式下无法保存修改')
      return
    }
    const validEntries = draft
      .map((item, index) => ({ ...item, __index: index }))
      .filter((item) => item.enumKey.trim() || item.desc.trim())
    const cleanList = trimEnumList(validEntries)
    if (!cleanList.length) {
      onChange([])
      setEditing(false)
      setError(null)
      message.success('已清空该字段的枚举值')
      return
    }
    const validateError = validateEnumList(cleanList)
    if (validateError) {
      // 空行会被过滤，错误下标需映射回草稿中的真实位置
      setError({
        ...validateError,
        index: validEntries[validateError.index]?.__index ?? 0,
      })
      return
    }
    onChange(cleanList)
    setEditing(false)
    setError(null)
    message.success(`已保存 ${cleanList.length} 组枚举值`)
  }

  const handleInlineKeyDown = (event, index, field) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelInlineEdit()
      return
    }
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (field === 'enumKey') {
      focusInlineInput(index, 'desc')
      return
    }
    addInlinePair()
  }

  /* ---------- 抽屉 ---------- */
  const closeDrawer = (force = false) => {
    if (!force && drawerDirty) {
      Modal.confirm({
        title: '放弃修改',
        content: '有未保存的修改，确定关闭吗？',
        okText: '放弃',
        cancelText: '继续编辑',
        onOk: () => {
          setDrawerOpen(false)
          setDrawerDirty(false)
          setDrawerError(null)
        },
      })
      return
    }
    setDrawerOpen(false)
    setDrawerDirty(false)
    setDrawerError(null)
  }

  const updateDrawerPair = (index, field, fieldValue) => {
    setDrawerDraft((prev) =>
      prev.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: fieldValue } : item))
    )
    setDrawerDirty(true)
    setDrawerError((prev) => (prev && prev.index === index && prev.field === field ? null : prev))
  }

  const addDrawerPair = () => {
    if (viewOnly) return
    if (drawerDraft.length >= ENUM_DRAWER_MAX) {
      message.warning(`单个字段最多维护 ${ENUM_DRAWER_MAX} 组`)
      return
    }
    const nextIndex = drawerDraft.length
    setDrawerDraft((prev) => [...prev, { enumKey: '', desc: '' }])
    setDrawerDirty(true)
    setDrawerError(null)
    setDrawerQuery('')
    setDrawerPage(Math.floor(nextIndex / ENUM_DRAWER_PAGE_SIZE) + 1)
  }

  const removeDrawerPair = (index) => {
    if (viewOnly) return
    setDrawerDraft((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
    setDrawerDirty(true)
    setDrawerError(null)
  }

  const clearDrawer = () => {
    if (viewOnly) return
    Modal.confirm({
      title: '清空枚举值',
      content: `将清空草稿中的全部 ${drawerDraft.length} 项枚举值，确定吗？`,
      okText: '清空',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        setDrawerDraft([])
        setDrawerDirty(true)
        setDrawerError(null)
        setDrawerQuery('')
        setDrawerPage(1)
      },
    })
  }

  const saveDrawer = () => {
    if (viewOnly) {
      message.warning('查看模式下无法保存修改')
      return
    }
    const validEntries = drawerDraft
      .map((item, index) => ({ ...item, __index: index }))
      .filter((item) => item.enumKey.trim() || item.desc.trim())
    const cleanList = trimEnumList(validEntries)

    if (!cleanList.length) {
      Modal.confirm({
        title: '清空枚举值',
        content: '将清空该字段的全部枚举值，确定吗？',
        okText: '清空',
        okButtonProps: { danger: true },
        cancelText: '取消',
        onOk: () => {
          onChange([])
          closeDrawer(true)
          message.success('已清空该字段的枚举值')
        },
      })
      return
    }

    const validateError = validateEnumList(cleanList)
    if (validateError) {
      const realIndex = validEntries[validateError.index]?.__index ?? 0
      setDrawerQuery('')
      setDrawerPage(Math.floor(realIndex / ENUM_DRAWER_PAGE_SIZE) + 1)
      setDrawerError({ ...validateError, index: realIndex })
      return
    }

    onChange(cleanList)
    closeDrawer(true)
    message.success(`已保存 ${cleanList.length} 组枚举值`)
  }

  const filteredDrawerRows = useMemo(() => {
    const keyword = drawerQuery.trim().toLowerCase()
    return drawerDraft
      .map((item, index) => ({ ...item, __index: index }))
      .filter((item) => {
        if (!keyword) return true
        return (
          item.enumKey.toLowerCase().includes(keyword) || item.desc.toLowerCase().includes(keyword)
        )
      })
  }, [drawerDraft, drawerQuery])

  const drawerPageCount = Math.max(1, Math.ceil(filteredDrawerRows.length / ENUM_DRAWER_PAGE_SIZE))
  const currentDrawerPage = Math.min(Math.max(drawerPage, 1), drawerPageCount)
  const drawerPageRows = filteredDrawerRows.slice(
    (currentDrawerPage - 1) * ENUM_DRAWER_PAGE_SIZE,
    currentDrawerPage * ENUM_DRAWER_PAGE_SIZE
  )

  /* ---------- 批量导入 ---------- */
  const openImport = (target) => {
    if (viewOnly) {
      message.warning('查看模式下无法导入')
      return
    }
    setImportTarget(target)
    setImportStage('paste')
    setImportText('')
    setImportRows([])
    setImportOnlyError(false)
    setImportOpen(true)
  }

  const importLineCount = useMemo(() => parseEnumImport(importText, []).rows.length, [importText])

  const importCounts = useMemo(
    () =>
      importRows.reduce(
        (acc, row) => {
          acc[row.status] += 1
          return acc
        },
        { new: 0, update: 0, same: 0, error: 0 }
      ),
    [importRows]
  )

  const importSource = importTarget === 'drawer' ? drawerDraft : draft
  const importExistingCount = importSource.filter(
    (item) => item.enumKey.trim() || item.desc.trim()
  ).length

  const handleParseImport = () => {
    const existing = trimEnumList(
      importSource.filter((item) => item.enumKey.trim() || item.desc.trim())
    )
    const { rows } = parseEnumImport(importText, existing)
    if (!rows.length) {
      message.warning('没有可解析的内容')
      return
    }
    setImportRows(rows)
    setImportStage('preview')
    setImportOnlyError(false)
  }

  const handleConfirmImport = () => {
    const existing = trimEnumList(
      importSource.filter((item) => item.enumKey.trim() || item.desc.trim())
    )
    const { list, added, updated } = mergeEnumImport(existing, importRows)
    if (importTarget === 'drawer') {
      setDrawerDraft(list)
      setDrawerDirty(true)
      setDrawerError(null)
      setDrawerQuery('')
      setDrawerPage(Math.max(1, Math.ceil(list.length / ENUM_DRAWER_PAGE_SIZE)))
    } else {
      setDraft(list)
      setError(null)
    }
    setImportOpen(false)
    message.success(`已导入 ${added + updated} 条（新增 ${added} · 更新 ${updated}）`)
  }

  const importValidCount = importCounts.new + importCounts.update
  const importPreviewRows = (
    importOnlyError ? importRows.filter((row) => row.status === 'error') : importRows
  ).slice(0, ENUM_IMPORT_PREVIEW_LIMIT)

  /* ---------- 渲染 ---------- */
  const renderImportModal = () => (
    <Modal
      title="批量导入枚举值"
      open={importOpen}
      width={780}
      footer={null}
      destroyOnClose
      onCancel={() => setImportOpen(false)}>
      {importStage === 'paste' ? (
        <div>
          <p className="enum-import-desc">
            每行一组，用逗号分隔「枚举值」和「含义」,可直接从 Excel 复制两列
          </p>
          <Input.TextArea
            className="enum-import-textarea"
            rows={10}
            value={importText}
            placeholder={'PHL,菲律宾\nMYS,马来西亚\nTHA,泰国'}
            onChange={(event) => setImportText(event.target.value)}
          />
          <div className="enum-import-meta">
            <span>
              已识别 <b>{importLineCount}</b> 行
            </span>
            <a onClick={() => setImportText('')}>清空</a>
          </div>
          <p className="enum-import-note">
            导入方式为追加合并：与现有 <b>{importExistingCount}</b>{' '}
            项合并，相同的枚举值会更新含义，现有项不会被删除。
          </p>
          <div className="enum-import-footer">
            <Button onClick={() => setImportOpen(false)}>取消</Button>
            {!viewOnly && (
              <Button type="primary" disabled={!importLineCount} onClick={handleParseImport}>
                解析并预览
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className="enum-import-stats">
            <span className="enum-stat">
              共 <b>{importRows.length}</b> 行
            </span>
            <span className="enum-stat enum-stat-new">
              新增 <b>{importCounts.new}</b>
            </span>
            <span className="enum-stat enum-stat-update">
              更新 <b>{importCounts.update}</b>
            </span>
            <span className="enum-stat">
              无变化 <b>{importCounts.same}</b>
            </span>
            <button
              type="button"
              className={`enum-stat enum-stat-error${importOnlyError ? ' active' : ''}`}
              onClick={() => setImportOnlyError((prev) => !prev)}>
              错误 <b>{importCounts.error}</b>
              {importCounts.error ? ' · 仅看错误' : ''}
            </button>
          </div>
          <Table
            size="small"
            rowKey="line"
            dataSource={importPreviewRows}
            pagination={false}
            scroll={{ y: 340 }}
            locale={{ emptyText: '没有符合条件的行' }}
            columns={[
              { title: '行号', dataIndex: 'line', width: 64 },
              {
                title: '状态',
                dataIndex: 'status',
                width: 88,
                render: (status) => {
                  const meta = ENUM_IMPORT_STATUS_META[status]
                  return <Tag color={meta.color}>{meta.label}</Tag>
                },
              },
              { title: '枚举值', dataIndex: 'enumKey', width: '26%', ellipsis: true },
              { title: '含义', dataIndex: 'desc', ellipsis: true },
              { title: '说明', dataIndex: 'note', width: '24%', ellipsis: true },
            ]}
          />
          {importRows.length > ENUM_IMPORT_PREVIEW_LIMIT && (
            <p className="enum-import-trunc">
              仅预览前 {ENUM_IMPORT_PREVIEW_LIMIT} 行，其余将一并处理
            </p>
          )}
          <div className="enum-import-footer">
            <Button onClick={() => setImportStage('paste')}>返回修改</Button>
            {!viewOnly && (
              <Button type="primary" disabled={!importValidCount} onClick={handleConfirmImport}>
                确认导入 {importValidCount} 条
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  )

  const renderDrawer = () => (
    <Drawer
      title="枚举值维护"
      open={drawerOpen}
      width={680}
      onClose={() => closeDrawer()}
      footer={
        <div className="enum-drawer-footer">
          <span className="enum-count">
            共 {drawerDraft.length} 项{drawerDirty ? ' · 未保存' : ''}
          </span>
          <div className="enum-drawer-pager">
            <Button
              size="small"
              disabled={currentDrawerPage <= 1}
              onClick={() => setDrawerPage(currentDrawerPage - 1)}>
              上一页
            </Button>
            <span>
              {currentDrawerPage} / {drawerPageCount}
            </span>
            <Button
              size="small"
              disabled={currentDrawerPage >= drawerPageCount}
              onClick={() => setDrawerPage(currentDrawerPage + 1)}>
              下一页
            </Button>
          </div>
          <span className="enum-spacer" />
          <Button onClick={() => closeDrawer()}>取消</Button>
          {!viewOnly && (
            <Button type="primary" onClick={saveDrawer}>
              保存
            </Button>
          )}
        </div>
      }>
      <div className="enum-drawer-sub">
        字段 <code>{fieldName || '-'}</code>
        {fieldDesc ? ` · ${fieldDesc}` : ''}
      </div>
      <div className="enum-drawer-toolbar">
        <Input
          allowClear
          placeholder="搜索枚举值或含义"
          value={drawerQuery}
          onChange={(event) => {
            setDrawerQuery(event.target.value)
            setDrawerPage(1)
          }}
        />
        {!viewOnly && (
          <>
            <Button onClick={addDrawerPair}>+ 添加一组</Button>
            <Button onClick={() => openImport('drawer')}>批量导入</Button>
            <Button danger onClick={clearDrawer}>
              清空
            </Button>
          </>
        )}
      </div>
      {drawerError && <div className="enum-error">{drawerError.msg}</div>}
      <Table
        className="enum-drawer-table"
        size="small"
        rowKey="__index"
        dataSource={drawerPageRows}
        pagination={false}
        locale={{
          emptyText: drawerQuery
            ? '没有匹配的枚举值'
            : '暂无枚举值，可点「添加一组」或「批量导入」',
        }}
        columns={[
          { title: '序号', width: 56, render: (_, row) => row.__index + 1 },
          {
            title: '枚举值',
            width: '34%',
            render: (_, row) => (
              <Input
                size="small"
                value={row.enumKey}
                maxLength={ENUM_TEXT_MAX_LENGTH}
                placeholder="枚举值"
                status={
                  drawerError?.index === row.__index && drawerError?.field === 'enumKey'
                    ? 'error'
                    : undefined
                }
                onChange={(event) => updateDrawerPair(row.__index, 'enumKey', event.target.value)}
              />
            ),
          },
          {
            title: '含义',
            render: (_, row) => (
              <Input
                size="small"
                value={row.desc}
                maxLength={ENUM_TEXT_MAX_LENGTH}
                placeholder="含义"
                status={
                  drawerError?.index === row.__index && drawerError?.field === 'desc'
                    ? 'error'
                    : undefined
                }
                onChange={(event) => updateDrawerPair(row.__index, 'desc', event.target.value)}
              />
            ),
          },
          {
            title: '',
            width: 48,
            render: (_, row) =>
              !viewOnly && (
                <Button
                  type="text"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => removeDrawerPair(row.__index)}
                />
              ),
          },
        ]}
      />
    </Drawer>
  )

  const renderView = () => {
    const isLarge = enumList.length > ENUM_DRAWER_THRESHOLD
    if (disabled) {
      //禁用的
      return (
        <Tooltip title="Map 类型不支持按枚举值维护">
          <span className="enum-cell-na" onClick={stopPropagation}>
            —
          </span>
        </Tooltip>
      )
    }
    if (editing) {
      //编辑状态
      return (
        <>
          <div className="enum-editor" onClick={stopPropagation}>
            <div className="enum-editor-head">
              <span>枚举值</span>
              <span>含义</span>
              <span />
            </div>
            <div className="enum-editor-list">
              {draft.map((item, index) => (
                <div className="enum-pair" key={index}>
                  <Input
                    ref={(element) => {
                      inlineInputRefs.current[`${index}-enumKey`] = element
                    }}
                    size="small"
                    value={item.enumKey}
                    maxLength={ENUM_TEXT_MAX_LENGTH}
                    placeholder="枚举值"
                    status={
                      error?.index === index && error?.field === 'enumKey' ? 'error' : undefined
                    }
                    onChange={(event) => updateDraftPair(index, 'enumKey', event.target.value)}
                    onKeyDown={(event) => handleInlineKeyDown(event, index, 'enumKey')}
                  />
                  <Input
                    ref={(element) => {
                      inlineInputRefs.current[`${index}-desc`] = element
                    }}
                    size="small"
                    value={item.desc}
                    maxLength={ENUM_TEXT_MAX_LENGTH}
                    placeholder="含义"
                    status={error?.index === index && error?.field === 'desc' ? 'error' : undefined}
                    onChange={(event) => updateDraftPair(index, 'desc', event.target.value)}
                    onKeyDown={(event) => handleInlineKeyDown(event, index, 'desc')}
                  />
                  {!viewOnly && (
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeInlinePair(index)}
                    />
                  )}
                </div>
              ))}
            </div>
            {error && <div className="enum-error">{error.msg}</div>}
            <div className="enum-editor-foot">
              {!viewOnly && (
                <>
                  <a onClick={addInlinePair}>+ 添加一组</a>
                  <a onClick={() => openImport('inline')}>批量导入</a>
                </>
              )}
              <span className="enum-count">共 {draft.length} 组</span>
              <span className="enum-spacer" />
              <Button size="small" onClick={cancelInlineEdit}>
                取消
              </Button>
              {!viewOnly && (
                <Button size="small" type="primary" onClick={saveInlineEdit}>
                  保存
                </Button>
              )}
            </div>
          </div>
          {renderImportModal()}
        </>
      )
    }

    return (
      <>
        <div
          className={`enum-cell`}
          onClick={(event) => {
            event.stopPropagation()
            openEditor()
          }}>
          {!enumList.length ? (
            <span className="enum-cell-empty">
              未维护
              {type=='edit' && <span className="enum-cell-link">+ 维护</span>}
            </span>
          ) : (
            <>
              {isLarge && (
                <div className="enum-count-chip">
                  已维护 <b>{enumList.length}</b> 项
                </div>
              )}
              {enumList.slice(0, 2).map((item, index) => (
                <div className="enum-pair-view" key={`${item.enumKey}-${index}`}>
                  <span className="enum-value-tag" title={item.enumKey}>
                    {item.enumKey}
                  </span>
                  <span className="enum-label" title={item.desc}>
                    {item.desc}
                  </span>
                </div>
              ))}
              {isLarge ? (
                <span className="enum-more-link">查看全部 {enumList.length} 项</span>
              ) : enumList.length > 2 ? (
                <span className="enum-more">还有 {enumList.length - 2} 项…</span>
              ) : null}
            </>
          )}
        </div>
        {renderDrawer()}
        {renderImportModal()}
      </>
    )
  }

  return <>{renderView()}</>
}

export default EnumValueMaintain
