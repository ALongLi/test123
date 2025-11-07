import { useState } from 'react'
import moment from 'moment'
import { getGraphData, removeWidgets } from '@/services/fact-monitor/dashboard'
import { DeleteOutlined, EditOutlined, FullscreenOutlined } from '@ant-design/icons'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Space, message } from 'antd'

import LineChart from './LineChart'
import './GridItem.css'

const GridItem = ({ item, canEdit, dashboardId, handleDashboard, now, goto, bypass, isMobile }) => {
  const sortable = useSortable({ ...item, id: item.id })
  const [graphData, setGraphData] = useState([])
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = sortable

  // 移动端禁用拖拽
  const mobileDisabled = isMobile

  // 条件样式：移动端使用空样式，非移动端使用拖拽变换样式
  const style = mobileDisabled
    ? {}
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      }

  useAsyncEffect(async () => {
    if (item.id) {
      const { body } = await getGraphData({
        id: item.id,
        duration: 60,
        flowType: bypass,
      })
      body.forEach((graphItem) => {
        const xData = graphItem.data.map((item) => moment(item[0]).format('YYYY-MM-DD HH:mm:ss'))
        const yData = graphItem.data.map((item) => item[1])
        graphItem.xData = xData
        graphItem.yData = yData
      })

      setGraphData(body)
    }
  }, [now])

  return (
    <div
      ref={mobileDisabled ? null : setNodeRef} // 移动端不设置拖拽节点引用
      style={style}
      {...(mobileDisabled ? {} : attributes)} // 移动端不传递拖拽属性
      {...(mobileDisabled ? {} : listeners)} // 移动端不传递拖拽监听器
      className={
        mobileDisabled
          ? 'grid-item' // 移动端始终使用基础样式
          : isDragging
          ? 'grid-item-active'
          : 'grid-item' // 非移动端根据拖拽状态变化
      }>
      <Card
        title={
          <>
            <span
              style={
                item.enabled === false
                  ? {
                      color: 'red',
                    }
                  : {}
              }>
              {item.label}
            </span>
          </>
        }
        variant="borderless"
        size="small"
        extra={
          <Space size={isMobile ? 'small' : 'middle'}>
            {canEdit && (
              <>
                <Button
                  size={isMobile ? 'small' : 'middle'}
                  icon={<DeleteOutlined />}
                  onClick={async () => {
                    await removeWidgets({
                      id: dashboardId,
                      widgets: [item.id],
                    })
                    handleDashboard()
                    message.success('删除成功')
                  }}
                />
                <Button
                  size={isMobile ? 'small' : 'middle'}
                  icon={<EditOutlined />}
                  onClick={() => {
                    goto(`/fact-monitor/definition/details?type=edit&id=${item.id}`)
                  }}
                />
              </>
            )}
            <Button
              size={isMobile ? 'small' : 'middle'}
              icon={<FullscreenOutlined />}
              onClick={() => {
                window.open(
                  `/fact-monitor/dashboard/graph?id=${item.id}&label=${item.label}&bypass=${bypass}`
                )
              }}
            />
          </Space>
        }>
        <LineChart showTable={false} graphData={graphData} height={200} isMobile={isMobile} />
      </Card>
    </div>
  )
}

export default GridItem
