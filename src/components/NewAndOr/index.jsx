import React, { useState, useEffect, useImperativeHandle, memo, useRef } from 'react'
import { Input, Select, message } from 'antd'
import { PlusCircleOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons'
import { generateid } from '@/components/AndOr/utility'
import { deepClone } from '@/utils'
import ConditionItem from './components/conditionItem'
import './index.ctc.css'
import './index.scss'

export default function Index(prop) {
  const [conditData, setCondition] = useState(() => {
    const data = [
      {
        conditions: [
          {
            id: 'node_0DE64C50',
            leftValue: 'user_id',
            leftType: 'ATTRIBUTE',
            operator: 'notEmpty',
            rightValue: '',
          },
          {
            id: 'node_CFD0BC60',
            leftValue: 'user_id',
            leftType: 'ATTRIBUTE',
            operator: 'eq',
            rightValue: 'aaa',
          },
        ],
        logical: 'OR',
        type: 'CASCADE',
        id: 'node_22B21720',
        alias: 'A',
      },
      {
        logical: 'OR',
        type: 'CASCADE',
        id: 'node_91E7795B',
        conditions: [
          {
            id: 'node_B77166E2',
            leftValue: 'user_id',
            leftType: 'ATTRIBUTE',
            operator: 'eq',
            rightValue: 'bbb',
          },
        ],
        alias: 'B',
      },
    ]
    return data
  })

  const addCondit = (groupIndex, index) => {
    const newdata = deepClone(conditData)
    newdata[groupIndex]?.conditions.splice(index + 1, 0, {
      id: generateid(),
      leftValue: '',
      leftType: '',
      operator: '',
      rightValue: '',
    })
    setCondition(newdata)
  }
  const delCondit = (groupIndex, index) => {
    const newdata = deepClone(conditData)
    if (newdata[groupIndex]?.conditions.length <= 1) {
      message.error('条件至少保留一行，如想全部删除请删除整个组')
      return
    }
    newdata[groupIndex]?.conditions.splice(index, 1)
    setCondition(newdata)
  }
  const addGroup = (groupIndex) => {
    const newdata = deepClone(conditData)
    newdata.splice(groupIndex + 1, 0, {
      logical: 'OR',
      type: 'CASCADE',
      id: generateid(),
      conditions: [
        {
          id: generateid(),
          leftValue: '',
          leftType: '',
          operator: '',
          rightValue: '',
        },
      ],
      alias: '',
    })
    setCondition(newdata)
  }
  const delGroup = (groupIndex) => {
    const newdata = deepClone(conditData)
    if (newdata.length <= 1) {
      message.error('条件组至少保留一个')
      return
    }
    newdata.splice(groupIndex, 1)
    setCondition(newdata)
  }
  return (
    <div className="andor_root">
      <div className="mih150 w1 bgcbaacf9 ml20 mr20 pr mr40">
        <span className="w20 dib bgcfceac7 h40 pa t40b l-10 c4349e6 tac lh40 fwb">且</span>
      </div>
      <div className='w90b'>
        {conditData.map((item, index) => {
          return (
            <div className="expressItem" key={item.id}>
              <div className="df jcsb">
                <Input className="w200 mb20" defaultValue={item.alias} />
                <div>
                  <a onClick={() => addGroup(index)}>
                    <CopyOutlined className="fs20 mr5 ml5" />
                  </a>
                  <a onClick={() => delGroup(index)}>
                    <DeleteOutlined className="fs20 cff0000" />
                  </a>
                </div>
              </div>

              <div className="df">
                {/* 这里是左侧且标识 */}
                <div className="mih50 w1 bgcefa907 ml20 mr20 pr">
                  <span className="w20 dib bgcfceac7 h40 pa t30b l-10 cefa907 tac lh40 fwb">
                    或
                  </span>
                </div>
                {/* 这里是第行的条件 */}
                <div>
                  {item.conditions.map((conditItem, conditIndex) => {
                    return (
                      <ConditionItem
                        key={conditItem.id}
                        groupIndex={index}
                        index={conditIndex}
                        value={conditItem}
                        add={addCondit}
                        del={delCondit}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
