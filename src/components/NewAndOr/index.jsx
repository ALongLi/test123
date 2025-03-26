import React, { useState, useEffect, useImperativeHandle, memo, useRef } from 'react'
import { Input, Select, message, Button, Modal } from 'antd'
import { expressionCheck, conditionTest, conditionTestHis } from '@/services/graph'
import { getOperatorsV2, getAttrFeatureV2 } from '@/services/graph/andOrNew'
import { PlusCircleOutlined, CopyOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons'

import { EnglishPrefix } from './config'
import { generateid, deepClone } from '@/utils/common'
import {
  checkNotEmpty,
  checkExpressVal,
  prefixData,
  subtrfixGraphData,
  extractLightOfflineObjs,
} from './util/check'
import ConditionItem from './components/conditionItem'
import './index.ctc.css'
import './index.scss'

export default function Index(props) {
  const { data, attrFeature = {}, masterFlowNo, mode, configType } = props
  const datalength = String(data.length)
  const [treeSelectData, setTreeData] = useState({})
  const [operatorData, setOperator] = useState({})
  const [conditData, setCondition] = useState(() => {
    //有数据用传入的，没数据用一条空的
    let tmpData = {
      conditions: [
        {
          conditions: [
            {
              id: generateid(),
              leftValue: '',
              leftType: '',
              operator: '',
              rightValue: '',
            },
          ],
          logical: 'OR',
          id: generateid(),
          alias: '',
        },
      ],
      logical: 'AND',
    }
    if (data) {
      const tmpCondit = JSON.parse(data)
      if (tmpData.conditions?.length > 0) {
        tmpData = tmpCondit
      }
    }
    return tmpData
  })

  useEffect(() => {
    const init = async () => {
      const operResult = await getOperatorsV2()
      let attrResult = { map: {}, list: [] }
      if (attrFeature && Object.keys(attrFeature).length > 0) {
        //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
        attrResult = attrFeature
      } else {
        attrResult = await getAttrFeatureV2({
          masterDecisionFlowNo: masterFlowNo,
        })
      }
      setOperator(operResult)
      setTreeData(attrResult)
    }
    init()
  }, [])
  useEffect(() => {
    if (data) {
      const tmpCondit = JSON.parse(data)
      if (tmpCondit.conditions?.length > 0) {
        setCondition(tmpCondit)
      }
    }
  }, [data.length])
  //添加一行
  const addCondit = (groupIndex, index, type) => {
    const newdata = deepClone(conditData)
    const newRow =
      type == 'copy'
        ? {
            ...newdata.conditions[groupIndex]?.conditions[index],
            id: generateid(),
          }
        : {
            id: generateid(),
            leftValue: '',
            leftType: '',
            operator: '',
            rightValue: '',
          }
    newdata.conditions[groupIndex]?.conditions.splice(index + 1, 0, newRow)
    setCondition(newdata)
  }
  //删除一行
  const delCondit = (groupIndex, index) => {
    const newdata = deepClone(conditData)
    if (newdata.conditions[groupIndex]?.conditions.length <= 1) {
      message.error('条件至少保留一行，如想全部删除请删除整个组')
      return
    }
    newdata.conditions[groupIndex]?.conditions.splice(index, 1)
    setCondition(newdata)
  }
  //编辑行
  const editCondit = (value, type, groupIndex, index) => {
    const newdata = deepClone(conditData)
    if (type == 'leftValue') {
      //改了左值，业务处理
      const leftValue = value ? value.split('-')[1] : ''
      const newrow = {
        ...newdata.conditions[groupIndex]?.conditions[index],
        leftValue: leftValue,
        leftType: leftValue ? treeSelectData.map[value]['ruleType'] : '',
        operator: '',
        rightValue: '',
        flagStatus:""
      }
      newdata.conditions[groupIndex].conditions[index] = newrow
    }
    if (type == 'operator') {
      //改了运算符，业务处理
      newdata.conditions[groupIndex].conditions[index]['operator'] = value
    }
    if (type == 'rightValue') {
      //改了右值
      newdata.conditions[groupIndex].conditions[index]['rightValue'] = value
    }
    if (type == 'flagStatus') {
      //改了高亮旗帜
      const flagStatus = newdata.conditions[groupIndex].conditions[index]['flagStatus']
      newdata.conditions[groupIndex].conditions[index]['flagStatus'] = flagStatus ? '' : 'light'
    }
    setCondition(newdata)
  }
  //添加组
  const addGroup = (groupIndex) => {
    const newdata = deepClone(conditData)
    newdata.conditions.splice(groupIndex + 1, 0, {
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
  //删除组
  const delGroup = (groupIndex) => {
    const newdata = deepClone(conditData)
    if (newdata.conditions.length <= 1) {
      message.error('条件组至少保留一个')
      return
    }
    newdata.conditions.splice(groupIndex, 1)
    setCondition(newdata)
  }
  const renderConditItem = (item, index) => {
    if (!treeSelectData.list) {
      //左值还没准备好，不展示组件，展示了也没意义
      return <></>
    }
    const itemTemp = item.conditions.map((conditItem, conditIndex) => {
      return (
        <ConditionItem
          treeSelectData={treeSelectData}
          operatorData={operatorData}
          key={conditItem.id}
          groupIndex={index}
          index={conditIndex}
          value={conditItem}
          add={addCondit}
          del={delCondit}
          edit={editCondit}
        />
      )
    })
    return itemTemp
  }
  const allCheck = async () => {
    const { code, message } = await getData()
    Modal.info({
      title: '校验结果',
      // content: <div className="wsbs">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
      content: <div className="wsbs">{code === '0' ? '校验通过' : message}</div>,
    })
  }
  const getData = async () => {
    const { isNotEmpty, message } = checkNotEmpty(conditData, operatorData)
    if (!isNotEmpty) {
      return {
        code: '-1',
        message: message,
        graphJSON: '',
      }
    }
    const { isCheck, valErr } = await checkExpressVal(conditData, operatorData, masterFlowNo)
    if (!isCheck) {
      return {
        code: '-1',
        message: valErr,
        graphJSON: '',
      }
    }
    const result = await expressionCheck({ ...conditData })
    const submitGraphData = subtrfixGraphData(conditData)
    const offlineKeyRules = extractLightOfflineObjs(conditData)
    if (result?.code == '0') {
      return {
        code: '0',
        message: result.message,
        graphJSON: JSON.stringify(submitGraphData),
        offlineKeyRules: offlineKeyRules,
      }
    } else {
      return { code: '-1', message: result.message, graphJSON: '' }
    }
  }
  const handleTest = () => {}

  return (
    <>
      <div className="andor_root">
        <div className="mih150 w1 bgcded8f8 ml20 mr20 pr mr40">
          <span className="w20 dib bgcd9e9f1 h40 pa t40b l-10 c0980f5 tac lh40 fwb">且</span>
        </div>
        <div className="w95b">
          {conditData.conditions.map((item, index) => {
            return (
              <div className="expressItem" key={item.id}>
                <div className="df jcsb">
                  <Input
                    className="w200 mb20"
                    defaultValue={item.alias}
                    onChange={(e) => {
                      const newdata = deepClone(conditData)
                      newdata.conditions[index]['alias'] = e.target.value
                      setCondition(newdata)
                    }}
                  />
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
                  <div className="mih80 w1 bgcefa907 ml20 mr20 pr">
                    <span className="w20 dib bgcfceac7 h40 pa t30b l-10 cefa907 tac lh40 fwb">
                      或
                    </span>
                  </div>
                  {/* 这里是每行的条件 */}
                  <div>{renderConditItem(item, index)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div>
        {mode !== 'view' && (
          <div className="mt20 tac">
            <Button type="primary" className="mr10" onClick={allCheck}>
              条件校验
            </Button>

            {configType && (
              <Button id="testBtn" icon={<SafetyOutlined />} onClick={handleTest}>
                测试
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
