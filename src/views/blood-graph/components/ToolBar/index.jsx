import { ToolBar } from '@antv/g6'
import {
  ZoomInOutlined,
  ZoomOutOutlined,
  CompressOutlined,
  FullscreenOutlined,
  BorderVerticleOutlined,
  BorderBottomOutlined,
  BorderTopOutlined,
  ColumnHeightOutlined,
  SearchOutlined
} from '@ant-design/icons'
import ReactDOM from 'react-dom'
import { message } from 'antd'

export function customizedToolBar(flowContainer, onSubmit, setIsSearchModalShow) {
  const toolContainer = document.createElement('div')
  toolContainer.id = 'toolbarContainer'
  flowContainer.insertBefore(toolContainer, flowContainer.firstChild)

  // toolbar列表
  const toolList = [
    { icon: <ZoomInOutlined />, action: 'zoomIn', title: '放大' },
    { icon: <ZoomOutOutlined />, action: 'zoomOut', title: '缩小' },
    { icon: <SearchOutlined />, action: 'search', title: '搜索节点' },
    { icon: <CompressOutlined />, action: 'adaptive', title: '自适应' },
    { icon: <FullscreenOutlined />, action: 'fullScreen', title: '切换全屏' },
    { icon: <ColumnHeightOutlined />, action: 'showAllDependencies', title: '展示全部依赖关系' },
    { icon: <BorderBottomOutlined />, action: 'showParent', title: '仅展示依赖关系' },
    { icon: <BorderTopOutlined />, action: 'showChild', title: '仅展示被依赖关系' },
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
          const currentGraph = customizedToolBar.graph
          if (currentGraph) {
            switch (action) {
              case 'zoomIn': //
                currentGraph.zoom(1.2)
                break;
              case 'zoomOut':
                currentGraph.zoom(0.8)
                break;
              case 'search':
                setIsSearchModalShow(true)
                break;
              case 'adaptive':
                // currentGraph.fitView()
                // 计算距离、平移 =>效果:左右居中，上方具体top 20px就行了
                centerGraph(currentGraph)
                break;
              case 'fullScreen':
                const fullEl = document.querySelector('#blood_container')
                // console.log('切换全屏', fullEl, fullEl.className)
                if (document.fullscreenElement) { //缩回原始大小
                  // console.log('原始大小--',fullEl.offsetWidth, fullEl.offsetHeight)
                  fullEl.className = fullEl.className.replace('fullScreenCustom', '')
                  document.exitFullscreen()
                  // currentGraph.changeSize(fullEl.offsetWidth, fullEl.offsetHeight)
                  // 改变画布
                } else { //全屏
                  fullEl.className = `${fullEl.className} fullScreenCustom`
                  fullEl.requestFullscreen()
                }
                break
              case 'showAllDependencies':
                onSubmit({ queryParent: true, queryChild: true })
                break
              case 'showParent': //仅展示依赖关系 --重新请求
                onSubmit({ queryParent: true })
                break
              case 'showChild': //仅展示依赖关系 --重新请求
                onSubmit({ queryChild: true })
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

export const centerGraph = (graph) => {
  const nodes = graph.getNodes()
  console.log('nodes', nodes)
  if (nodes.length === 0) return
  if (nodes.length > 500) {
    message.info(`图中节点总数:${nodes.length},节点过多,无法全局总览展示`)
    return
  }
  // 获取容器尺寸
  const containerWidth = graph.getWidth()
  const containerHeight = graph.getHeight()
  // 计算节点坐标范围
  let minX = Infinity, maxX = -Infinity
  nodes.forEach(node => {
    const { x } = node.getModel()
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
  })

  // 计算图形中心点
  const graphWidth = maxX - minX + 150 //这个150是节点的宽度，以上获取的x都是节点的中心，我要获取的是图的最左边和最右边只差
  console.log('22', graphWidth)
  console.log('目标位置', (containerWidth - graphWidth) / 2)
  debugger
  if (graphWidth > containerWidth) {
    graph.fitView()//图的宽度超出了容器，就自定义缩放吧
    const originXTranslate = graph.get('group').getMatrix()?.[4]
    graph.moveTo(originXTranslate, 30)
  } else {
    // 计算目标位置
    const targetCenterX = (containerWidth - graphWidth) / 2
    graph.moveTo(targetCenterX, 30)
  }
}