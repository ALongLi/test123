import React, { useState, useEffect, useImperativeHandle, memo, useRef } from 'react'
import { Input, Select, message, Button, Modal, Radio, Popover, Tooltip } from 'antd'
import { expressionCheck, conditionTest, conditionTestHis } from '@/services/graph'
import { getOperatorsV2, getAttrFeatureV2 } from '@/services/graph/andOrNew'
import {
  PlusCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  SafetyOutlined,
  PlusOutlined,
  FullscreenOutlined,
} from '@ant-design/icons'
import { ReactSortable } from 'react-sortablejs'
import { EnglishPrefix } from './config'
import { generateid } from '@/utils/common'
import { cloneDeep, rest } from 'lodash-es'
import {
  checkNotEmpty,
  checkExpressVal,
  prefixData,
  subtrfixGraphData,
  extractLightOfflineObjs,
  filterGraphData,
} from './util/check'
import ConditionItem from './components/conditionItem'
import TestModal from './components/TestModal'
import { setCookie, getCookie } from '@ctrip/nfes-util'
import './index.ctc.css'
import './index.scss'

export default function Index(props) {
  const {
    andOrRef,
    data,
    attrFeature = {},
    masterFlowNo,
    highlightID = [],
    mode = 'edit', //edit编辑页面、add新增页面、view查看页、exec执行时(点了测试后)
    isRuleFlag = false,
    configNo = '',
    configVersion = '',
    configType = '',
  } = props
  const isShowTip = getCookie('rsk-nse-andor')
  const datalength = data ? String(data.length) : 0
  const [treeSelectData, setTreeData] = useState({})
  const [isFullScreen, setFullSceeen] = useState(false)
  const [open, setOpen] = useState(true)
  const [operatorData, setOperator] = useState({})
  const [conditData, setCondition] = useState(() => {
    //有数据用传入的，没数据用一条空的
    let tmpData = {
      conditions: [
        {
          conditions: [
            {
              id: generateid(),
              leftValue: null,
              leftType: '',
              operator: null,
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
      if (tmpCondit.conditions?.length > 0) {
        tmpData = prefixData(tmpCondit)
      }
    }
    return tmpData
  })
  const [testModalData, setModalData] = useState({ isOpen: false, data: {} })

  useEffect(() => {
    const init = async () => {
      //这里用全量数据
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
    if (attrFeature.list?.length > 0) {
      //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
      setTreeData(attrFeature)
    }
  }, [attrFeature.list?.length])
  useEffect(() => {
    if (data) {
      const tmpCondit = JSON.parse(data)
      if (tmpCondit.conditions?.length > 0) {
        const tmpData = prefixData(tmpCondit)
        setCondition(tmpData)
      }
    }
  }, [datalength])
  useImperativeHandle(andOrRef, () => ({
    //公开的函数
    getData: async () => {
      //返回的值
      const result = await getData()
      return result
    },
  }))
  //添加一行
  const addCondit = (groupIndex, index, type) => {
    const newdata = cloneDeep(conditData)
    const newRow =
      type == 'copy'
        ? {
            ...newdata.conditions[groupIndex]?.conditions[index],
            id: generateid(),
          }
        : {
            id: generateid(),
            leftValue: null,
            leftType: '',
            operator: null,
            rightValue: '',
          }
    newdata.conditions[groupIndex]?.conditions.splice(index + 1, 0, newRow)
    setCondition(newdata)
  }
  //删除一行
  const delCondit = (groupIndex, index) => {
    const newdata = cloneDeep(conditData)
    if (newdata.conditions[groupIndex]?.conditions.length <= 1) {
      message.error('条件至少保留一行，如想全部删除请删除整个组')
      return
    }
    newdata.conditions[groupIndex]?.conditions.splice(index, 1)
    setCondition(newdata)
  }
  //编辑行
  const editCondit = (value, type, groupIndex, index) => {
    const newdata = cloneDeep(conditData)
    if (type == 'leftValue') {
      //改了左值，业务处理
      const leftValue = value ? value.split('-')[1] : ''
      const newrow = {
        ...newdata.conditions[groupIndex]?.conditions[index],
        leftValue: value,
        leftType: value ? treeSelectData.map[value]['ruleType'] : '',
        operator: null,
        rightValue: '',
        flagStatus: '',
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
  const addGroup = (groupIndex, type) => {
    const newdata = cloneDeep(conditData)
    let newGroup = {
      logical: 'OR',
      type: 'CASCADE',
      id: generateid(),
      conditions: [
        {
          id: generateid(),
          leftValue: null,
          leftType: '',
          operator: null,
          rightValue: '',
        },
      ],
      alias: '',
    }
    if (type == 'copy') {
      //copy出来的，需要把id改成新的
      newGroup = cloneDeep(newdata.conditions[groupIndex])
      newGroup.conditions?.forEach((item) => {
        item.id = generateid()
      })
      newGroup['id'] = generateid()
    }
    newdata.conditions.splice(groupIndex + 1, 0, newGroup)
    setCondition(newdata)
  }
  //删除组
  const delGroup = (groupIndex) => {
    const newdata = cloneDeep(conditData)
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
          mode={mode}
          key={conditItem.id}
          groupIndex={index}
          index={conditIndex}
          value={conditItem}
          add={addCondit}
          del={delCondit}
          edit={editCondit}
          isRuleFlag={isRuleFlag}
          highlightID={highlightID}
          configNo={configNo}
          configType={configType}
        />
      )
    })
    return (
      <ReactSortable
        disabled={mode == 'view' ? true : false}
        list={item.conditions}
        setList={(newList) => {
          let newdata = cloneDeep(conditData)
          newdata.conditions[index].conditions = newList
          setCondition(newdata)
        }}>
        {itemTemp}
      </ReactSortable>
    )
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
    const newdata = filterGraphData(conditData)
    const { isNotEmpty, message } = checkNotEmpty(newdata, operatorData)
    if (!isNotEmpty) {
      return {
        code: '-1',
        message: message,
        graphJSON: '',
      }
    }
    const { isCheck, valErr } = await checkExpressVal(newdata, operatorData, masterFlowNo)
    if (!isCheck) {
      return {
        code: '-1',
        message: valErr,
        graphJSON: '',
      }
    }
    const result = await expressionCheck({ ...newdata })
    const submitGraphData = subtrfixGraphData(newdata)
    const offlineKeyRules = extractLightOfflineObjs(newdata)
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
  const handleTest = async () => {
    const res = await getData()
    if (res.code === '0') {
      setModalData({
        isOpen: true,
        data: res,
      })
    } else {
      Modal.error({
        title: '校验结果',
        // content: <div className="wsbs">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
        content: <div className="wsbs">{res.code === '0' ? '校验通过' : res.message}</div>,
      })
    }
  }
  const closeCallback = () => {
    setModalData({
      isOpen: false,
      data: {},
    })
  }
  //生成条件式，右上角上的
  const calculateCondition = () => {
    const opt = conditData.conditions.map((item, groupIndex) => {
      const child = item.conditions.map((childItem, index) => {
        return `${EnglishPrefix[groupIndex]}${index + 1}`
      })
      return `( ${child.join(' or ')} )`
    })
    return opt.join(' && ')
  }
  const renderTips = () => {
    if (mode == 'exec') {
      //状态是exec(执行阶段)，不显示tips
      return <></>
    }
    if (isShowTip == '1') {
      //已经展示过的，不再展示
      return <></>
    }
    return (
      <div id="andTips" className="pa t-120" style={{ left: '40%' }}>
        <div className="bgc6767f7 l50b cffffff pt5 pl10 pr10 pb5">
          <div className="tac">新版操作tips</div>
          <hr className="mt5 mb5" />
          <div>1、规则组允许拖动调整顺序</div>
          <div>2、规则行允许组内拖动调整顺序</div>
          <div className="tar cffffff mt10">
            <a
              className="cffffff"
              onClick={() => {
                setCookie(
                  'rsk-nse-andor',
                  '1',
                  new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 365),
                  '/',
                  ''
                )
                const div = document.getElementsByClassName('andTips')
                div.style.display = 'none'
              }}>
              知道了
            </a>
          </div>
        </div>
        <div className="triangle"></div>
      </div>
    )
  }

  return (
    <>
      <div className={isFullScreen ? 'fullscreen' : ''}>
        <div className="tools">
          <Tooltip placement="bottom" title={'切换全屏'}>
            <FullscreenOutlined
              onClick={() => {
                setFullSceeen(!isFullScreen)
              }}
            />
          </Tooltip>
        </div>
        <div className="andor_root pr">
          {renderTips()}
          <div className="pl20 mb10 pr">
            {/* {['add', 'edit'].includes(mode) && (
              <>
                <div className="cff0000">操作小提示：</div>
                <div className="cff0000">1.点击条件组空白处可拖动组</div>
                <div className="cff0000">2.点击行元素，可拖动行内顺序</div>
              </>
            )} */}
            {mode == 'exec' && (
              <>
                <span className="c09aa00">绿色代表执行结果true,</span>
                <span className="cff0000">红色代表执行结果false,</span>
                <span className="">无颜色代表未执行到</span>
              </>
            )}
            <div className="pa pt5 b0 r20 fs16 fwb w50b tar">{calculateCondition()}</div>
          </div>
          <div className="df">
            <div className="mih150 w1 bgcded8f8 ml20 mr20 pr mr40">
              <span className="w20 dib bgcd9e9f1 h40 pa t40b l-10 c0980f5 tac lh40 fwb">且</span>
            </div>
            <div className="w95b">
              <ReactSortable
                disabled={mode == 'view' ? true : false}
                list={conditData.conditions}
                setList={(newList) => {
                  const newdata = cloneDeep(conditData)
                  newdata.conditions = newList
                  setCondition(newdata)
                }}>
                {conditData.conditions.map((item, index) => {
                  return (
                    <div className="expressItem" key={item.id}>
                      <div className="df jcsb">
                        <Input
                          style={{ width: '200px', marginBottom: '20px' }}
                          defaultValue={item.alias}
                          placeholder="请输入描述"
                          onChange={(e) => {
                            const newdata = cloneDeep(conditData)
                            newdata.conditions[index]['alias'] = e.target.value
                            setCondition(newdata)
                          }}
                        />
                        {['add', 'edit'].includes(mode) && (
                          <div>
                            <a onClick={() => addGroup(index, 'copy')}>
                              <CopyOutlined className="fs20 mr5 ml5 c1890ff" />
                            </a>
                            <a onClick={() => delGroup(index)}>
                              <DeleteOutlined className="fs20 cff0000" />
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="df">
                        {/* 这里是左侧且标识 */}
                        <div className="mih80 w1 bgcefa907 ml20 mr20 pr">
                          <span className="w20 dib bgcfceac7 h40 pa t30b l-10 cefa907 tac lh40 fwb">
                            或
                          </span>
                        </div>
                        {/* 这里是每行的条件 */}
                        <div className="w100b">{renderConditItem(item, index)}</div>
                      </div>
                    </div>
                  )
                })}
              </ReactSortable>
            </div>
          </div>
          {['add', 'edit'].includes(mode) && (
            <div className="pl60 mt20">
              <Button
                icon={<PlusOutlined className="c015fac" />}
                className="c0b8cf6 fwb"
                onClick={() => {
                  const index = conditData.conditions.length - 1
                  //在数组末尾添加一条
                  addGroup(index)
                }}>
                添加且条件
              </Button>
            </div>
          )}
        </div>
        {['edit', 'add', 'view'].includes(mode) && (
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

      <TestModal
        testModalData={testModalData}
        configNo={configNo}
        configType={configType}
        configVersion={configVersion}
        masterFlowNo={masterFlowNo}
        closeCallback={closeCallback}
      />
    </>
  )
}
