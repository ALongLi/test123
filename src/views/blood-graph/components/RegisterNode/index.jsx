
import G6 from '@antv/g6'

const NODE_TYPE_COLORS = {
  attribute: '#531dab', //属性
  standardAttribute: '#3118ff',//标准属性
  feature: '1890ff',//特征
  fastRule: '#389e0d' //快速规则
}

const nodeConfig = {
  width: 150,
  minHeight: 40,
  colorBarWidth: 4,
  fontSize: 14,
  lineHeight: 14,      // 行高（字体大小 + 4px）
  padding: 8
}

// 文本换行计算函数
function wrapText(text, maxWidth, fontSize) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = `${fontSize}px sans-serif`

  const words = text.split('')
  const lines = []
  let currentLine = words[0]

  for (let i = 1; i < words.length; i++) {
    const word = words[i]
    const width = ctx.measureText(currentLine + word).width; //测量文本宽度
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



export const registerCustomNode = () => {
  G6.registerNode('custom-node', { //自定义
    draw(cfg, group) { //cfg 节点的配置项 
      const { id, root } = cfg
      const [nodeType, text] = id.split('|')

      //动态计算节点的高度
      const maxTextWidth = nodeConfig.width - nodeConfig.colorBarWidth - nodeConfig.padding * 2
      const lines = wrapText(text, maxTextWidth, nodeConfig.fontSize)
      const dynamicHeight = lines.length * nodeConfig.lineHeight + nodeConfig.padding * 2

      const shapeGroup = group.addGroup()
      //左侧颜色条
      shapeGroup.addShape('rect', {
        attrs: {
          x: 0,
          y: 0,
          width: nodeConfig.colorBarWidth,
          height: dynamicHeight,
          fill: NODE_TYPE_COLORS[nodeType] || '#d9d9d9', // 根据类型取色
          radius: [2, 0, 0, 2], // 左侧圆角
        },
        name: 'rect_bar'
      }
      )
      //主矩形
      const mainRect = shapeGroup.addShape('rect', {
        attrs: {
          x: nodeConfig.colorBarWidth,
          y: 0,
          width: nodeConfig.width - nodeConfig.colorBarWidth,
          height: dynamicHeight,
          fill: '#fff',
          stroke: '#d9d9d9',
          radius: [0, 4, 4, 0], // 右侧圆角
        },
        name: 'rect_main'
      });
      //节点内容 --多行
      lines.forEach((line, index) => {
        shapeGroup.addShape('text', {
          attrs: {
            text: line,
            x: nodeConfig.width / 2,
            y: nodeConfig.padding + index * nodeConfig.lineHeight,
            textAlign: 'center',
            textBaseline: 'top',
            fill: 'rgba(0,0,0,0.85)',
            fontSize: nodeConfig.fontSize
          },
          capture: false,
          draggable: true,
          name: `text-shape${index}` //需要保持唯一
        });
      })

      // 踩坑！！返回的必须是主矩形，否则返回shapeGroup 节点的相关事件都不可用，如点击事件、拖拽事件等！！因为层级关系的原因
      return mainRect
    },

    getSize(cfg) {
      const text = cfg.id.split('|')[1];
      const lines = wrapText(text, nodeConfig.width - nodeConfig.colorBarWidth - nodeConfig.padding * 2,
        nodeConfig.fontSize); // 计算实际行数
      return [
        nodeConfig.width,
        Math.max(40, lines.length * nodeConfig.lineHeight + nodeConfig.padding * 2)
      ];
    },
  })
}