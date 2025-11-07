import ReactDOM from 'react-dom/client'
import { Spin } from 'antd'
import './index.scss'

function Loading(props = {}) {
  const defaultProp = Object.assign({}, { tip: '加载中...', size: 'large' }, { ...props })
  return <Spin {...defaultProp} />
}

// 显示loading
function showLoading(param = {}) {
  const { tip = '', size = '' } = param
  const spinParam = { tip: tip || '加载中', size: size || 'large' }
  let dom = document.createElement('div')
  dom.setAttribute('id', 'loading-comp')
  dom.setAttribute('class', 'loading-comp')
  document.body.appendChild(dom)
  ReactDOM.createRoot(dom).render(
    <>
      <div className="mask"></div>
      <div className="loading">
        <Spin {...spinParam} />
      </div>
    </>
  )
}

// 隐藏loading
function hideLoading() {
  document.body.removeChild(document.getElementById('loading-comp'))
}
export { showLoading, hideLoading }
export default Loading
