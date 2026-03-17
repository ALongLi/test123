import { useEffect, useState } from 'react'
import { Button, Card, Empty, Input, Layout, Menu, Modal, Table, Space, Tabs, Typography } from 'antd'
import { CodeOutlined, GlobalOutlined } from '@ant-design/icons'
import { CodeEditor } from '@/components/CodeEditor'
import './ScriptDebugPanel.scss'

/**
 * 脚本 Debug 响应详情面板（组件化）
 * @param {boolean} open - 是否显示弹窗
 * @param {() => void} onCancel - 关闭回调
 * @param {string} [traceLog] - Trace 报文（JSON 字符串）
 * @param {Array} [localVariables] - 全局/本地变量，多作用域数组
 * @param {Array} [loopVariables] - 循环变量，含 lineCode、debugLineNumber、LoopVariableInfo、nested
 * @param {string} [title='响应详情'] - 弹窗标题
 * @param {number} [width=1200] - 弹窗宽度
 */
export default function ScriptDebugPanel({
  open,
  onCancel,
  traceLog = '',
  localVariables = [],
  loopVariables = [],
  title = '响应详情',
  width = 1200,
}) {
  const [filterKeyword, setFilterKeyword] = useState('')
  /** 每次循环各自的搜索关键词：{ 'selectedLoopId-iterNum': keyword } */
  const [loopIterFilters, setLoopIterFilters] = useState({})
  const [selectedLoopId, setSelectedLoopId] = useState(null)
  const [debugDetailMode, setDebugDetailMode] = useState('global')
  const [activeSidebarKey, setActiveSidebarKey] = useState('global')
  const [menuOpenKeys, setMenuOpenKeys] = useState(['loops'])

  useEffect(() => {
    if (open) {
      setFilterKeyword('')
      setLoopIterFilters({})
      setSelectedLoopId(null)
      setDebugDetailMode('global')
      setActiveSidebarKey('global')
      setMenuOpenKeys(['loops'])
    }
  }, [open])

  /** 根据 path（如 '0'、'0-0'）从 loopVariables 中取对应循环节点 */
  const getLoopByPath = (loops, path) => {
    if (!loops || !path) return null
    const parts = path.split('-').map(Number)
    let node = loops[parts[0]]
    for (let i = 1; i < parts.length; i++) {
      node = node?.nested?.[parts[i]] ?? null
      if (!node) return null
    }
    return node
  }

  /** 选中循环时保持「循环变量」展开 */
  const getMenuOpenKeys = (selectedKey) => {
    if (!selectedKey || selectedKey === 'global') return ['loops']
    return ['loops']
  }

  /** 将循环树扁平为一层可点击项（带缩进），使每一层都可点击展示 */
  const getFlatLoopItems = () => {
    const items = []
    const walk = (loops, pathPrefix = '', depth = 0) => {
      (loops || []).forEach((loop, idx) => {
        const path = pathPrefix ? `${pathPrefix}-${idx}` : String(idx)
        items.push({ path, label: loop.lineCode, depth })
        if (loop.nested?.length) walk(loop.nested, path, depth + 1)
      })
    }
    walk(loopVariables)
    return items
  }

  /** 侧边栏菜单：全局 + 扁平化的循环列表（每层都可选） */
  const getSidebarMenuItems = () => {
    const flatLoops = getFlatLoopItems()
    const loopItems =
      flatLoops.length === 0
        ? [{ key: 'no-loop', label: '暂无循环变量', disabled: true }]
        : flatLoops.map(({ path, label, depth }) => ({
            key: path,
            label: (
              <span
                className="script-debug-panel__menu-loop-label"
                title={label}
                style={{ paddingLeft: depth * 16 }}
              >
                {label}
              </span>
            ),
          }))
    return [
      { key: 'global', icon: <GlobalOutlined />, label: '全局变量' },
      { key: 'loops', icon: <CodeOutlined />, label: '循环变量', children: loopItems },
    ]
  }

  /** 将 localVariables（多作用域）扁平为表格行 */
  const getGlobalTableData = () => {
    const tableData = []
      ; (localVariables || []).forEach((scope, index) => {
        if (scope && typeof scope === 'object') {
          Object.keys(scope).forEach((key) => {
            const info = scope[key]
            tableData.push({
              key: `${index}_${key}`,
              name: key,
              type: info?.typeName,
              value:
                typeof info?.value === 'object'
                  ? JSON.stringify(info?.value)
                  : String(info?.value ?? ''),
            })
          })
        }
      })
    if (filterKeyword) {
      const lower = filterKeyword.toLowerCase()
      return tableData.filter(
        (item) =>
          (item.name && item.name.toLowerCase().includes(lower)) ||
          (item.type && item.type.toLowerCase().includes(lower)) ||
          (item.value && item.value.toLowerCase().includes(lower))
      )
    }
    return tableData
  }

  return (
    <Modal
      width={width}
      title={title}
      open={open}
      onCancel={onCancel}
      zIndex={1100}
      styles={{ body: { height: 900, overflow: 'hidden' } }}
      footer={[
        <Button key="close" onClick={onCancel}>
          关闭
        </Button>,
      ]}>
      <div className="script-debug-panel">
        <Card size="small" className="script-debug-panel__editor-card" title="Trace 报文">
          <CodeEditor
            side={false}
            value={traceLog}
            showFooter={false}
            showHead={false}
            language="json"
            height={260}
          />
        </Card>
        <Layout className="script-debug-panel__main">
          <Layout.Sider width={280} theme="light" className="script-debug-panel__sider">
            <Menu
              mode="inline"
              selectedKeys={[activeSidebarKey]}
              openKeys={menuOpenKeys}
              onOpenChange={setMenuOpenKeys}
              style={{ height: '100%', borderRight: 0 }}
              items={getSidebarMenuItems()}
              onSelect={({ key }) => {
                if (key === 'no-loop') return
                setActiveSidebarKey(key)
                setMenuOpenKeys(getMenuOpenKeys(key))
                if (key === 'global') {
                  setDebugDetailMode('global')
                  setSelectedLoopId(null)
                } else {
                  setDebugDetailMode('loop')
                  setSelectedLoopId(key)
                }
              }}
            />
          </Layout.Sider>
          <Layout.Content className="script-debug-panel__content">
            <Card size="small" className="script-debug-panel__detail-card">
              <Typography.Title level={5} style={{ marginTop: 0, marginBottom: 16 }}>
                变量详情
              </Typography.Title>
              {debugDetailMode === 'global' && (
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Input.Search
                    placeholder="搜索变量名、类型或值"
                    allowClear
                    value={filterKeyword}
                    onChange={(e) => setFilterKeyword(e.target.value)}
                    style={{ maxWidth: 320 }}
                  />
                  {getGlobalTableData().length === 0 ? (
                    <Empty description="暂无全局变量" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : (
                    <Table
                      dataSource={getGlobalTableData()}
                      columns={[
                        { title: '变量名', dataIndex: 'name', key: 'name', width: 140, sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
                        { title: '值', dataIndex: 'value', key: 'value', ellipsis: true, sorter: (a, b) => (a.value || '').localeCompare(b.value || '') },
                        { title: '类型', dataIndex: 'type', key: 'type', width: 100, sorter: (a, b) => (a.type || '').localeCompare(b.type || '') },
                      ]}
                      pagination={false}
                      size="small"
                      rowKey="key"
                    />
                  )}
                </Space>
              )}
              {debugDetailMode === 'loop' && selectedLoopId !== null && (() => {
                const loopNode = getLoopByPath(loopVariables, selectedLoopId)
                const loopInfo = loopNode?.loopInfo
                if (!loopNode || !loopInfo || typeof loopInfo !== 'object') {
                  return <Empty description="无迭代数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                }
                const iterKeys = Object.keys(loopInfo).sort((a, b) => Number(a) - Number(b))
                const tabItems = iterKeys.map((iterNum) => {
                  const varsMap = loopInfo[iterNum]
                  if (!varsMap || typeof varsMap !== 'object')
                    return { key: iterNum, label: `第 ${iterNum} 次循环`, children: null }
                  const allRows = Object.entries(varsMap).map(([name, info]) => ({
                    key: `${iterNum}_${name}`,
                    name,
                    type: info?.typeName ?? '',
                    value:
                      typeof info?.value === 'object'
                        ? JSON.stringify(info?.value)
                        : String(info?.value ?? ''),
                  }))
                  const filterKey = `${selectedLoopId}-${iterNum}`
                  const iterKeyword = loopIterFilters[filterKey] ?? ''
                  const rows = iterKeyword
                    ? (() => {
                        const lower = iterKeyword.toLowerCase()
                        return allRows.filter(
                          (item) =>
                            (item.name && item.name.toLowerCase().includes(lower)) ||
                            (item.type && item.type.toLowerCase().includes(lower)) ||
                            (item.value && item.value.toLowerCase().includes(lower))
                        )
                      })()
                    : allRows
                  return {
                    key: iterNum,
                    label: (
                      <span className="script-debug-panel__loop-tab-label">第 {iterNum} 次循环</span>
                    ),
                    children: (
                      <div className="script-debug-panel__loop-tab-content">
                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                          <Input.Search
                            placeholder="搜索变量名、类型或值"
                            allowClear
                            value={iterKeyword}
                            onChange={(e) =>
                              setLoopIterFilters((prev) => ({ ...prev, [filterKey]: e.target.value }))
                            }
                            style={{ maxWidth: 320 }}
                          />
                          <Table
                            dataSource={rows}
                            columns={[
                              { title: '变量名', dataIndex: 'name', key: 'name', width: 120 },
                              { title: '值', dataIndex: 'value', key: 'value', ellipsis: true },
                              { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
                            ]}
                            pagination={false}
                            size="small"
                            rowKey="key"
                          />
                        </Space>
                      </div>
                    ),
                  }
                })
                return (
                  <div className="script-debug-panel__loop-tabs">
                    <Tabs tabPosition="left" items={tabItems.filter((t) => t.children != null)} />
                  </div>
                )
              })()}
            </Card>
          </Layout.Content>
        </Layout>
      </div>
    </Modal>
  )
}
