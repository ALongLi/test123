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

  const style = {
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
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={isDragging ? 'grid-item-active' : 'grid-item'}>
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
        bordered={false}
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
                // goto(`/fact-monitor/dashboard/graph?id=${item.id}&bypass=${bypass}`)
                window.open(
                  `/fact-monitor/dashboard/graph?id=${item.id}&label=${item.label}&bypass=${bypass}`
                )
              }}
            />
          </Space>
        }>
        <LineChart showTable={false} graphData={graphData} height={200} />
      </Card>
    </div>
  )
}

export default GridItem
