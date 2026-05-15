/**
 * 流量风控 / API 管理（rsk.flow.admin）接口
 * 域名 key：flowAdmin（见 index.html DOMAIN_MAP / QConfig domain.json）
 */
import { get, post } from '@/config/request'

const TAG_CATALOG_URL = 'flowAdmin/api/management/portraitTag/catalog'

/** 分页查询 */
export function apiManagementPage(param) {
  return post({
    url: 'flowAdmin/api/management/page',
    param,
  })
}

/** API 唯一标识下拉列表 */
export function getApiIdList() {
  return get({
    url: 'flowAdmin/api/management/apiIdList',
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

/** 批量更新画像标签（异步） */
export function batchUpdateApiTags(param) {
  return post({
    url: 'flowAdmin/api/management/batchUpdateTags',
    param,
  })
}

/**
 * 画像标签库下拉数据（若 swagger 路径与后端不一致，仅需改 TAG_CATALOG_URL）
 * body 支持：{ tree: [...] } 或 直接数组 [{ code, path/name/label, children }]
 */
export function getPortraitTagCatalog() {
  return get({
    url: TAG_CATALOG_URL,
    showMsg: false,
  })
}

/** 将画像标签 catalog 转为 Select options（会拍平树） */
export function flattenPortraitTagOptions(body) {
  const list = []
  const walk = (nodes, prefix = '') => {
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
        walk(n.children, label)
      }
    }
  }
  if (!body) return list
  if (Array.isArray(body)) {
    walk(body)
  } else if (body.tree) {
    walk(body.tree)
  } else if (body.rows) {
    walk(body.rows)
  } else if (body.data) {
    walk(body.data)
  }
  return list
}
