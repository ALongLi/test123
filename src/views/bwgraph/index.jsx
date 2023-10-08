import React, { useEffect, useState } from 'react'
import {
  CreditCardTwoTone,
  IdcardTwoTone,
  AppstoreTwoTone,
  BankTwoTone,
  GoldTwoTone,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import graphData from './data'
import { Button, Modal, Space } from 'antd'
import G6 from '@antv/g6'
import { createPlugins } from './plugins'
import { queryGraph, removeGraph, disableGraph } from '@/services/bwlist/graph'
import { nodeColorConfig } from '@/config/bwconfig'
import { uniqueArr } from '@/utils/common'
import { defaultLabelCfg, defaultStyle } from './config'
import defaultData from './data'
import './index.ctc.css'
import './index.scss'
function Index(props) {
  console.log("propssGraph---",props)
  const {
    query: { corp,id:queryId},
    detail,
  } = props
  const [globalGraph, setGlobalGraph] = useState({})
  const [typeAll, setTypes] = useState(detail.types)
  const [lastNodeId, setLastId] = useState([])
  let lastId = []
  let graph = null
  const getLastNode = (data, level = 1) => {
    data.forEach((item) => {
      if (item.children.length > 0) {
        const newLevel = level + 1
        getLastNode(item.children, newLevel)
      }
      if (level == 3) {
        lastId.push(item.id)
      }
    })
  }
  useEffect(() => {
    if (!graph) {
      if (detail.children.length == 0) return
      const container = document.getElementById('container')
      const width = container.scrollWidth
      const height = container.scrollHeight || 800
      const plugins = createPlugins()
      const menu = new G6.Menu({
        offsetX: 6,
        offsetY: 10,
        itemTypes: ['node'],
        getContent(e) {
          const node = e.item.getModel()
          const outDiv = document.createElement('div')
          outDiv.style.width = '80px'
          outDiv.innerHTML = `
          <a type="del" style="display:inline-block">删除节点</a>
          <a type="disable" style="display:inline-block">禁用节点</a>
          `
          return outDiv
        },
        shouldBegin: (event) => {
          const model = event.item.getModel()
          if (model.disable == 'true') {
            return false
          }
          return true
        },
        handleMenuClick(target, item) {
          const attrType = target.getAttribute('type')
          let title = '',
            content = ''
          if (attrType == 'del') {
            title = '删除节点'
            content = '确认要删除节点吗'
          } else if (attrType == 'disable') {
            title = '禁用节点'
            content = '确认要禁用节点吗'
          }
          if (title == '') {
            //没点到按钮上，直接跳过
            return
          }
          Modal.confirm({
            title: title,
            icon: <ExclamationCircleOutlined />,
            content: content,
            okText: '确认',
            cancelText: '取消',
            onOk: async () => {
              const node = item.getModel()
              const { id, listNo, type } = node
              if (attrType == 'del') {
                const result = await removeGraph({ id, corp })
                if(result.code!='0')return 
                if (node.id == queryId) {
                  graph.clear();
                } else {
                  graph.removeChild(node.id)
                }
               
              } else if (attrType == 'disable') {
                const result = await disableGraph({ id, listNo, dimension: type })
                if (result.code == '0') {
                  const model = {
                    ...node,
                    disable: 'true',
                    style: {
                      stroke: '#A0A0A0',
                      fill: '#A0A0A0',
                    },
                  }
                  item.update(model)
                }
              }
            },
          })
        },
      })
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
        plugins: [plugins.tooltip, menu],
        defaultNode: {
          size: 20,
          anchorPoints: [
            [0, 0.5],
            [1, 0.5],
          ],
          labelCfg: {
            ...defaultLabelCfg,
          },
          style: {
            ...defaultStyle,
          },
        },
        defaultEdge: {
          type: 'cubic-vertical',
          style: {
            // endArrow: true,
            // stroke: '#088',
            // lineWidth: 3,
            //startArrow: true
            //endArrow: true,
            stroke: '#088',
            // lineWidth: 1,
            endArrow: {
              path: G6.Arrow.vee(5, 10, 15), // 使用内置箭头路径函数，参数为箭头的 宽度、长度、偏移量（默认为 0，与 d 对应）
              d: 15,
            },
          },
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
            return 60
          },
          getHGap: function getHGap() {
            return 70
          },
        },
      })

      graph.node(function (node) {
        const { id, type, disable, value, listNo } = node
        let position = 'right'
        let rotate = 0
        if (!node.children) {
          position = 'bottom'
          rotate = Math.PI / 2
        }
        let nodeStyle = {}
        //不同节点显示不同颜色
        nodeStyle = {
          stroke: '#9254de',
          fill: nodeColorConfig[type] ? nodeColorConfig[type] : nodeColorConfig['default'],
        }
        if (node.disable == 'true') {
          //禁用的节点，样式统一置灰
          nodeStyle = {
            stroke: '#A0A0A0',
            fill: '#A0A0A0',
          }
        }
        return {
          label: node.value.length > 15 ? `${node.value.substring(0, 15)}...` : node.value,
          labelCfg: {
            position,
            offset: 5,
            style: {
              rotate,
              textAlign: 'start',
            },
          },
          style: {
            ...nodeStyle,
          },
          // 避免点击节点时，同时增加子树和收起节点，看起来行为奇怪
          collapsed: node.children?.length ? false : true,
        }
      })

      graph.data(detail)
      graph.render()
      graph.fitView()

      graph.on('node:click', async function (evt) {
        const item = evt.item
        const model = item.getModel()
        const {id,collapsed}=model
        if (collapsed != true) { 
          setLastId([id])
          return //缩起来的时候就不调接口了
        }
        const result = await queryGraph({ ids: [id], corp, step: 1 })
        if (!result.code == '0' && result.body[id]) {
          const { nodes, types } = result.body[id]
          const parentData = graph.findDataById(id)
          if (!parentData.children) {
            parentData.children = []
          }
          // 如果childData是一个数组，则直接赋值给parentData.children
          // 如果是一个对象，则使用parentData.children.push(obj)
          parentData.children = nodes
          graph.changeData()

          //把新的节点类型追加至types中,因作用域不一样node中拿不到hooks数据，从window.graph中取
          const arr = window.graph.tmpType.concat(types)
          const uniquData = uniqueArr(arr)
          window.graph.tmpType = uniquData
          setTypes(uniquData)
          setLastId([id])
        }
      })
      graph.on('node:mouseenter', async function (evt) {
        const item = evt.item
        const model = item.getModel()
        //鼠标移上去文字放大，节点放大
        model.labelCfg['style'] = {
          ...model.labelCfg['style'],
          fontSize: 16,
        }
        model.size = 40
        item.update(model)
      })
      graph.on('node:mouseout', async function (evt) {
        const item = evt.item
        const model = item.getModel()
        //鼠标离开时恢复初始
        model.labelCfg['style'] = {
          ...model.labelCfg['style'],
          ...defaultLabelCfg['style'],
        }
        model.size = 20
        item.update(model)
      })

      if (typeof window !== 'undefined')
        window.onresize = () => {
          if (!graph || graph.get('destroyed')) return
          if (!container || !container.scrollWidth || !container.scrollHeight) return
          graph.changeSize(container.scrollWidth, container.scrollHeight)
        }
      window.graph = graph
      window.graph.tmpType = typeAll //初始类型挂在window.graph上
    }

    getLastNode(detail.children)
    setLastId(lastId)
  }, [])
  const nodeColor = () => {
    let view = []
    typeAll.forEach((item) => {
      view.push(
        <div className="df aic mr20">
          <span>{item}：</span>
          <span
            className="dib w15 h15 br50b"
            style={{
              backgroundColor: `${
                nodeColorConfig[item] ? nodeColorConfig[item] : nodeColorConfig['default']
              }`,
            }}></span>
        </div>
      )
    })
    return view
  }
  const showNextChild = async () => {
    const result = await queryGraph({ ids: lastNodeId, corp, step: 1 })
    const newType = [],
      nextId = []
    if (!result.code == '0' && Object.keys(result.body).length > 0) {
      for (let item in result.body) {
        const { nodes, types } = result.body[item]
        //把需要查询的下一层节点先存起来，点击展开一层按钮时调用
        nodes.forEach((nodeItem) => {
          nextId.push(nodeItem.id)
        })
        //更新节点数据
        // 如果childData是一个数组，则直接赋值给parentData.children
        // 如果是一个对象，则使用parentData.children.push(obj)
        const parentData = window.graph.findDataById(item)
        parentData.collapsed = false //展开子节点
        if (!parentData.children) {
          //先清空，防止重复加
          parentData.children = []
        }
        parentData.children = nodes

        newType.push(...types)
      }
      //把图数据更新下
      window.graph.changeData()
      //把新的节点类型追加至types中
      const arr = typeAll.concat(newType)
      const uniquData = uniqueArr(arr)
      window.graph.tmpType = uniquData
      setTypes(uniquData)
      setLastId(nextId)
    }
  }
  return (
    <div>
      <div className="fwb">节点颜色</div>
      <div className="df fww mb10">{nodeColor()}</div>
      {detail.children?.length == 0 && (
        <div className="cff0000 mb10">查无结果，该节点在名单图谱中没有子节点</div>
      )}
      {detail.children.length > 0 && (
        <div className="tar mb10">
          <Button type="primary" onClick={showNextChild}>
            查看下一层关联关系
          </Button>
        </div>
      )}
      <div id="container" className="container"></div>
    </div>
  )
}
export default Index
