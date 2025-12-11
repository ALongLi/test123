import React, { useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { Button, Space, Card, Tag, message, Select, Form } from 'antd'
import { connect } from 'react-redux'
import CommonHistoryList from '@/components/CommonHistoryList'
import NewAndOr from '@/components/NewAndOr'
import { getEnumMap } from '../Components/EditTable'
import { backtracking, cancel, getDetail } from '@/services/counter'
import { splitStrategyList } from '../Details'
import { useSelector } from 'react-redux'
import { isCanOption } from '@/utils/member'
// import { useBoolean } from 'ahooks'
import './index.scss'

const backtrackingEnum = {
  TC_INIT: {
    text: '未回溯',
    color: 'magenta',
  },
  TC_ING: {
    text: '回溯中',
    color: 'cyan',
  },
  TC_SUC: {
    text: '回溯成功',
    color: 'green',
  },
  TC_CANCEL: {
    text: '已取消',
    color: 'green',
  },
  TC_FAIL: {
    text: '回溯失败',
    color: 'red',
  },
}
let splitStrategyListEnum = {}
splitStrategyList.forEach((item) => {
  splitStrategyListEnum[item?.value] = {
    text: item?.label,
  }
})
const DetailsView = (props) => {
  const {
    goto,
    details,
    roles,
    counterTimeEnum,
    counterTypeEnum,
    counterTimeEnum2,
    ruleNo,
    ruleVersion,
  } = props
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  const [form] = Form.useForm()
  const counterTimeEnumMap = getEnumMap(counterTimeEnum)
  const counterTimeEnumMap2 = getEnumMap(counterTimeEnum2)
  const counterTypeEnumMap = getEnumMap(counterTypeEnum)
  const actionRef = useRef()
  // const [isBacktracking, { setTrue }] = useBoolean(false)
  const [dataSource, setDataSource] = useState(() => details?.actionList || [])

  const columns = [
    {
      title: '统计项',
      dataIndex: 'actionKey',
      tooltip: '自动生成',
      ellipsis: true,
    },
    {
      title: '统计客体',
      dataIndex: 'fieldName',
      valueType: 'select',
      ellipsis: true,
    },
    {
      title: '统计精度',
      dataIndex: 'accuracy',
      valueEnum: counterTimeEnumMap,
      width: 120,
    },
    {
      title: '统计窗口',
      dataIndex: 'timeWindow',
      // valueType: 'digit',
      render: (_, record) => {
        return `${record?.timeWindow}-${counterTimeEnumMap2[record?.timeUtil]['text']}`
      },
    },
    {
      title: '统计方式',
      dataIndex: 'statisticType',
      valueEnum: counterTypeEnumMap,
      width: 120,
    },
    {
      title: '去重标识',
      dataIndex: 'removeDuplicateFieldName',
    },
    {
      title: '回溯状态',
      valueType: 'batchStatus',
      render: (text, record) => {
        return record?.batchStatus ? (
          <Tag color={backtrackingEnum[record?.batchStatus]?.['color']}>
            {backtrackingEnum[record?.batchStatus]?.['text']}
          </Tag>
        ) : (
          '-'
        )
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record) => {
        let optionDom = []
        if (record?.isSupprotBacktracking) {
          optionDom.push(
            <a
              key="editable"
              // disabled={isBacktracking}
              onClick={() => {
                handleBacktracking(record?.actionKey)
              }}>
              回溯
            </a>
          )
        }
        if (
          record?.isSupprotCancle &&
          isCanOption(roles, ['counter_data_flow:edit', 'B00000163'])
        ) {
          optionDom.push(
            <a
              key="editable"
              onClick={() => {
                handleCancel(record?.actionKey)
              }}>
              取消回溯
            </a>
          )
        }
        return optionDom
      },
      fixed: 'right',
    },
  ]
  // 回溯
  const handleBacktracking = async (actionKey) => {
    const { platform } = await form.validateFields()
    const hide = message.loading('正在回溯')
    let res = await backtracking({
      flowName: details?.flowName,
      actionKey,
      platform,
    })
    hide()
    if (res.code === '0') {
      message.success('操作成功')
      setDataSource((state) => {
        return state.map((item) => {
          if (item.actionKey === actionKey) {
            return {
              ...item,
              batchStatus: 'TC_ING',
              isSupprotCancle: true,
              isSupprotBacktracking: false,
            }
          }
          return item
        })
      })
      // setTrue()
    }
  }
  // 取消回溯
  const handleCancel = async (actionKey) => {
    const { platform } = await form.validateFields()
    const hide = message.loading('正在取消')
    let res = await cancel({
      flowName: details?.flowName,
      actionKey,
      platform,
    })
    hide()
    if (res.code === '0') {
      message.success('取消成功')
      setDataSource((state) => {
        return state.map((item) => {
          if (item.actionKey === actionKey) {
            return {
              ...item,
              batchStatus: 'TC_INIT',
              isSupprotBacktracking: true,
              isSupprotCancle: false,
            }
          }
          return item
        })
      })
    }
  }
  // 回溯站点变化
  const platformChange = async (val) => {
    if (val) {
      const param = new URL(location.href)?.searchParams
      let { code, body } = await getDetail({
        flowName: param.get('ruleNo') || '',
        version: param.get('ruleVersion') || '',
        platform: val,
      })
      if (code === '0') {
        setDataSource(body?.actionList || [])
      }
    }
  }
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={details}
          columns={[
            {
              title: '流量名称',
              dataIndex: 'flowName',
              copyable: true,
            },
            {
              title: '流量描述',
              dataIndex: 'flowDesc',
              ellipsis: true,
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="流量配置" className="mt20">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={details}
          columns={[
            {
              title: '运行站点',
              dataIndex: 'platform',
              valueEnum: webSite.map,
            },
            {
              title: '流量来源',
              dataIndex: 'cp',
              copyable: true,
              render: (_, item) => {
                return item?.cp?.map((v) => {
                  return v && <Tag key={v}>{v}</Tag>
                })
              },
            },
            {
              title: '时间标识',
              dataIndex: 'timeField',
              ellipsis: true,
            },
            {
              title: '主客体多值拆分推送方式',
              dataIndex: 'splitStrategy',
              valueEnum: splitStrategyListEnum,
            },
            {
              title: '统计主体',
              dataIndex: 'principals',
              ellipsis: true,
              render: (_, item) => {
                return item?.principals?.map((v, index) => {
                  return (
                    v && (
                      <Tag key={v} color="blue">
                        {v}
                      </Tag>
                    )
                  )
                })
              },
            },
          ]}></ProDescriptions>
        <Card
          title="流量规则"
          variant="borderless"
          style={{
            marginTop: '20px',
          }}>
          <NewAndOr
            data={details?.dataFlowRule || ''}
            configNo={ruleNo}
            configVersion={ruleVersion}
            configType="counter"
            highlightID={[]}
            mode="view"
          />
        </Card>

        <ProTable
          bordered
          className="no_padding"
          dataSource={dataSource}
          columns={columns}
          search={false}
          pagination={false}
          options={false}
          rowKey="actionKey"
          headerTitle={
            <Form
              form={form}
              layout={'horizontal'}
              initialValues={{ platform: details?.platform?.[0] || '' }}>
              <Form.Item
                label="回溯站点"
                name="platform"
                rules={[{ required: true, message: '请选择回溯站点' }]}>
                <Select
                  placeholder="请选择"
                  showSearch
                  style={{ width: '150px' }}
                  allowClear
                  options={webSite.list.filter((item) => details?.platform?.includes(item.value))}
                  onChange={platformChange}
                />
              </Form.Item>
            </Form>
          }
          toolBarRender={() => []}
        />
      </Card>
      <CommonHistoryList
        historyType="COUNTER_FLOW_DATA"
        ruleNo={details.flowName}
        editAuth={isCanOption(roles, ['counter_data_flow:edit', 'B00000163'])}
      />

      <div className="details_footer">
        <div className="details_footer_left"></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/counter')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
function mapStateToProps(state) {
  const {
    counter: { counterTimeEnum, counterTimeEnum2, counterTypeEnum },
  } = state.common
  return { counterTypeEnum, counterTimeEnum, counterTimeEnum2 }
}
export default connect(mapStateToProps)(DetailsView)
