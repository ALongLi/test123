/** API 管理编辑页 / 详情页共用：布局与画像标签树合并 */

export const apiTypeOptions = [
  { label: 'SOA', value: 'SOA' },
  { label: 'REST', value: 'REST' },
]

/** 接口区域（与分页筛选、创建/更新一致） */
export const apiRegionOptions = [
  { label: 'SHA', value: 'SHA' },
  { label: 'SGP', value: 'SGP' },
]

/**
 * 从 /api/tag/treeData 的 treeData 中提取一级分类（level === 0）的 name，去重
 */
export function extractLevelOneNameOptions(treeData) {
  const seen = new Set()
  const out = []
  const walk = (nodes) => {
    if (!Array.isArray(nodes)) return
    for (const n of nodes) {
      if (!n || typeof n !== 'object') continue
      const lv = n.level
      const isL0 = lv === 0 || lv === '0' || Number(lv) === 0
      if (isL0) {
        const name = String(n.name ?? n.label ?? '').trim()
        if (name && !seen.has(name)) {
          seen.add(name)
          out.push({ label: name, value: name })
        }
      }
      if (n.children?.length) walk(n.children)
    }
  }
  walk(treeData)
  return out
}

export const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
}

/** 画像标签：界面单选，表单与接口仍为单元素数组 */
export function normalizeTagCodesList(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return []
  return [String(arr[0])]
}

/** 首条 path 用于不在目录树中的占位节点标题 */
export function tagPathsForMerge(tagCodesNorm, tagPathsRaw) {
  const paths = Array.isArray(tagPathsRaw) ? tagPathsRaw : []
  if (!tagCodesNorm.length) return []
  const p0 = paths[0]
  return [p0 != null && p0 !== '' ? String(p0) : tagCodesNorm[0]]
}

function collectTreeValues(nodes, set) {
  if (!nodes?.length) return
  for (const n of nodes) {
    if (n.value != null) set.add(String(n.value))
    if (n.children?.length) collectTreeValues(n.children, set)
  }
}

/** 详情里已有但不在 catalog 树中的标签，补成根节点 */
export function mergeTagTreeData(treeNodes, detail) {
  const inTree = new Set()
  collectTreeValues(treeNodes, inTree)
  const codes = detail?.tagCodes || []
  const paths = detail?.tagPaths || []
  const extras = []
  codes.forEach((code, i) => {
    const key = String(code)
    if (!inTree.has(key)) {
      const pathLabel = paths[i] != null && paths[i] !== '' ? String(paths[i]) : ''
      const fullPath = pathLabel || key
      const idx = fullPath.lastIndexOf('/')
      const title = idx >= 0 ? fullPath.slice(idx + 1).trim() || key : fullPath
      extras.push({
        title,
        fullPath,
        value: key,
        key,
      })
    }
  })
  return extras.length ? [...extras, ...treeNodes] : treeNodes
}
