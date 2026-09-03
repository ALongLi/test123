import { EnglishPrefix } from '@/config/common'
import { expressionCheck } from '@/services/graph'
import { getTreeDataByConfig, getOperatorsV2 } from '@/services/graph/andOrNew'
import { generateid } from '@/utils/common'
import {
  CopyOutlined,
  DeleteOutlined,
  FullscreenOutlined,
  PlusOutlined,
  SafetyOutlined,
} from '@ant-design/icons'
import { getCookie, setCookie } from '@ctrip/nfes-util'
import { Button, Input, Modal, Tooltip, message } from 'antd'
import { cloneDeep } from 'lodash-es'
import { useEffect, useImperativeHandle, useState } from 'react'
import { ReactSortable } from 'react-sortablejs'
import ConditionItem from './components/conditionItem'
import TestModal from './components/TestModal'
// import './index.ctc.css'
import './index.scss'
import {
  checkExpressVal,
  checkNotEmpty,
  extractLightOfflineObjs,
  filterGraphData,
  prefixData,
  subtrfixGraphData,
} from './util/check'

export default function NewAndOr(props) {
  const {
    andOrRef,
    data,
    attrFeature = {},
    masterFlowNo,
    highlightID = [],
    mode = 'edit', //edit编辑页面、add新增页面、view查看页、exec执行时(点了测试后)
    isRuleFlag = false,
    configNo = '',
    epNo = '',
    configVersion = '',
    configType = '',
    nodeType = '',
    showTips = true,
    readOnlyDisplay = false,
    leftOptions, // 外部传入的左值选项列表，如果存在则使用该列表作为左值下拉框数据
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
        // 如果存在外部传入的左值选项(leftOptions)，则认为使用了自定义左值，此时isCustom为true，prefixData内部不再自动补全前缀
        tmpData = prefixData(tmpCondit, !!(leftOptions && leftOptions.length > 0))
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
        attrResult = await getTreeDataByConfig({
          masterDecisionFlowNo: masterFlowNo,
          replaceConfigMark: false,
          configType,
          epNo,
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
        // 如果存在外部传入的左值选项(leftOptions)，则认为使用了自定义左值，此时isCustom为true，prefixData内部不再自动补全前缀
        const tmpData = prefixData(tmpCondit, !!(leftOptions && leftOptions.length > 0))
        setCondition(tmpData)
      }
    }
  }, [datalength])
  useEffect(() => {
    // 如果存在外部传入的左值选项，初始化treeSelectData
    // treeSelectData.map 用于ConditionItem中根据左值查找对应的dataType，进而筛选运算符
    if (leftOptions && leftOptions.length > 0) {
      const map = {}
      leftOptions.forEach((opt) => {
        // 构造map，key为value，值为完整对象（包含dataType等信息）
        map[opt.value] = { ...opt, code: opt.value }
      })
      setTreeData({
        list: leftOptions,
        map,
      })
    }
  }, [leftOptions])
  useImperativeHandle(andOrRef, () => ({
    //公开的函数
    getData: async () => {
      //返回的值
      const result = await getData()
      return result
    },
    setData: (data) => {
      //设置数据
      if (data) {
        const tmpCondit = JSON.parse(data)
        if (tmpCondit.conditions?.length > 0) {
          // 如果存在外部传入的左值选项(leftOptions)，则认为使用了自定义左值，此时isCustom为true，prefixData内部不再自动补全前缀
          const tmpData = prefixData(tmpCondit, !!(leftOptions && leftOptions.length > 0))
          setCondition(tmpData)
        }
      }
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
      // const leftValue = value ? value.split('-')[1] : ''
      const { code, ruleType } = value || {}
      const newrow = {
        ...newdata.conditions[groupIndex]?.conditions[index],
        leftValue: code,
        leftType: value ? ruleType : '',
        operator: null,
        rightValue: '',
        flagStatus: '',
      }
      newdata.conditions[groupIndex].conditions[index] = newrow

      treeSelectData.map[code] = value
      setTreeData({
        list: treeSelectData.list,
        map: {
          ...treeSelectData.map,
          code: value,
        },
      })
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
    const itemTemp = item.conditions.map((conditItem, conditIndex) => {
      return (
        <ConditionItem
          treeSelectData={treeSelectData}
          operatorData={operatorData}
          mode={mode}
          key={conditItem.id}
          group={item}
          groupIndex={index}
          index={conditIndex}
          value={conditItem}
          add={addCondit}
          del={delCondit}
          edit={editCondit}
          isRuleFlag={isRuleFlag}
          highlightID={highlightID}
          configNo={configNo}
          epNo={epNo}
          configType={configType}
          masterFlowNo={masterFlowNo}
          leftOptions={leftOptions}
          readOnlyDisplay={readOnlyDisplay}
        />
      )
    })
    return (
      <ReactSortable
        disabled={['view', 'exec'].includes(mode) ? true : false}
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
      // content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
      content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message}</div>,
    })
  }
  const getData = async () => {
    const newdata = filterGraphData(conditData)
    if (nodeType == 'ROUTE') {
      // 路由节点加非空json校验
      if (newdata.conditions.length == 0) {
        return {
          code: '-1',
          message: ['条件不能为空'],
          graphJSON: '',
        }
      }
    }

    const { isNotEmpty, message } = checkNotEmpty(newdata, operatorData)
    if (!isNotEmpty) {
      return {
        code: '-1',
        message: message,
        graphJSON: '',
      }
    }
    const { isCheck, valErr } = await checkExpressVal(
      newdata,
      operatorData,
      masterFlowNo,
      configType,
      configNo,
      epNo,
      // 如果使用了外部传入的左值选项(leftOptions)，则将当前的treeSelectData作为本地数据源传入
      // 避免checkExpressVal内部再次调用接口获取特征/属性详情，从而支持自定义左值的校验
      leftOptions ? treeSelectData : undefined,
      
    )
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
        // content: <div className="whitespace-break-spaces">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
        content: (
          <div className="whitespace-break-spaces">
            {res.code === '0' ? '校验通过' : res.message}
          </div>
        ),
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
      <div id="andTips" className="absolute top-[-120px]" style={{ left: '10%' }}>
        <div className="bg-#1890ff   l50b c-#ffffff pt5 pl10 pr10 pb5">
          <div className="text-center">新版操作tips</div>
          <hr className="mt5 mb5" />
          <div>1、规则组允许拖动调整顺序</div>
          <div>2、规则行允许组内拖动调整顺序</div>
          <div className="text-right c-#ffffff mt10">
            <a
              className="c-#ffffff"
              onClick={() => {
                setCookie(
                  'rsk-nse-andor',
                  '1',
                  new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 365),
                  '/',
                  ''
                )
                const div = document.getElementById('andTips')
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
  //计算或这个div块高度
  const calculateOrHeight = (group) => {
    if (group.conditions?.length == 1) return '17%'
    if (group.conditions?.length == 2) return '32%'
    if (group.conditions?.length > 2) return '45%'
  }

  return (
    <>
      <div
        className={isFullScreen ? 'fullscreen' : ''}
        style={
          {
            // minWidth: '1150px',
          }
        }>
        <div className="flex justify-between">
          <div className="tools">
            <Tooltip placement="bottom" title={'切换全屏'}>
              <FullscreenOutlined
                className="h24"
                onClick={() => {
                  setFullSceeen(!isFullScreen)
                }}
              />
            </Tooltip>
          </div>
          <div className="font-size-16 font-bold w90% text-right">{calculateCondition()}</div>
        </div>
        <div className="andor_root relative">
          {showTips && renderTips()}
          <div className="pl20 mb10 relative">
            {mode == 'exec' && (
              <>
                <span className="c-#008736 font-bold">绿色代表执行结果true,</span>
                <span className="c-#cf1322 font-bold">红色代表执行结果false,</span>
                <span className="">无颜色代表未执行到</span>
              </>
            )}
          </div>
          <div className="flex">
            <div className="min-h150 w1 bg-#1890ff ml20 mr20 relative mr40">
              <span className="w20 inline-block bg-#d9e9f1 h40 absolute top-40% left-[-10px] c-#0980f5 text-center line-height-40 font-bold">
                且
              </span>
            </div>
            <div className="w95%">
              <ReactSortable
                disabled={['view', 'exec'].includes(mode) ? true : false}
                list={conditData.conditions}
                setList={(newList) => {
                  const newdata = cloneDeep(conditData)
                  newdata.conditions = newList
                  setCondition(newdata)
                }}>
                {conditData.conditions.map((item, index) => {
                  return (
                    <div className="expressItem" key={item.id}>
                      {/* 这里是左侧且标识,子元素超过1显示且 */}
                      {item.conditions.length > 1 && (
                        <div
                          className="absolute w20  bg-#fceac7 h30 absolute top-17% left-[-10px] c-#efa907 text-center line-height-30 font-bold"
                          style={{ top: calculateOrHeight(conditData.conditions[index]) }}>
                          或
                        </div>
                      )}

                      <div className="flex ml25">
                        {/* 这里是每行的条件 */}
                        <div className="w100%">{renderConditItem(item, index)}</div>
                      </div>

                      <div className="flex items-center  ">
                        <Input
                          style={{ width: '120px' }}
                          defaultValue={item.alias}
                          placeholder="请输入描述"
                          disabled={readOnlyDisplay}
                          onChange={(e) => {
                            const newdata = cloneDeep(conditData)
                            newdata.conditions[index]['alias'] = e.target.value
                            setCondition(newdata)
                          }}
                        />
                        {['add', 'edit'].includes(mode) && (
                          <div>
                            <a onClick={() => addGroup(index, 'copy')}>
                              <CopyOutlined className="font-size-20 mr5 ml5 c-#1890ff" />
                            </a>
                            <a onClick={() => delGroup(index)}>
                              <DeleteOutlined className="font-size-20 c-#ff0000" />
                            </a>
                          </div>
                        )}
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
                icon={<PlusOutlined className="c-#015fac" />}
                className="c-#0b8cf6 font-bold"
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
          <div className="mt20 text-center">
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
