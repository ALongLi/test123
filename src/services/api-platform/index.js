/**
 * 流量风控 / API 管理（rsk.flow.admin）接口
 * 域名 key：flowAdmin（见 index.html DOMAIN_MAP / QConfig domain.json）
 */
import { get, post } from '@/config/request'

/** 画像标签全量树（含 treeData / newData） */
const TAG_TREE_DATA_URL = 'flowAdmin/api/tag/treeData'

/** 分页查询 */
export function apiManagementPage(param) {
  return post({
    url: 'flowAdmin/api/management/page',
    param,
  })
}

/** API 唯一标识模糊搜索，query 为空时后端返回 [] */
export function searchApiIds(params) {
  return get({
    url: 'flowAdmin/api/management/searchApiIds',
    params: { query: params?.query ?? '' },
    showMsg: false,
  })
}

/** 详情 */
export function getApiManagementDetail(apiId) {
  return get({
    url: 'flowAdmin/api/management/detail',
    params: { apiId },
  })
}

/** 新增 */
export function createApiManagement(param) {
  return post({
    url: 'flowAdmin/api/management/create',
    param,
  })
}

/** 更新 */
export function updateApiManagement(param) {
  return post({
    url: 'flowAdmin/api/management/update',
    param,
  })
}

/** 数据抽样：返回 ES 完整跳转 URL */
export function getApiSampleUrl(apiId) {
  return get({
    url: 'flowAdmin/api/management/sample',
    params: { apiId },
    showMsg: false,
  })
}

/** 批量更新画像标签（异步写库，见 1.8 batchUpdateTags） */
export function batchUpdateApiTags(param) {
  return post({
    url: 'flowAdmin/api/management/batchUpdateTags',
    param,
  })
}

/** 批量 AI 分析（同步预览，不写库，见 1.9 batchAiAnalysis） */
export function batchAiAnalysis(param) {
  return post({
    url: 'flowAdmin/api/management/batchAiAnalysis',
    param: {
      ...param,
      outputFields: ['ai_tag'],
    },
    showMsg: false,
  })
}

/**
 * 画像标签全量树形数据（下拉等）
 * GET /api/tag/treeData，body.treeData：name + desc；body.newData：仅 name，用于选父级等场景
 */
export function getTagTreeData() {
  return get({
    url: TAG_TREE_DATA_URL,
    showMsg: false,
  })
}

/** treeData → TreeSelect：title 为本级名称（下拉），fullPath 为根到当前（选中框用 treeNodeLabelProp） */
export function mapTreeDataToTreeSelectNodes(nodes, pathPrefix = '') {
  if (!nodes || !Array.isArray(nodes)) return []
  return nodes.map((n) => {
    const code = n.code ?? n.tagCode ?? n.value
    const name = n.name ?? n.label ?? ''
    const segment = name || String(code ?? '')
    const fullPath = pathPrefix ? `${pathPrefix}/${segment}` : segment
    const strCode = code != null ? String(code) : undefined
    const children = n.children?.length
      ? mapTreeDataToTreeSelectNodes(n.children, fullPath)
      : undefined
    return {
      title: segment,
      fullPath,
      value: strCode,
      key: strCode ?? fullPath,
      children,
    }
  })
}

/** 将 /api/tag/treeData 的 treeData 转为 Select options（按 name 路径拍平，节点含 desc 则拼进展示文案） */
export function flattenPortraitTagOptions(body) {
  const list = []
  const walkTreeData = (nodes, pathPrefix = '') => {
    if (!nodes || !Array.isArray(nodes)) return
    for (const n of nodes) {
      if (!n || typeof n !== 'object') continue
      const code = n.code ?? n.tagCode ?? n.value
      const name = n.name ?? n.label ?? ''
      const desc = n.desc
      const pathFromNames = pathPrefix ? `${pathPrefix} / ${name}` : name || String(code || '')
      const label = desc ? `${pathFromNames}（${desc}）` : pathFromNames
      if (code) {
        list.push({ value: String(code), label: label || String(code) })
      }
      if (n.children?.length) {
        walkTreeData(n.children, pathPrefix ? `${pathPrefix} / ${name}` : name)
      }
    }
  }
  const walkLegacy = (nodes, prefix = '') => {
    if (!nodes || !Array.isArray(nodes)) return
    for (const n of nodes) {
      if (!n || typeof n !== 'object') continue
      const code = n.code ?? n.tagCode ?? n.value
      const name = n.path ?? n.fullPath ?? n.name ?? n.label ?? ''
      const label = prefix ? `${prefix} / ${name}` : name || code
      if (code) {
        list.push({ value: String(code), label: label || String(code) })
      }
      if (n.children?.length) {
        walkLegacy(n.children, label)
      }
    }
  }
  if (!body) return list
  if (body.treeData && Array.isArray(body.treeData)) {
    walkTreeData(body.treeData)
    return list
  }
  if (Array.isArray(body)) {
    walkLegacy(body)
  } else if (body.tree) {
    walkLegacy(body.tree)
  } else if (body.rows) {
    walkLegacy(body.rows)
  } else if (body.data) {
    walkLegacy(body.data)
  }
  return list
}

/** newData 转 antd Cascader / TreeSelect 的 tree 节点（仅 name，无 desc） */
export function mapTagNewDataToTreeNodes(nodes) {
  if (!nodes || !Array.isArray(nodes)) return []
  return nodes.map((n) => ({
    title: n.name,
    label: n.name,
    value: n.code,
    key: n.code,
    children: n.children?.length ? mapTagNewDataToTreeNodes(n.children) : undefined,
  }))
}

/** 分页查询 API 标签库（顶级分页，rows 含完整子树） */
export function getApiTagList(param) {
  return post({
    url: 'flowAdmin/api/tag/list',
    param,
  })
}

/** 新建标签（父级为一级或二级 code，具体校验以后端为准） */
export function saveApiTag(param) {
  return post({
    url: 'flowAdmin/api/tag/save',
    param,
  })
}

/** 编辑标签 */
export function updateApiTag(param) {
  return post({
    url: 'flowAdmin/api/tag/update',
    param,
  })
}

/** 删除标签 */
export function deleteApiTag(code) {
  return get({
    url: `flowAdmin/api/tag/delete/${encodeURIComponent(code)}`,
    showMsg: false,
  })
}
