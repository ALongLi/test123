import { ToolBar } from '@antv/g6'
import {
  ZoomInOutlined,
  ZoomOutOutlined,
  CompressOutlined,
  FullscreenOutlined
} from '@ant-design/icons'
import ReactDOM from 'react-dom'

export function customizedToolBar(flowContainer) {
  const toolContainer = document.createElement('div')
  toolContainer.id = 'toolbarContainer'
  flowContainer.insertBefore(toolContainer, flowContainer.firstChild)

  // toolbar列表
  const toolList = [
    { icon: <ZoomInOutlined />, action: 'zoomIn', title: '放大' },
    { icon: <ZoomOutOutlined />, action: 'zoomOut', title: '缩小' },
    { icon: <CompressOutlined />, action: 'adaptive', title: '自适应' },
    { icon: <FullscreenOutlined />, action: 'fullScreen', title: '切换全屏' },
  ];

  const customizedToolBar = new ToolBar({
    container: toolContainer,
    getGraph: () => customizedToolBar.graph,
    getContent: () => {
      const wrapper = document.createElement('div')
      wrapper.style.display = 'flex'
      wrapper.style.gap = '8px'

      toolList.forEach(({ icon, action, title }) => {
        const btn = document.createElement('div')
        btn.className = 'toolbar-btn'
        btn.title = title
        btn.style.cursor = 'pointer'
        btn.style.padding = '4px'
        btn.style.borderRadius = '4px'
        btn.style.transition = 'all 0.3s'

        // 添加悬停效果
        btn.addEventListener('mouseenter', () => {
          btn.style.background = '#f5f5f5'
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'transparent'
        });

        // 使用 ReactDOM 渲染图标
        const iconContainer = document.createElement('div')
        ReactDOM.render(icon, iconContainer)

        // 绑定点击事件
        btn.addEventListener('click', () => {
          // console.log('00000', customizedToolBar.graph) // 直接通过实例获取)
          const currentGraph = customizedToolBar.graph
          if (currentGraph) {
            switch (action) {
              case 'zoomIn': //
                currentGraph.zoom(1.2)
                break;
              case 'zoomOut':
                currentGraph.zoom(0.8)
                break;
              case 'adaptive':
                // currentGraph.fitView()
                // 左右居中，上方具体top 20px就行了

                break;
              case 'fullScreen':
                const fullEl = document.querySelector('#container')
                // console.log('切换全屏', fullEl, fullEl.className)
                if (document.fullscreenElement) { //缩回原始大小
                  // console.log('原始大小--',fullEl.offsetWidth, fullEl.offsetHeight)
                  fullEl.className = fullEl.className.replace('fullScreenCustom', '')
                  document.exitFullscreen()
                  // currentGraph.changeSize(fullEl.offsetWidth, fullEl.offsetHeight)
                  // 改变画布
                } else { //全屏
                  // console.log('全屏--',fullEl.offsetWidth, fullEl.offsetHeight)
                  fullEl.className = `${fullEl.className} fullScreenCustom`
                  fullEl.requestFullscreen()
                  // currentGraph.changeSize(fullEl.offsetWidth, fullEl.offsetHeight)
                }

                break
            }
          }
        })

        btn.appendChild(iconContainer)
        wrapper.appendChild(btn)
      })

      return wrapper
    }
  })

  return customizedToolBar

}