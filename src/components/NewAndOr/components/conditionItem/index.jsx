import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'
import { diffColorMap } from '@/components/config'
import { EnglishPrefix, LeftType, treePrefixEnum } from '@/config/common'
import * as clogging from '@/utils/clogging'
import {
  CopyOutlined,
  DeleteOutlined,
  EyeTwoTone,
  FileTwoTone,
  PlusCircleOutlined,
} from '@ant-design/icons'
import { Button, Input, message, Select, Tooltip } from 'antd'
import { memo, useCallback, useEffect, useState } from 'react'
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

const getSceeenType = (mode, configType) => {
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

/**
 * 单行条件内容(不含行号徽标)。
 * memo 化:比较不包含 groupIndex/index,组内插入/删除导致行号变化时内容体可整块跳过,
 * 行内一切增删改均通过 addById/delById/editById 按行 id 定位,不依赖行下标。
 */
const ConditionBody = memo(
  function ConditionBody(props) {
    const {
      masterFlowNo,
      mode,
      treeSelectData,
      operatorData,
      value,
      addById,
      delById,
      editById,
      isRuleFlag,
      highlightID,
      configNo,
      epNo,
      configType,
      leftOptions, // 外部传入的左值选项
      readOnlyDisplay = false,
      showDel, // 组内行数 >1 时才显示"删除行"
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
    const sceeenType = getSceeenType(mode, configType)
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
    const leftTitle = () => {
      let title = '请选择左值(特征、属性、指标)'
      if (configType == 'mergeData') {
        title = '请选择左值(属性)'
      } else if (configType == 'BIZ_SCENE_CONTRACT') {
        title = '请选择左值'
      }

      return title
    }

    // 左值变更回调:按行 id 定位(不绑定行下标),引用仅随行内容 id 变化,保持稳定,
    // 配合 AttrFeatTreeSelect 的 memo:本行重渲染时不再整棵重建左值特征树
    const handleLeftValueChange = useCallback(
      (treeValue, itemNode) => {
        editById(itemNode, 'leftValue', value.id)
      },
      [editById, value.id]
    )
    return (
      <>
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
                  editById({ ...option, code: val, ruleType: '' }, 'leftValue', value.id)
                }}
              />
            ) : (
              // 默认使用特征/属性树选择器
              <AttrFeatTreeSelect
                style={{ width: screenSize[sceeenType].left, ...execHighlightStyle }}
                value={value.leftValue}
                masterDecisionFlowNo={masterFlowNo}
                //数据合并显示文案略有差异
                placeholder={leftTitle()}
                treeDefaultExpandAll
                configNo={configNo}
                epNo={epNo}
                configType={configType}
                onlyQueryAttribute={configType == 'mergeData' ? true : false}
                disabled={readOnlyDisplay}
                onChange={handleLeftValueChange}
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
          onChange={(operatorValue) => {
            editById(operatorValue, 'operator', value.id)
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
                editById(e.target.value, 'rightValue', value.id)
              }}
            />
          </Tooltip>
        )}
        {['add', 'edit'].includes(mode) && (
          <>
            <a
              onClick={() => {
                addById(value.id, 'add')
              }}>
              <PlusCircleOutlined className="font-size-16 mr5 ml5" />
            </a>
            <a
              onClick={() => {
                addById(value.id, 'copy')
              }}>
              <CopyOutlined className="font-size-16 mr5" />
            </a>
            {showDel && (
              <a
                onClick={() => {
                  delById(value.id)
                }}>
                <DeleteOutlined className="font-size-16 mr5 c-#ff0000" />
              </a>
            )}
          </>
        )}
        {isRuleFlag && (
          <a
            onClick={() => {
              editById('', 'flagStatus', value.id)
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
      </>
    )
  },
  (prevProps, nextProps) => {
    const prevValue = prevProps.value || {}
    const nextValue = nextProps.value || {}
    // 内容体是否跳过:逐字段比较行内容(避免 JSON.stringify),行号(groupIndex/index)变化不影响内容体;
    // 组行数只影响"删除行"图标(>1 才显示),按 showDel 布尔比较
    return (
      prevProps.mode === nextProps.mode &&
      prevProps.isRuleFlag === nextProps.isRuleFlag &&
      prevProps.readOnlyDisplay === nextProps.readOnlyDisplay &&
      prevProps.leftOptions === nextProps.leftOptions &&
      prevProps.showDel === nextProps.showDel &&
      prevProps.configNo === nextProps.configNo &&
      prevProps.epNo === nextProps.epNo &&
      prevProps.configType === nextProps.configType &&
      prevProps.masterFlowNo === nextProps.masterFlowNo &&
      prevProps.operatorData.list?.length === nextProps.operatorData.list?.length &&
      prevProps.highlightID === nextProps.highlightID &&
      prevProps.addById === nextProps.addById &&
      prevProps.delById === nextProps.delById &&
      prevProps.editById === nextProps.editById &&
      prevValue.id === nextValue.id &&
      prevValue.leftValue === nextValue.leftValue &&
      prevValue.leftType === nextValue.leftType &&
      prevValue.operator === nextValue.operator &&
      prevValue.rightValue === nextValue.rightValue &&
      prevValue.flagStatus === nextValue.flagStatus &&
      prevValue.runtimeValue === nextValue.runtimeValue &&
      prevValue._diffType === nextValue._diffType
    )
  }
)

/**
 * 单行条件(行号徽标 + 内容体)。
 * 外壳是轻量组件(仅徽标/宽高边框),组内插入/删除造成行号变化时只重建外壳,
 * 重活(左右值选择、运算符等)都在 memo 化的 ConditionBody 里按行内容比较后按需更新。
 */
function ConditionItem(props) {
  const { groupIndex, index, value, mode, configType } = props
  const diffColor = diffColorMap[value?._diffType] || 'transparent'
  const sceeenType = getSceeenType(mode, configType)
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
      <ConditionBody {...props} />
    </div>
  )
}

export default ConditionItem
