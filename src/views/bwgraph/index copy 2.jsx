import React, { useEffect, useState } from 'react'
import {
  CreditCardTwoTone,
  IdcardTwoTone,
  AppstoreTwoTone,
  BankTwoTone,
  GoldTwoTone,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import graphData from './data'
import { Button, Modal, Space } from 'antd';
import G6 from '@antv/g6'
import './index.scss'
function Index(props) {
  let graph = null
  useEffect(() => {
    if (!graph) {

      const container = document.getElementById('container')
      const width = container.scrollWidth
      const height = container.scrollHeight || 800
      const menu = new G6.Menu({
        offsetX: 6,
        offsetY: 10,
        itemTypes: ['node'],
        getContent(e) {
          const node = e.item.getModel()
          if (node.disable == 'true') {
            //禁用状态，不展示内容了
            return 
          }
          const outDiv = document.createElement('div');
          outDiv.style.width = '80px';
          outDiv.innerHTML = `
          <a type="del" style="display:inline-block">删除节点</a>
          <a type="disable" style="display:inline-block">禁用节点</a>
          `
          return outDiv
        },
        handleMenuClick(target, item) {
          const type= target.getAttribute('type')
          let title = '', content = ''
          if (type == 'del') {
            title = '删除节点'
            content='确认要删除节点吗'
          } else if (type == 'disable') {
            title = '禁用节点'
            content='确认要禁用节点吗'
          }
          Modal.confirm({
            title:title,
            icon: <ExclamationCircleOutlined />,
            content: content,
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              const node=item.getModel()
              if (type == 'del') {
            
                graph.removeChild(node.id);
              } else if (type == 'disable') {
                const model = {
                  ...node,
                  disable: 'true',
                  style: {
                    stroke: '#A0A0A0',
                    fill: '#A0A0A0',
                  }
                }
                item.update(model)
              }


            }
          });
          console.log(target, item)
        },
      });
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
          const outDiv = document.createElement('div');
          outDiv.style.width = '200px';
          //outDiv.style.padding = '0px 0px 20px 0px';
          const node = e.item.getModel();
          const { id,listNo,label,type,value}=node
          let formatedNodeName = `
          <div class="tips_content">
            <div>id:${id}</div>
            <div>listNo:${listNo}</div>
            <div>label:${label}</div>
            <div>type:${type}</div>
            <div>value:${value}</div>
          </div>
          `;
          // for (let i = 0; i < nodeName.length; i++) {
          //   formatedNodeName = `${formatedNodeName}${nodeName[i]}`;
          //   if (i !== 0 && i % 20 === 0) formatedNodeName = `${formatedNodeName}<br/>`;
          // }
          //outDiv.innerHTML = `${formatedNodeName}`;
          outDiv.innerHTML=formatedNodeName
          return outDiv;
        },
      });
      const graph = new G6.TreeGraph({
        container: 'container',
        width,
        height,
        linkCenter: true,
        modes: {
          default: [
            {
              type: 'collapse-expand',
              onChange: function onChange(item, collapsed) {
                const data = item.getModel()
                data.collapsed = collapsed
                return true
              },
            },
            'drag-canvas',
            'zoom-canvas',
            'drag-node',
          ],
        },
        plugins: [tooltip,menu],
        defaultNode: {
          size: 20,
          anchorPoints: [
            [0, 0.5],
            [1, 0.5],
          ],
          labelCfg: {
            style: {
              fill: '#9254de',
              fontSize: 12,
            
            },
          },
          style: {
            stroke: '#9254de',
            fill: '#bae637',
          }
        },
        defaultEdge: {
          type: 'cubic-vertical',
        },
        layout: {
          type: 'compactBox',
          direction: 'TB',
          getId: function getId(d) {
            return d.id
          },
          getHeight: function getHeight() {
            return 16
          },
          getWidth: function getWidth() {
            return 16
          },
          getVGap: function getVGap() {
            return 80
          },
          getHGap: function getHGap() {
            return 20
          },
        },
      })

      graph.node(function (node) {
        let position = 'right'
        let rotate = 0
        if (!node.children) {
          position = 'bottom'
          rotate = Math.PI / 2
        }
        return {
          label: node.id,
          labelCfg: {
            position,
            offset: 5,
            style: {
              rotate,
              textAlign: 'start',
            },
          },
          // 避免点击节点时，同时增加子树和收起节点，看起来行为奇怪
          collapsed: node.children?.length ? false : true
        }
      })

      graph.data(graphData)
      graph.render()
      graph.fitView()


      let count = 0;
      graph.on('node:click', function (evt) {
        const item = evt.item;

        const nodeId = item.get('id');
        const model = item.getModel();
        const children = model.children;
        if (!children || children.length === 0) {
          const childData = [
            {
              id:'x-child' + count,
            },
            {
              id:'y-child' + count,
            },
          ];

          const parentData = graph.findDataById(nodeId);
          if (!parentData.children) {
            parentData.children = [];
          }
          // 如果childData是一个数组，则直接赋值给parentData.children
          // 如果是一个对象，则使用parentData.children.push(obj)
          parentData.children = childData;
          graph.changeData();
          count++;
        }
      });

      if (typeof window !== 'undefined')
        window.onresize = () => {
          if (!graph || graph.get('destroyed')) return
          if (!container || !container.scrollWidth || !container.scrollHeight) return
          graph.changeSize(container.scrollWidth, container.scrollHeight)
        }
    }
  }, [])
  return (
    <div>
      <div className="d_contain">
        <div className="d100">
          <CreditCardTwoTone style={{ fontSize: '18px', marginRight: '5px' }} />
          商户ID
        </div>
        <div className="d100">
          <IdcardTwoTone style={{ fontSize: '18px', marginRight: '5px' }} />
          身份证号
        </div>
        <div className="d100">
          <AppstoreTwoTone style={{ fontSize: '18px', marginRight: '5px' }} />
          设备号
        </div>
        <div className="d100">
          <BankTwoTone style={{ fontSize: '18px', marginRight: '5px' }} />
          酒店ID
        </div>
        <div className="d100">
          <GoldTwoTone style={{ fontSize: '18px', marginRight: '5px' }} />
          vid
        </div>
      </div>
      <div id="container" className="container"></div>
    </div>
  )
}
export default Index
