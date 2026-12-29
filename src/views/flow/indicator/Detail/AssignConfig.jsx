import { findItem, renderTreeNode } from '@/components/AndOrBus/components/Cascade'
import { AssignmentContent } from '@/components/TipsDesc/flow'
import { treePrefixEnum } from '@/config/common'
import { detail, getList } from '@/services/decision-table'
import { parseScriptReferences } from '@/utils/scriptReference'
import * as clogging from '@/utils/clogging'
import {
  DeleteOutlined,
  EyeTwoTone,
  FileTextOutlined,
  PlusCircleOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { useAsyncEffect } from 'ahooks'
import {
  Button,
  Card,
  Col,
  Input,
  message,
  Modal,
  Popconfirm,
  Popover,
  Row,
  Select,
  Space,
  Tooltip,
  TreeSelect,
} from 'antd'
import { memo, useState } from 'react'
import './AssignConfig.scss'

const { Option } = Select
const { warning } = Modal

function AssignConfig({
  attrList,
  masterDecisionFlowNo,
  originAssignList,
  indicatorList,
  value,
  onChange,
  mode,
  eventPoint = '',
  ...props
}) {
  // console.log('originAssignList', value)
  const [decisionTableList, setDecisionTableList] = useState([]) //每个流下面的决策表
  const [indicator, setIndicator] = useState(() => indicatorList) //每个流下面的决策指标
  const [assignList, setAssignList] = useState(value || []) //每个流下面的决策指标

  const [currentNode, setCurrentNode] = useState({
    nodeId: '',
    data: { busiData: { name: '', desc: '', expressionJson: '', assignList: [] } },
  })
  /** 脚本里出现特征/属性引用时，给出跳转入口 */
  const renderScriptReferences = (script) => {
    const references = parseScriptReferences(script, eventPoint)
    if (!references.length) {
      return null
    }
    if (references.length === 1) {
      return (
        <a className="ml5" title={references[0].code} onClick={() => window.open(references[0].url)}>
          查看
        </a>
      )
    }
    return (
      <Popover
        trigger="click"
        content={
          <div>
            {references.map((item) => (
              <div key={`${item.type}-${item.code}`}>
                <a onClick={() => window.open(item.url)}>{item.code}</a>
              </div>
            ))}
          </div>
        }>
        <a className="ml5" title="脚本里引用了多个特征/属性">
          查看
        </a>
      </Popover>
    )
  }
  //添加识别树
  const assignOpt = (type, rowIndex, leftVal, rightVal, changeType) => {
    // const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    let isEqualBegin = false
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    switch (type) {
      case 'add':
        assignList.push({
          id: new Date().getTime(),
          leftValue: '',
          rightValue: '',
          rightType: 'script',
          isEqualBegin: false,
        })
        break
      case 'del':
        if (assignList.length == 1) {
          warning({
            title: `不可删除`,
            content: <div className="whitespace-break-spaces">{`赋值条件至少有一项`}</div>,
          })
          return
        }
        assignList.splice(rowIndex, 1)
        break
      case 'rightType':
        assignList[rowIndex].rightType = leftVal
        if (leftVal == 'script') {
          assignList[rowIndex].rightValue = ''
        } else {
          assignList[rowIndex].rightValue = {}
        }
        break
      case 'change':
        //判断右值是否等于开头，更新标识
        if (/^=/.test(rightVal)) {
          isEqualBegin = true
        } else {
          isEqualBegin = false
        }
        if (changeType == 'left') assignList[rowIndex].leftValue = leftVal.value
        if (changeType == 'right') {
          assignList[rowIndex].rightValue = rightVal
          assignList[rowIndex].isEqualBegin = isEqualBegin
        }
        break
    }

    setAssignList(JSON.parse(JSON.stringify(assignList)))
    onChange(JSON.parse(JSON.stringify(assignList)))
  }
  //决策表选择更改
  const changeTable = async (val, rowIndex) => {
    // val.value
    // val.label
    // const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    const { body } = await detail({
      // decisionName: val,
      decisionName: val.value,
      version: '',
    })
    const { params, fields } = body
    assignList[rowIndex].rightValue = {
      ...assignList[rowIndex].rightValue,
      tableNo: val.value,
      tableDesc: val.label,
      // tableNo:val,
      // tableDesc:val,
      inputs: params.map((item) => ({
        ...item,
        keyCode: item.name,
        keyCodeDesc: item.desc ? `${item.name}(${item.desc})` : item.name,
        valueCode: '',
        valueType: '',
        valueDataType: '',
      })),
      fields: fields.map((item) => ({
        ...item,
        value: item.name,
        label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
      })),
      output: '',
    }
    // setCurrentNode(tmpCurrent)
    setAssignList(JSON.parse(JSON.stringify(assignList)))
    onChange(JSON.parse(JSON.stringify(assignList)))
  }
  const changeTableOutput = (val, rowIndex) => {
    // const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    assignList[rowIndex].rightValue = {
      ...assignList[rowIndex].rightValue,
      output: val,
    }
    // console.log({ tmpCurrent })
    // setCurrentNode(tmpCurrent)
    setAssignList(JSON.parse(JSON.stringify(assignList)))
    onChange(JSON.parse(JSON.stringify(assignList)))
  }
  const handleSearch = async (value) => {
    if (value) {
      const decisionTableRes = await getList({ pageNo: 1, pageSize: 50, decisionName: value })
      if (decisionTableRes.code == '0') {
        const list = decisionTableRes.body?.data?.map((item) => ({
          label: `${item.decisionName}(${item.desc})`,
          value: item.decisionName,
        }))
        setDecisionTableList(list)
      }
    } else {
      setDecisionTableList([])
    }
  }
  const decisionTablecols = [
    {
      title: 'key',
      dataIndex: 'keyCodeDesc',
    },
    {
      title: 'value',
      dataIndex: 'valueCode',
      render: (value, record, rowIndex) => {
        const { valueType, valueCode } = record
        let val = ''
        if (valueCode) {
          if (valueCode.indexOf('-') > -1) {
            val = valueCode //前缀已在，就不用再重复拼前缀了
          } else {
            val = `${treePrefixEnum[valueType]}-${record.valueCode}` //返显时要补上前缀，因为下拉框里是有前缀的
          }
        }

        return (
          <div className="table-select">
            <TreeSelect
              placeholder="请选择(特征、属性、指标)"
              disabled={mode != 'edit'}
              onChange={(val) => handleSelectLeft(val, rowIndex, record)}
              value={val}
              showSearch
              style={{ width: '100%', marginBottom: 0 }}
              styles={{
                popup: {
                  root: {
                    maxHeight: 600,
                    overflow: 'auto',
                  },
                },
              }}
              allowClear
              treeDefaultExpandAll>
              {renderTreeNode(attrList)}
            </TreeSelect>
          </div>
        )
      },
    },
  ]
  const handleSelectLeft = (v, rowIndex, rowData) => {
    // findItem
    const { dataType, ruleType } = findItem(v, attrList) || {}
    rowData.valueCode = v
    ;((rowData.valueType = ruleType), (rowData.valueDataType = dataType))
    console.log({ currentNode })
    const tmpCurrent = JSON.parse(JSON.stringify(currentNode))
    // let isEqualBegin = false
    // const {
    //   data: {
    //     busiData: { assignList },
    //   },
    // } = tmpCurrent
    setCurrentNode(tmpCurrent)

    // changeNodeData(id, { 'leftValue': v, "leftType": ruleType, 'operator': null, 'rightValue': "" });
    // this.setState({ operatorList: this.filterOperator(dataType), showRight: true });
  }

  useAsyncEffect(async () => {
    // let indicatorList = []
    // const result = await masterFlowIndicator({ flowNo: masterDecisionFlowNo })
    // if (result.code == '0') {
    //   result.body.forEach((item) => {
    //     indicatorList.push({
    //       label: `${item.name}(${item.desc}) - ${item.dataType}`,
    //       value: item.name,
    //     })
    //   })
    //   setIndicator(indicatorList)
    // }
    setIndicator(indicatorList)
  }, [indicatorList])

  useAsyncEffect(async () => {
    const list = []
    if (Array.isArray(value) && value.length > 0) {
      setAssignList(value || [])
      await value?.myForEach(async (item) => {
        const { rightType, rightValue } = item
        if (rightType == 'decision_table' && mode != 'diff') {
          const valObj = typeof rightValue == 'string' ? JSON.parse(rightValue || '{}') : rightValue
          // const valObj = rightValue
          const { tableNo, tableDesc } = valObj
          if (tableNo) {
            const { body } = await detail({
              // decisionName: val,
              decisionName: tableNo,
              version: '',
            })
            const { fields } = body
            valObj.fields = fields.map((item) => ({
              ...item,
              value: item.name,
              label: item.desc ? `${item.name}(${item.desc}) - ${item.dataType}` : item.name,
            }))
            item.rightValue = valObj
            list.filter((item) => item.value == tableNo).length == 0
              ? list.push({ value: tableNo, label: `${tableNo}(${tableDesc || ''})` })
              : null
          }
        }
      })
      setDecisionTableList(list)
    }
  }, [value])

  const handleCopyInfo = (leftValue) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(leftValue) //https下才能用
        .then(() => {
          message.success('复制成功')
        })
        .catch((error) => {
          clogging.custom({
            type: 'error',
            title: '复制失败',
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

  return (
    <>
      <div span={24}>
        {assignList?.map((item, index) => {
          if (item.rightType == 'decision_table' && mode != 'diff') {
            item.rightValue =
              typeof item.rightValue == 'string'
                ? JSON.parse(item?.rightValue || '{}')
                : item.rightValue
          }

          const { _diffType } = item
          return (
            <>
              <div
                key={item.id}
                className={'mb-[10px] flex  items-center diffcolor_' + _diffType}
                // className="mb10 df aic"
              >
                <span className="calculate__con_leftassign">
                  {item.leftValue && (
                    <div className="calculate__con_leftassign-div">
                      <Tooltip placement="top" title="查看">
                        <Button
                          icon={<EyeTwoTone className="calculate__con_leftassign-btn-icon" />}
                          className="calculate__con_leftassign-btn"
                          onClick={() => {
                            window.open(`/flow/deciFlow/detailsView?ruleNo=${masterDecisionFlowNo}`)
                          }}></Button>
                      </Tooltip>
                      <Tooltip placement="top" title="复制信息">
                        <Button
                          icon={<FileTextOutlined className="calculate__con_leftassign-btn-icon" />}
                          className="calculate__con_leftassign-btn"
                          onClick={() => {
                            handleCopyInfo(item.leftValue)
                          }}></Button>
                      </Tooltip>
                    </div>
                  )}

                  <Select
                    labelInValue
                    showSearch
                    className="w100%"
                    defaultValue={{ value: item.leftValue }}
                    value={item.leftValue}
                    placeholder="请选择识别节点"
                    options={indicator}
                    disabled={mode != 'edit'}
                    onChange={(val) => assignOpt('change', index, val, '', 'left')}></Select>
                </span>
                {/* <span className="ml10 mr10 fs18 fwb c2100C7">=</span> */}
                <span className="ml10 mr8 w15%">
                  <Select
                    defaultValue={item?.rightType || 'script'}
                    value={item?.rightType || 'script'}
                    placeholder="请选择赋值格式"
                    className="w100%"
                    disabled={mode != 'edit'}
                    onChange={(val) => assignOpt('rightType', index, val, '', '')}>
                    <Option value="script">脚本</Option>
                    <Option value="decision_table">决策表</Option>
                  </Select>
                </span>

                <span className="w35% ml8 ">
                  {/* 比对模式决策表也显示文本框 */}
                  {item.rightType != 'decision_table' || mode == 'diff' ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Input
                        placeholder="指标赋值"
                        disabled={mode != 'edit'}
                        style={{
                          flex: 1,
                          border: item.isEqualBegin ? '3px solid #003dbb' : null,
                        }}
                        defaultValue={item.rightValue}
                        value={item.rightValue}
                        title={item.rightValue}
                        onChange={(e) => assignOpt('change', index, '', e.target.value, 'right')}
                      />
                      {renderScriptReferences(item.rightValue)}
                    </span>
                  ) : (
                    // 选择决策表decisionTableList
                    <Select
                      labelInValue
                      showSearch
                      className="w100b"
                      disabled={mode != 'edit'}
                      // defaultValue={item.rightValue?.tableNo}
                      defaultValue={{ value: item.rightValue?.tableNo }}
                      value={{ value: item.rightValue?.tableNo }}
                      placeholder="请选择决策表节点"
                      onSearch={handleSearch}
                      options={decisionTableList}
                      onChange={(val) => changeTable(val, index)}></Select>
                  )}
                </span>

                <span className="w15% ml10">
                  <Space
                    style={{
                      color: 'rgba(0, 0, 0, 0.6)',
                    }}>
                    {item.rightType == 'decision_table' && mode != 'diff' && (
                      <>
                        <a
                          disabled={!item.rightValue?.tableNo}
                          href={`/decision-table/detailsView?ruleNo=${item.rightValue?.tableNo}`}
                          target="_blank"
                          rel="noreferrer">
                          查看
                        </a>
                        <a
                          disabled={!item.rightValue?.tableNo}
                          href={`/decision-table/data-config?ruleNo=${item.rightValue?.tableNo}`}
                          target="_blank"
                          rel="noreferrer">
                          决策表数据
                        </a>
                        {/* <a onClick={() => assignOpt('del', index)}>决策表数据</a> */}
                      </>
                    )}

                    {mode == 'edit' && (
                      <Tooltip title="添加一行">
                        <PlusCircleOutlined
                          style={{
                            marginLeft: '8px',
                            fontSize: '18px',
                            display: 'block',
                          }}
                          onClick={() => assignOpt('add')}
                        />
                      </Tooltip>
                    )}
                    <Popover content={<AssignmentContent />} title="输入说明">
                      <QuestionCircleOutlined
                        style={{
                          display: 'block',
                          fontSize: '18px',
                          // color: '#f5222d',
                        }}
                      />
                    </Popover>

                    {mode == 'edit' && (
                      <Tooltip title="删除">
                        <Popconfirm
                          key="delete"
                          title={`确认删除吗?`}
                          okText="确定"
                          cancelText="取消"
                          onConfirm={() => assignOpt('del', index)}>
                          <DeleteOutlined
                            style={{
                              display: 'block',
                              fontSize: '18px',
                            }}
                          />
                        </Popconfirm>
                      </Tooltip>
                    )}
                  </Space>
                </span>
              </div>

              {/* 非diffmode下才显示决策表入参 */}
              {item.rightType == 'decision_table' && item.rightValue.inputs && mode != 'diff' && (
                <Row gutter={16} className="mb10">
                  <Col span={12}>
                    <Card size="small" title="决策表入参">
                      <ProTable
                        pagination={false}
                        style={{ border: '1px solid #E5E5E5' }}
                        options={false}
                        search={false}
                        toolBarRender={false}
                        headerTitle=""
                        rowKey={'key'}
                        scroll={{ y: 500 }}
                        columns={decisionTablecols}
                        dataSource={item.rightValue.inputs}></ProTable>
                    </Card>
                  </Col>
                  <Col span={8} style={{ maxWidth: '34%', paddingRight: 0, flexBasis: '34%' }}>
                    <Card size="small" title="决策表出参">
                      <Select
                        // labelInValue
                        className="w100%"
                        value={item.rightValue?.output}
                        placeholder="请选择出参"
                        disabled={mode != 'edit'}
                        options={item.rightValue?.fields}
                        onChange={(val) => changeTableOutput(val, index)}></Select>
                    </Card>
                  </Col>
                </Row>
              )}
            </>
          )
        })}
      </div>
    </>
  )
}

export default memo(AssignConfig)
