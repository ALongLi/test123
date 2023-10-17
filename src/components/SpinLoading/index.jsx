import ReactDOM from 'react-dom'
import { Spin } from 'antd'
import './index.scss'

function Loading(props = {}) {
  const defaultProp = Object.assign({}, { tip: '加载中...', size: 'large' }, { ...props })
  return <Spin {...defaultProp} />
}

// 显示loading
function showLoading() {
  let dom = document.createElement('div')
  dom.setAttribute('id', 'loading-comp')
  dom.setAttribute('class', 'loading-comp')
  document.body.appendChild(dom)
  ReactDOM.createRoot(dom).render(
    <>
      <div className="mask"></div>
      <div className="loading">
        <Spin tip="加载中..." size="large" />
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
