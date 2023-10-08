import G6 from '@antv/g6'
import { Modal } from 'antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'

export function createPlugins() {
  const tooltip = new G6.Tooltip({
    // offsetX and offsetY include the padding of the parent container
    offsetX: 20,
    // offsetY: 30,
    // the types of items that allow the tooltip show up
    // 允许出现 tooltip 的 item 类型
    itemTypes: ['node'],
    // custom the tooltip's content
    // 自定义 tooltip 内容
    getContent: (e) => {
      const outDiv = document.createElement('div')
      outDiv.style.width = '200px'
      //outDiv.style.padding = '0px 0px 20px 0px';
      const node = e.item.getModel()
      const { id, listNo, label, type, value,disable } = node
      let formatedNodeName = `
      <div class="tips_content">
        <div>id:${id}</div>
        <div>listNo:${listNo}</div>
        <div>label:${label}</div>
        <div>type:${type}</div>
        <div>value:${value}</div>
        <div>disable:${disable}</div>
      </div>
      `
      // for (let i = 0; i < nodeName.length; i++) {
      //   formatedNodeName = `${formatedNodeName}${nodeName[i]}`;
      //   if (i !== 0 && i % 20 === 0) formatedNodeName = `${formatedNodeName}<br/>`;
      // }
      //outDiv.innerHTML = `${formatedNodeName}`;
      outDiv.innerHTML = formatedNodeName
      return outDiv
    },
    fixToNode:[0.5,0.5]
  })



  return {
    tooltip,
  }
}
