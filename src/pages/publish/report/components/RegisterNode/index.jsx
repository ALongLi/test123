import G6 from '@antv/g6'

const nodeConfig = {
  width: 150,
  minHeight: 40,
  colorBarWidth: 6,
  fontSize: 14,
  lineHeight: 16, // 行高（字体大小 + 4px）
  padding: 8,
}

// 文本换行计算函数
function wrapText(text, maxWidth, fontSize, nodeTypeDesc) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = `${fontSize}px sans-serif`

  const lines = []
  if (!text) return lines
  lines.push(nodeTypeDesc)

  const words = text.split('')

  let currentLine = words[0]

  for (let i = 1; i < words.length; i++) {
    const word = words[i]
    const width = ctx.measureText(currentLine + word).width //测量文本宽度
    if (width < maxWidth) {
      currentLine += word
    } else {
      lines.push(currentLine)
      currentLine = word
    }
  }
  lines.push(currentLine)

  return lines
}

export const registerCustomNode = (bloodConfigData) => {
  G6.registerNode('custom-node', {
    //自定义
    draw(cfg, group) {
      //cfg 节点的配置项
      const { id, isVersionDiff, nodeName, nodeType, nodeTypeDesc } = cfg
      debugger
      //动态计算节点的高度
      const maxTextWidth = nodeConfig.width - nodeConfig.colorBarWidth - nodeConfig.padding * 2
      const lines = wrapText(nodeName, maxTextWidth, nodeConfig.fontSize, nodeTypeDesc)
      const dynamicHeight = lines.length * nodeConfig.lineHeight + nodeConfig.padding * 2

      const shapeGroup = group.addGroup()
      //左侧颜色条
      shapeGroup.addShape('rect', {
        attrs: {
          x: 0,
          y: 0,
          width: nodeConfig.colorBarWidth,
          height: dynamicHeight,
          fill: bloodConfigData?.[nodeType]?.color || '#d9d9d9', // 根据类型取色
          radius: [4, 0, 0, 4], // 左侧圆角
          zIndex: 1,
        },
        name: 'rect_bar',
      })
      //主矩形
      const mainRect = shapeGroup.addShape('rect', {
        attrs: {
          x: nodeConfig.colorBarWidth,
          y: 0,
          width: nodeConfig.width,
          height: dynamicHeight,
          fill: isVersionDiff ? '#bae0ff' : '#fff',
          stroke: '#d9d9d9',
          lineWidth: 1,
          radius: [0, 2, 2, 0],
        },
        name: 'rect_main',
      })
      shapeGroup.addShape('line', {
        //为啥加这条线，左边颜色条是个rect，右侧节点内容是个rect,border会重叠，加个白色的线覆盖掉它
        attrs: {
          x1: nodeConfig.colorBarWidth, // 左侧X坐标
          y1: 1,
          x2: nodeConfig.colorBarWidth,
          y2: dynamicHeight - 1,
          stroke: '#fff', // 与主矩形填充色一致
          lineWidth: 1,
          zIndex: 2,
        },
        zIndex: 2,
      })
      //节点内容 --多行
      lines.forEach((line, index) => {
        shapeGroup.addShape('text', {
          attrs: {
            text: line,
            x: nodeConfig.width / 2,
            y: nodeConfig.padding + index * nodeConfig.lineHeight,
            textAlign: 'center',
            textBaseline: 'top',
            fill: isVersionDiff ? '#fff' : 'rgba(0,0,0,0.85)',
            fontSize: nodeConfig.fontSize,
          },
          capture: false,
          draggable: true,
          name: `text-shape${index}`, //需要保持唯一
        })
      })

      // 踩坑！！返回的必须是keyShape，否则返回一个shapeGroup =>节点的相关事件都不可用，如点击事件、拖拽事件等！！因为层级关系的原因
      // 原因: G6 的事件系统无法正确识别 Group 作为事件触发目标,Group 没有物理边界
      // G6 依赖 keyShape 来检测用户的交互事件（如点击、拖拽）,只有 keyShape 或其子元素触发的事件才会被 G6 识别
      // 如果必须返回 Group，需显式指定 keyShape 并代理事件shapeGroup.set('keyShape', mainRect);
      return mainRect
    },
    setState(name, value, item) {
      //外部调用 graph.setItemState(item, state, value) 时，作出对元素状态的响应
      const group = item.getContainer()
      const mainRect = group.find((e) => e.get('name') === 'rect_main')
      const colorBar = group.find((e) => e.get('name') === 'rect_bar')
      if (name === 'selected') {
        // 关键：监听内置状态
        if (value) {
          mainRect.attr({ stroke: '#1890ff', lineWidth: 1 })
          colorBar?.attr({ stroke: '#1890ff', lineWidth: 1 })
        } else {
          //取消高亮
          const model = item.getModel()
          const nodeType = model?.nodeType
          mainRect.attr({ stroke: '#d9d9d9', lineWidth: 1 })
          colorBar?.attr({
            fill: bloodConfigData[nodeType]?.color || '#d9d9d9',
          })
          colorBar?.attr({ stroke: '#fff', lineWidth: 1 })
        }
      }

      if (name === 'hover') {
        if (value) {
          mainRect.attr({ stroke: '#1890ff', lineWidth: 1 })
          colorBar?.attr({ stroke: '#1890ff', lineWidth: 1 })
        } else {
          //取消高亮
          const model = item.getModel()
          const nodeType = model?.nodeType
          mainRect.attr({ stroke: '#d9d9d9', lineWidth: 1 })
          colorBar?.attr({
            fill: bloodConfigData[nodeType]?.color || '#d9d9d9',
          })
          colorBar?.attr({ stroke: '#fff', lineWidth: 1 })
        }
      }

      if (name === 'highlight') {
        // 关键：监听内置状态
        const isRoot = item.getModel().root
        if (value) {
          !isRoot ? mainRect.attr({ fill: '#FFE4E1' }) : mainRect.attr({ fill: '#bae0ff' })
        } else {
          //取消高亮
          !isRoot ? mainRect.attr({ fill: '#fff' }) : mainRect.attr({ fill: '#bae0ff' })
        }
      }

      if (name === 'searchHighlight') {
        //搜索高亮
        const isRoot = item.getModel().root
        if (value) {
          !isRoot ? mainRect.attr({ fill: '#ffff00' }) : mainRect.attr({ fill: '#bae0ff' })
        } else {
          //取消高亮
          !isRoot ? mainRect.attr({ fill: '#fff' }) : mainRect.attr({ fill: '#bae0ff' })
        }
      }
    },

    getSize(cfg) {
      const text = cfg.id.split('|')[1]
      const lines = wrapText(
        text,
        nodeConfig.width - nodeConfig.colorBarWidth - nodeConfig.padding * 2,
        nodeConfig.fontSize
      ) // 计算实际行数
      return [
        nodeConfig.width,
        Math.max(40, lines.length * nodeConfig.lineHeight + nodeConfig.padding * 2),
      ]
    },
  })
}
