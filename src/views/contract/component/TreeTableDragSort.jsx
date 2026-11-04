import React, { createContext, useContext, useMemo } from 'react'
import { HolderOutlined } from '@ant-design/icons'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { message } from 'antd'

const ROOT_PARENT_KEY = '__ROOT__'
const RowDragContext = createContext({})

/** 收集树中全部节点 key（供 SortableContext 使用） */
export function flattenTreeKeys(nodes = [], getKey = (n) => n.id) {
  const keys = []
  const walk = (list) => {
    if (!Array.isArray(list)) return
    list.forEach((node) => {
      const key = getKey(node)
      if (key !== undefined && key !== null && key !== '') {
        keys.push(key)
      }
      if (node.children?.length) {
        walk(node.children)
      }
    })
  }
  walk(nodes)
  return keys
}

const findSiblingContainer = (nodes, id, getKey, parentKey = ROOT_PARENT_KEY) => {
  for (const node of nodes || []) {
    if (getKey(node) === id) {
      return { parentKey, siblings: nodes }
    }
    if (node.children?.length) {
      const found = findSiblingContainer(node.children, id, getKey, getKey(node))
      if (found) return found
    }
  }
  return null
}

/**
 * 仅允许同父节点下的兄弟节点互换顺序；跨层级拖拽会提示并保持原数据
 */
export function reorderSameLevelTree(tree, activeId, overId, getKey = (n) => n.id) {
  if (!tree?.length || activeId === overId || overId == null) {
    return { nextTree: tree, changed: false }
  }

  const activeInfo = findSiblingContainer(tree, activeId, getKey)
  const overInfo = findSiblingContainer(tree, overId, getKey)
  if (!activeInfo || !overInfo) {
    return { nextTree: tree, changed: false }
  }
  if (activeInfo.parentKey !== overInfo.parentKey) {
    message.warning('仅支持同层级拖拽排序')
    return { nextTree: tree, changed: false }
  }

  const oldIndex = activeInfo.siblings.findIndex((item) => getKey(item) === activeId)
  const newIndex = overInfo.siblings.findIndex((item) => getKey(item) === overId)
  if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) {
    return { nextTree: tree, changed: false }
  }

  const targetParentKey = activeInfo.parentKey
  const reorder = (nodes, parentKey = ROOT_PARENT_KEY) => {
    if (parentKey === targetParentKey) {
      return arrayMove([...nodes], oldIndex, newIndex)
    }
    return nodes.map((node) => {
      if (!node.children?.length) return node
      return {
        ...node,
        children: reorder(node.children, getKey(node)),
      }
    })
  }

  return { nextTree: reorder(tree), changed: true }
}

export function DragHandle() {
  const { setActivatorNodeRef, listeners } = useContext(RowDragContext)
  return (
    <HolderOutlined
      ref={setActivatorNodeRef}
      style={{ cursor: 'grab', color: '#999', touchAction: 'none' }}
      {...listeners}
    />
  )
}

export function SortableBodyRow(props) {
  const rowKey = props['data-row-key']
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowKey })

  const style = {
    ...props.style,
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 9999, background: '#fafafa' } : {}),
  }

  const contextValue = useMemo(
    () => ({
      setActivatorNodeRef,
      listeners,
    }),
    [setActivatorNodeRef, listeners]
  )

  return (
    <RowDragContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </RowDragContext.Provider>
  )
}

export function TreeTableDndProvider({
  enabled,
  items,
  onDragEnd,
  children,
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  if (!enabled) {
    return children
  }

  return (
    <DndContext sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}
