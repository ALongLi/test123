import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'
import { diffColorMap } from '@/components/config'
import { EnglishPrefix, LeftType, treePrefixEnum } from '@/config/common'
import { deepClone } from '@/utils'
import * as clogging from '@/utils/clogging'
import {
  CopyOutlined,
  DeleteOutlined,
  EyeTwoTone,
  FileTwoTone,
  PlusCircleOutlined,
} from '@ant-design/icons'
import { Button, Input, message, Select, Tooltip } from 'antd'
import { debounce } from 'lodash-es'
import { memo, useEffect, useState } from 'react'
// import './index.ctc.css'
import './index.scss'

const screenSize = {
  large: {
    left: '400px',
    right: '300px',
    dragWidth: '960px',
  },
  'large-half': {
    left: '420px',
    right: '200px',
    dragWidth: '850px',
  },
  little: {
    left: '250px',
    right: '200px',
    dragWidth: '725px',
  },
  diff: {
    left: '200px',
    right: '100px',
    dragWidth: 'auto',
  },
  'little-half': {
    left: '230px',
    right: '150px',
    dragWidth: '620px',
  },
}
function Index(props) {
  const {
    masterFlowNo,
    mode,
    treeSelectData,
    operatorData,
    value,
    group,
    groupIndex,
    index,
    add,
    del,
    edit,
    isRuleFlag,
    highlightID,
    configNo,
    epNo,
    configType,
    leftOptions, // 外部传入的左值选项
    readOnlyDisplay = false,
  } = props

  // 执行结果高亮：加粗边框，便于色弱识别
  const getExecHighlightStyle = (executed) => {
    if (executed === true) {
      return {
        border: '3px solid #008736',
        boxShadow: '0 0 0 1px rgba(0, 135, 54, 0.45)',
      }
    }
    return {
      border: '3px solid #cf1322',
      boxShadow: '0 0 0 1px rgba(207, 19, 34, 0.45)',
    }
  }

  let execHighlightStyle = {}
  if (highlightID[value.id] != undefined) {
    execHighlightStyle = getExecHighlightStyle(highlightID[value.id])
  }
  /*
    判断是否大尺寸，标准尺寸诸如快速规则、深度规则，父容器整个屏幕
    非大尺寸，有几种：小屏幕、笔记本|pad， 决策流只有1/3屏， 测试阶段的条件表达式一个弹框
  */
  const getSceeenType = () => {
    let screenType = ''
    const innerWidth = window.innerWidth > 1600 ? true : false //是否是大屏幕
    if (innerWidth == false) {
      //小屏幕
      if (['flowNode'].includes(configType)) {
        //是抽屉式半弹层
        return 'little-half'
      }
      return 'little'
    }
    if (mode == 'exec') {
      //虽然是大屏幕， 但是测试阶段
      return 'little'
    }
    if (mode == 'diff') {
      //差异对比
      return 'diff'
    }

    if (['flowNode'].includes(configType)) {
      //是大屏幕，但是是抽屉式半弹层
      return 'large-half'
    }
    //兜底大尺寸
    return 'large'
  }
  const sceeenType = getSceeenType() //是否是大屏幕
  const initTreeData = () => {
    const common = treeSelectData.list?.filter((item) => {
      if (item.code == 'common') {
        return true
      }
      return false
    })
    //默认只取公共里在10条数据展示，全展示页面卡顿
    let newCommData = []
    if (common && common.length > 0) {
      newCommData = deepClone(common)
      newCommData[0].children = newCommData[0]?.children?.splice(0, 3)
    }
    return {
      data: newCommData,
      treeExpandedKeys: ['featureCategory-common'],
    }
  }
  const [treeData, setTreeData] = useState(initTreeData())
  const [operFilter, setOperFilter] = useState([])

  useEffect(() => {
    if (mode == 'exec' || mode == 'diff') {
      /*
         执行阶段，运算符全展示， 这个逻辑背景是点快速规则里的快照，拿到的是当前风险域的全量特征属性，
         不一定有这个特征，而运算符跟特征走的，没有特征也就没有运算符
      */
      setOperFilter(operatorData.list)
      return
    }
    if (!value.leftValue) {
      setOperFilter(operatorData.list)
    } else {
      let tmp
      if (leftOptions) {
        // 如果有外部传入的选项，从treeSelectData.map中查找
        tmp = treeSelectData.map?.[value.leftValue]
      } else {
        // 默认逻辑：需要处理前缀
        let tmpLeftValue = value.leftValue
        const prefix = treePrefixEnum[value.leftType]
        if (prefix) {
          tmpLeftValue =
            value.leftValue.indexOf('-') > -1 ? value.leftValue : `${prefix}-${value.leftValue}`
        }
        tmp = treeSelectData.map?.[tmpLeftValue] // treeSelectData.map格式是 类型-值，示例:attr-user_id
      }
      let operatorList = []
      if (!tmp) {
        //找不到左值
        // 模糊搜索刚进来没左值，先给个全部的显示
        operatorList = []
      } else {
        operatorList = operatorData.list?.filter((v) => {
          const { dataTypes } = v
          return dataTypes.includes(tmp.dataType)
        })
      }
      setOperFilter(operatorList)
    }
  }, [value.leftValue, operatorData.list?.length])
  const leftValueChange = debounce(async (val) => {
    if (!val) {
      //没搜索内容不处理
      return
    }
    const filtered = deepFilter(
      treeSelectData.list || [],
      (item) => {
        try {
          return item.value.indexOf(val) > -1 || item.desc?.indexOf(val) > -1
        } catch (e) {
          console.log('111111111', e, item)
          // clogging.custom({
          //   type:"error",
          //   title:"NewAndOr组件左值切换出错",
          //   message:e.message,
          // })
        }
      },
      'children'
    )
    let extKeys = []
    const filterExpandKeys = (data, arr = []) => {
      data.forEach((item) => {
        if (item.children?.length > 0) {
          arr.push(item.key)
          filterExpandKeys(item.children, arr)
        }
      })
      return arr
    }
    const expandKeys = filterExpandKeys(filtered)

    // treeData:res,
    // treeExpandedKeys:['featureCategory-common']
    setTreeData({ data: filtered, treeExpandedKeys: expandKeys })
  }, 500)

  const deepFilter = (arr, filterFn, childrenKey = 'children') => {
    return arr.reduce((acc, current) => {
      // 深拷贝当前对象避免污染原数据
      const item = { ...current }

      // 递归处理子节点
      if (item[childrenKey] && Array.isArray(item[childrenKey])) {
        item[childrenKey] = deepFilter(item[childrenKey], filterFn, childrenKey)
      }

      // 判断是否保留当前节点
      const keepSelf = filterFn(item)
      const hasValidChildren = item[childrenKey]?.length > 0

      if (keepSelf || hasValidChildren) {
        // 如果自身符合条件或存在有效子节点，则保留
        acc.push(item)
      }

      return acc
    }, [])
  }
  const toDetailForType = (rowValue) => {
    let { leftValue = '', leftType } = rowValue || {}
    leftValue = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue
    switch (leftType) {
      case LeftType.FEATURE:
        window.open(`/feature-manage/feature/detailsView?ruleNo=${leftValue}`)
        break
      case LeftType.ATTRIBUTE:
        window.open(`/cp-manager/attribute?ruleNo=${leftValue}`)
        break
      case LeftType.DI:
        window.open(`/flow/deciFlow/detailsView?ruleNo=${masterFlowNo}`)
        break
    }
  }

  const handleCopyInfo = (leftValue) => {
    if (!leftValue) {
      return
    }
    leftValue = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: 'error',
            title: '组件NewAndOr.handleCopyInfo方法出错',
            message: error.message,
          })
          message.error('复制失败', error)
        })
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = leftValue
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      message.success('复制成功')
    }
  }
  const leftTitle=()=>{
    let title='请选择左值(特征、属性、指标)'
     if(configType=='mergeData'){
      title= '请选择左值(属性)'
     }else if(configType=='BIZ_SCENE_CONTRACT'){ 
      title= '请选择左值'
     }
     
    return title
  }

  const diffColor = diffColorMap[value?._diffType] || 'transparent'
  return (
    <div
      className={'conditionItem_default'}
      style={{
        width: screenSize[sceeenType].dragWidth,
        border: '2px solid transparent',
        borderColor: diffColor,
      }}>
      <span className="bg-#1162e6 inline-block border-rd-3px w40 c-#ffffff mr-[8px] text-center">{`${EnglishPrefix[groupIndex]}${
        index + 1
      }`}</span>
      <div className="calculate__con_leftselect relative">
        <div className="calculate__con_leftselect-div absolute right-0 top-[-20px] z100 w100">
          <Tooltip placement="top" title="查看">
            <Button
              icon={<EyeTwoTone className="font-size-14" />}
              onClick={() => toDetailForType(value)}></Button>
          </Tooltip>
          {/* 复制输入框的信息 */}
          <Tooltip placement="top" title="复制信息">
            <Button
              icon={<FileTwoTone className="font-size-14" />}
              onClick={() => {
                handleCopyInfo(value.leftValue)
              }}></Button>
          </Tooltip>
          <Tooltip></Tooltip>
        </div>
        <Tooltip placement="top" title={value.leftValue}>
          {/* <TreeSelect
            showSearch
            style={{ width: screenSize[sceeenType].left, border: styleBorderColor }}
            value={value.leftValue}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            //数据合并显示文案略有差异
            placeholder={
              configType == 'mergeData' ? '请选择左值(属性)' : '请选择左值(特征、属性、指标)'
            }
            allowClear
            treeDefaultExpandAll
            treeExpandedKeys={treeData.treeExpandedKeys}
            // onChange={onChange}
            treeData={treeData.data}
            onSearch={leftValueChange}
            onTreeExpand={(keys, st) => {
              setTreeData({
                ...treeData,
                treeExpandedKeys: keys,
              })
            }}
            //  filterTreeNode无脑脑返回true,是因为onSearch里已经筛选过了符合条件的数据，
            //  如果搜索框输的是英文，filterTreeNode加不加无所谓，
            //  但如果搜索的是中文，虽然treeData里有符合的数据，但因为value不匹配导致无法反显，所以加个这一句让其显示

            filterTreeNode={() => {
              return true
            }}
            onChange={(treeValue, label) => {
              debugger
              if (!treeData) {
              }
              edit(treeValue, 'leftValue', groupIndex, index)
            }}
          /> */}

          {leftOptions ? (
            // 如果有外部传入的左值选项，使用普通Select组件
            <Select
              showSearch
              style={{ width: screenSize[sceeenType].left, ...execHighlightStyle }}
              value={value.leftValue}
              options={leftOptions}
              placeholder={leftTitle()}
              optionFilterProp="label"
              allowClear={!readOnlyDisplay}
              disabled={readOnlyDisplay}
              onChange={(val, option) => {
                // 选择后更新左值，同时清除ruleType（因为这里不是规则/特征），并保留code以便后续处理
                edit({ ...option, code: val, ruleType: '' }, 'leftValue', groupIndex, index)
              }}
            />
          ) : (
            // 默认使用特征/属性树选择器
            <AttrFeatTreeSelect
              style={{ width: screenSize[sceeenType].left, ...execHighlightStyle }}
              value={value.leftValue}
              masterDecisionFlowNo={masterFlowNo}
              //数据合并显示文案略有差异
              placeholder={ leftTitle()}
              treeDefaultExpandAll
              configNo={configNo}
              epNo={epNo}
              configType={configType}
              onlyQueryAttribute={configType == 'mergeData' ? true : false}
              disabled={readOnlyDisplay}
              onChange={(treeValue, itemNode) => {
                edit(itemNode, 'leftValue', groupIndex, index)
              }}
            />
          )}
        </Tooltip>
      </div>
      <Select
        className="ml5 mr5"
        style={{ width: 100, ...execHighlightStyle }}
        value={value.operator}
        options={operFilter}
        placeholder="请选择表达式"
        disabled={readOnlyDisplay}
        onChange={(operatorValue, label) => {
          edit(operatorValue, 'operator', groupIndex, index)
        }}
      />
      {['empty', 'notEmpty'].includes(value.operator) ? (
        //为空、不为空，不展示右值
        <span className="inline-block" style={{ width: screenSize[sceeenType].right }}></span>
      ) : (
        <Tooltip
          placement="top"
          overlayClassName="condition-item-right-value-tooltip"
          title={
            value.rightValue ? (
              <div className="condition-item-right-value-tooltip-content">{value.rightValue}</div>
            ) : null
          }>
          <Input.TextArea
            className="condition-item-right-value"
            style={{ width: screenSize[sceeenType].right, ...execHighlightStyle }}
            value={value.rightValue}
            placeholder="请输入右值"
            autoSize={{ minRows: 1, maxRows: 4 }}
            readOnly={readOnlyDisplay}
            onChange={(e) => {
              edit(e.target.value, 'rightValue', groupIndex, index)
            }}
          />
        </Tooltip>
      )}
      {['add', 'edit'].includes(mode) && (
        <>
          <a
            onClick={() => {
              add(groupIndex, index, 'add')
            }}>
            <PlusCircleOutlined className="font-size-16 mr5 ml5" />
          </a>
          <a
            onClick={() => {
              add(groupIndex, index, 'copy')
            }}>
            <CopyOutlined className="font-size-16 mr5" />
          </a>
          {
            //
            group.conditions?.length > 1 && (
              <a
                onClick={() => {
                  del(groupIndex, index)
                }}>
                <DeleteOutlined className="font-size-16 mr5 c-#ff0000" />
              </a>
            )
          }
        </>
      )}
      {isRuleFlag && (
        <a
          onClick={() => {
            edit('', 'flagStatus', groupIndex, index)
          }}>
          <img
            className="w25 h25 dib"
            src={value.flagStatus == 'light' ? '/static/greenFlag.svg' : '/static/grayFlag.svg'}
          />
        </a>
      )}
      {value.runtimeValue != undefined && (
        <Tooltip placement="top" title={value.runtimeValue}>
          <Input
            className="ml10"
            style={{ width: '100px' }}
            value={value.runtimeValue}
            readOnly={readOnlyDisplay}
          />
        </Tooltip>
      )}
    </div>
  )
}

function isEqual(prevProps, nextProps) {
  if (
    JSON.stringify(prevProps.value) === JSON.stringify(nextProps.value) &&
    prevProps.operatorData.list?.length == nextProps.operatorData.list?.length &&
    prevProps.highlightID === nextProps.highlightID &&
    prevProps.isRuleFlag === nextProps.isRuleFlag &&
    prevProps.group.conditions === nextProps.group.conditions &&
    prevProps.groupIndex === nextProps.groupIndex &&
    prevProps.index === nextProps.index
  ) {
    return true
  } else {
    return false
  }
}

const view = memo((props) => {
  return <Index {...props} />
}, isEqual)
export default view
