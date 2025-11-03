import { useState, useEffect } from 'react'
import GridItem from './GridItem'

import {
  addWatch,
  cancelShare,
  dashboard,
  graphSort,
  removeWatch,
  setDefault,
  share,
} from '@/services/fact-monitor/dashboard'
import { DndContext, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import { useAsyncEffect, useSetState } from 'ahooks'
import { Button, Select, Space, message } from 'antd'
import { EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import useUrlState from '@/hooks/useUrlState'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper/index'
import { getDeviceType } from '@/utils/hooks/useMediaQuery'
import './index.css'

const Grid = ({ goto, roles }) => {
  const [items, setItems] = useState([])
  const [now, setNow] = useState(Date.now())
  const [urlState, setUrlState] = useUrlState({})
  const byPassFlag = isCanOption(roles, ['biz_monitor:view', 'B00000104']) ? 'formal' : 'bypass' //有业务监控正式权限bypass传formal,否则传bypass

  // 检测设备类型
  const deviceType = getDeviceType()
  const isMobile = deviceType === 'mobile'

  const [state, setState] = useSetState({
    opt: [],
    defaultValue: '',
    canEdit: false,
    defaultDashboardId: urlState?.id,
    isDefault: true,
    isShard: null, //  null 不展示按钮，true为共享，显示取消共享，false没共享，展示共享按钮
    isWatched: false,
  })

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      delay: 250,
      tolerance: 5,
    },
  })
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 10,
    },
  })

  const sensors = useSensors(touchSensor, pointerSensor)

  async function handleDragEnd(event) {
    const { active, over } = event
    let sortedItems
    if (active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        sortedItems = arrayMove(items, oldIndex, newIndex)
        return sortedItems
      })
    }
    const { canEdit, defaultValue } = state
    if (canEdit) {
      const { code } = await graphSort(
        defaultValue,
        sortedItems.map((item) => item.id)
      )
      if (code == 0) {
        message.success('排序成功')
      }
    }
  }
  const handleChange = (value) => {
    setState({
      defaultValue: value,
    })
    setUrlState({
      id: value,
    })
    handleDashboard(value)
  }
  const handleDashboard = async (dashboardId = urlState?.id || '') => {
    const { body } = await dashboard(dashboardId)
    const {
      widgetsInDashboard,
      myDashboards,
      sharedDashboards,
      watchDashboards,
      defaultDashboardId,
      currentDashboardId,
    } = body
    const selectOpt = [
      {
        label: '关注仪表盘',
        options: watchDashboards,
      },
      {
        label: '共享仪表盘',
        options: sharedDashboards,
      },
      {
        label: '我的仪表盘',
        options: myDashboards,
      },
    ]
    setState({
      ...body,
      opt: selectOpt,
      defaultValue: currentDashboardId || defaultDashboardId,
    })
    if (widgetsInDashboard) {
      widgetsInDashboard.map((item) => ({ ...item, id: item.key }))
      setItems(widgetsInDashboard.map((item) => ({ ...item, id: item.key })))
    }
  }
  useAsyncEffect(async () => {
    handleDashboard()
  }, [])
  useEffect(() => {
    let timer
    clearInterval(timer)
    timer = setInterval(() => {
      setNow(Date.now())
    }, 1000 * 60)
    return () => {
      clearInterval(timer)
    }
  }, [state.defaultValue])

  const renderButton = () => {
    const { isDefault, isShard, isWatched, defaultValue } = state

    const buttons = []
    if (!isDefault) {
      buttons.push(
        <Button
          type="primary"
          onClick={async () => {
            await setDefault(defaultValue)
            setNow(Date.now())
            handleDashboard()
            message.success('操作成功')
          }}>
          设为默认
        </Button>
      )
    }
    if (isShard === true) {
      buttons.push(
        <Button
          type="primary"
          danger
          onClick={async () => {
            await cancelShare(defaultValue)
            setNow(Date.now())
            handleDashboard()
            message.success('操作成功')
          }}>
          取消共享
        </Button>
      )
    } else if (isShard === false) {
      buttons.push(
        <Button
          type="primary"
          onClick={async () => {
            await share(defaultValue)
            setNow(Date.now())
            handleDashboard()
            message.success('操作成功')
          }}>
          共享
        </Button>
      )
    }
    if (isWatched === true) {
      buttons.push(
        <Button
          type="primary"
          danger
          icon={<EyeInvisibleOutlined />}
          onClick={async () => {
            await removeWatch(defaultValue)
            setNow(Date.now())
            handleDashboard()
            message.success('操作成功')
          }}>
          取消关注
        </Button>
      )
    } else if (isWatched === false) {
      buttons.push(
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={async () => {
            await addWatch(defaultValue)
            setNow(Date.now())
            handleDashboard()
            message.success('操作成功')
          }}>
          关注
        </Button>
      )
    }

    return buttons
  }
  return (
    <>
      <div className="dashboard">
        {!isMobile && <h2></h2>}
        <div
          style={{
            display: 'flex',
            width: isMobile ? '100%' : 'auto',
            alignItems: 'flex-end',
            flexDirection: 'row',
            gap: '12px',
            boxSizing: 'border-box',
          }}>
          <Select
            key={now}
            defaultValue={state.defaultValue}
            value={state.defaultValue}
            className="select"
            style={{ flex: 1, minWidth: 0 }} // 添加minWidth: 0确保flex收缩正常工作
            options={state.opt}
            virtual={false}
            showSearch={!isMobile}
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            onChange={handleChange}
          />

          <AuthWrapper auth={'B00000226'}>
            <Space style={{ flexShrink: 0, flexWrap: 'nowrap' }}>{renderButton()}</Space>
          </AuthWrapper>
        </div>
      </div>
      <DndContext
        sensors={sensors}
        // collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        // modifiers={[restrictToFirstScrollableAncestor]}
      >
        <div className="grid-group">
          <SortableContext items={items} strategy={rectSortingStrategy}>
            {items.length > 0 &&
              items.map((item) => {
                return (
                  <GridItem
                    key={item.id}
                    now={now}
                    goto={goto}
                    handleDashboard={handleDashboard}
                    dashboardId={state.defaultValue}
                    canEdit={state?.canEdit}
                    item={item}
                    bypass={byPassFlag}
                    isMobile={isMobile}
                  />
                )
              })}
          </SortableContext>
        </div>
      </DndContext>
    </>
  )
}

export default Grid
