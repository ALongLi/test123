/**
 * 获取 public 目录下静态资源的完整 URL，支持 serverless 部署时的 CDN 注入。
 * @param {string} path 以 / 开头的路径，如 '/img/xxx.jpg'
 * @returns {string} 本地开发为 path，生产为 CDN 根路径 + path
 */
export function getPublicAssetUrl(path) {
  const base =
    typeof window !== 'undefined' && window.SERVERLESS_INJECT_PUBLIC_PATH
      ? window.SERVERLESS_INJECT_PUBLIC_PATH.replace(/\/$/, '')
      : ''
  const p = path.startsWith('/') ? path : `/${path}`
  return base ? `${base}${p}` : p
}
