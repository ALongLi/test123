import { Node, Cell } from '@antv/x6'
import React, { useState } from 'react'
import { Modal } from 'antd'
import { PlusSquareTwoTone, MinusSquareTwoTone, DeleteTwoTone } from '@ant-design/icons'
import { generateUUID } from '@/utils/common'
import './index.scss'
// import './index.ctc.css'
import { NODE_TYPE } from '../../config/nodes'

function Index(props) {
  const { node, positionHandle, flowRef } = props
  const graphRef = flowRef._graphRef
  const mode = flowRef.mode
  const collapsedVal = node.getProp('isCollapsed') || false
  const size = node.getProp('size')
  const { busiData, nodeData } = node.getData()
  //  const originalSize=size  //原始尺寸，收缩后再展开时，恢复用
  const [collapsed, setCollapsed] = useState(collapsedVal)
  const edges = flowRef._graphRef.getEdges()
  //这些是高亮的ID
  const getHilightIds = () => {
    let ids = []
    const edgeHight = edges
      .filter((item) => {
        const data = item.getData()
        if (data.isHighLight == true) {
          return true
        }
        return false
      })
      .map((item) => {
        return item.id
      })
    ids = [...edgeHight]
    return Array.from(new Set(ids))
  }
  const toggleCollapse = () => {
    console.log(node)
    node.setProp('isCollapsed', !collapsed)
    setCollapsed(!collapsed)
    if (collapsed) {
      //当前是true，即收缩状态

      const selectInAndOut = { source: [], target: [] }
      const allEdge = graphRef.getConnectedEdges(node)
      allEdge.forEach((item) => {
        const source = graphRef.getCellById(item.source.cell)
        const target = graphRef.getCellById(item.target.cell)
        if (
          source.data.nodeData.type == NODE_TYPE.SELECT_GROUP &&
          source.getProp('isCollapsed') == true
        ) {
          //收缩状态入度节点，先临时保存
          selectInAndOut.source.push(source)
        }
        if (
          target.data.nodeData.type == NODE_TYPE.SELECT_GROUP &&
          target.getProp('isCollapsed') == true
        ) {
          //收缩状态的出度节点，先临时保存
          selectInAndOut.target.push(target)
        }
        graphRef.removeEdge(item.id) //展开时，把框选上的边删除
      })
      const edges = flowRef._graphRef.getEdges()
      const outInEdge = getAllOutAndInEdges()
      selectInAndOut.source.forEach((item) => {
        //判断是否有入度线
        const isCheckLenth = edges.filter((edgItem) => {
          return edgItem.source.cell == item.id && edgItem.target.cell == node.id
        })
        //没有给其加上
        if (isCheckLenth.length == 0) {
          const uuid = generateUUID()
          graphRef.addEdge({
            id: uuid,
            source: item.id,
            target: node.id,
          })
        }
      })
      selectInAndOut.target.forEach((item) => {
        //判断是否有出度线
        const isCheckLenth = edges.filter((edgItem) => {
          return edgItem.source.cell == node.id && edgItem.target.cell == item.id
        })
        //没有给其加上
        if (isCheckLenth.length == 0) {
          const uuid = generateUUID()
          graphRef.addEdge({
            id: uuid,
            source: node.id,
            target: item.id,
          })
        }
      })
      //点了按钮成展开，用原始尺寸填充
      node.setProp('size', { ...busiData.originalSize })
      const hilightIds = getHilightIds() //再获取下高亮的ID
      if (hilightIds.length > 0) {
        //展开时，把高亮的节点再高亮下
        flowRef.highlight(hilightIds, {
          borderColor: '#fe941b',
        })
      }
    } else {
      //当前是false，即展开状态，点击后变收缩
      node.setProp('size', {
        width: SELECTGROUP_NODE.defaultWidth,
        height: SELECTGROUP_NODE.defaultHeight,
      })

      const outInEdge = getAllOutAndInEdges() //获取节点中元素，输入边和输出边
      outInEdge.in.forEach((id) => {
        const uuid = generateUUID()
        graphRef.addEdge({
          id: uuid,
          source: id,
          target: node.id,
        })
      })
      outInEdge.out.forEach((id) => {
        const uuid = generateUUID()
        graphRef.addEdge({
          id: uuid,
          source: node.id,
          target: id,
        })
      })

      //展开时加上边
      // graphRef.addEdge({
      //   id:uuid,
      //   source:'start',
      //   target:node.id
      // })
      //positionHandle && positionHandle()  //收缩后再调整相临节点
    }
    const childCells = node.getChildren()
    if (childCells) {
      childCells.forEach((cell) => {
        if (collapsed == false) {
          cell.hide()
        } else {
          cell.show()
        }
      })
    }

    positionHandle && positionHandle() //展开时提前将相临节点往下移，腾出空间
  }
  const del = () => {
    console.log(node)
    if (collapsed) {
      Modal.warning({
        title: '收缩状态不可删除',
        content: '收缩状态时，子节点会暂时移除，请先展开后再删除',
      })
      return
    }
    Modal.warning({
      title: '是否删除框选？',
      content: '删除框后，可重新加入组',
      onOk: () => {
        const child = node.getChildren()
        child.forEach((item) => {
          node.unembed(item)
        })
        node.remove()
      },
    })
  }
  //获取当前节点中的子节点它的输入和输出边
  const getAllOutAndInEdges = () => {
    const child = node.getChildren()
    const childMapId = child.map((item) => {
      return item.id
    })
    let outInEdge = {
      out: [],
      in: [],
    }

    child.forEach((item) => {
      //获取子节点的输入边，即边的终点为指定节点
      const incomingEdge = graphRef.getIncomingEdges(item)
      const inEdge = incomingEdge.filter((inItem) => {
        //内部的线排除掉
        if (childMapId.includes(inItem.source.cell) && childMapId.includes(inItem.target.cell)) {
          return false
        }
        return true
      })

      //获取子节点的输出边，即边的起点为指定节点
      const outgoingEdge = graphRef.getOutgoingEdges(item) || []
      const outEdge = outgoingEdge.filter((outItem) => {
        //内部的线排除掉
        if (childMapId.includes(outItem.source.cell) && childMapId.includes(outItem.target.cell)) {
          return false
        }
        return true
      })
      if (inEdge.length > 0) {
        const inId = inEdge.map((i) => {
          return i.source.cell
        })
        outInEdge['in'].push(...inId)
      }
      if (outEdge.length > 0) {
        const outId = outEdge.map((i) => {
          return i.target.cell
        })
        outInEdge['out'].push(...outId)
      }
    })

    //去重下
    const inRemoveDup = Array.from(new Set(outInEdge['in']))
    const outRemoveDup = Array.from(new Set(outInEdge['out']))
    outInEdge = { in: inRemoveDup, out: outRemoveDup }
    return outInEdge
  }
  return (
    <div className="select_group">
      <div>
        {collapsed == false ? (
          <MinusSquareTwoTone className="font-size-16" onClick={toggleCollapse} />
        ) : (
          <PlusSquareTwoTone className="font-size-16" onClick={toggleCollapse} />
        )}
        <span className="ml5px">{busiData.desc}</span>
      </div>
      {/* 编辑模式下才显示删除按钮 */}
      {mode == 'edit' && <DeleteTwoTone twoToneColor="#ff0000" className="del" onClick={del} />}
    </div>
  )
}
export const SELECTGROUP_NODE = {
  name: 'SELECT_GROUP',
  defaultWidth: 200,
  defaultHeight: 40,
}
export default Index
