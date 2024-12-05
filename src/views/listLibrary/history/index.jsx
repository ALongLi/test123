import { useEffect, useRef, useState } from 'react'
import { Button, message, Modal, Popconfirm, Space, Tag } from 'antd'
import ProTable from '@ant-design/pro-table'
import { queryHistoryList } from '@/services/bwlist/rule'
import { convertListToMap } from '@/utils/common'
import moment from 'moment'
import { MenuUnfoldOutlined } from '@ant-design/icons'
import AuthWrapper from '@/components/AuthWrapper'
import './index.ctc.css'

const statusEnum = {
  [false]: {
    text: '禁用',
    color: 'red',
  },
  [true]: {
    text: '启用',
    color: 'green',
  }
}
function TableList({ goto, allEnumObj }) {
  const statusEnum = convertListToMap('code', 'name', allEnumObj?.statusList)
  const actionRef = useRef()
  const globalData = useRef()
  const formRef = useRef()
  const [dataSource, setDataSource] = useState([])

  const initColumns = [
    {
      title: 'id',
      dataIndex: 'id',
      hideInSearch: true,
      hideInTable: true
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      sorter: (a, b) => a.ruleNo.localeCompare(b.ruleNo, 'zh-CN'),
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      render: (_, { ruleNo }) => <a onClick={() => goto(`/bwlist/ruleConfig/detail?type=view&ruleNo=${ruleNo}`)}>{ruleNo}</a>
    },
    {
      title: '规则版本',
      dataIndex: 'ruleVersion',
      hideInSearch: true,
      sorter: (a, b) => a.ruleVersion - b.ruleVersion,
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      hideInSearch: true,
      sorter: (a, b) => a.ruleDesc.localeCompare(b.ruleDesc, 'zh-CN'),
    },
    {
      title: '名单库编号', //根据名单库编号从
      dataIndex: 'listNo',
      hideInSearch: true,
      sorter: (a, b) => a.listNo.localeCompare(b.listNo, 'zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueType: 'select',
      hideInSearch: true,
      sorter: (a, b) => a.status - b.status,
      valueEnum: statusEnum,
    },
    {
      title: '操作人',
      dataIndex: 'updateUserName',
      width: 120,
      sorter: (a, b) => a.updateUserName.localeCompare(b.updateUserName, 'zh-CN'),
    },
    {
      title: '操作时间',
      dataIndex: 'operateDateRange',
      valueType: 'dateRange',
      formItemProps: {
        rules: [
          {
            required: true,
            message: '此项为必选项',
          },
        ],
      },
      render: (_, { datachangeLasttime }) => <>{datachangeLasttime}</>,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
  ]

  /**
  * 查询
  */
  const requestDataSource = async () => {
    const params = formRef.current.getFieldsValue()
    const newParams = {
      ...params,
      startDay: params?.operateDateRange[0].format('YYYY-MM-DD'),
      endDay: params?.operateDateRange[1].format('YYYY-MM-DD')
    }
    delete newParams?.operateDateRange
    const { body, code, message: msg } = await queryHistoryList(newParams)
    if (code == '0') {
      //取表格数据的逻辑：现场results中取ruleNo,再根据ruleNo去ruleHistoryMap取出记录
      const { results, ruleHistoryMap } = body
      const ruleNoMap = {}
      results?.map(item => {
        ruleNoMap[item?.ruleNo] = item
      })
      let newDataSource = []
      Object.keys(ruleNoMap).map(key => {
        console.log('111', key, ruleHistoryMap[key])
        newDataSource = [...newDataSource, ...Object.values(ruleHistoryMap[key])]
      })
      setDataSource(newDataSource)
      globalData.current = newDataSource
    }
    // if (code != 0) {
    //   message.error(msg)
    // }
    // globalData.current = body.results
    // setDataSource(body.results)
  }
  /**
   * 重置
   */
  const resetDataSource = async () => {
    actionRef.current.reset()
  }


  return (
    <div className='rule-history-container'>
      <ProTable
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          optionRender: () => [
            <AuthWrapper auth={['list_rule_log:view', 'B00000204']}>
              <Button key="sreach" type="primary" onClick={requestDataSource}>
                查询
              </Button>
            </AuthWrapper>,
            <Button key="reset" onClick={resetDataSource}>
              重置
            </Button>,
          ],
        }}
        headerTitle={
          <>
            <MenuUnfoldOutlined className="mr5" />
            <span className="dib fs16 fwb mr5">查询结果</span>
            <span className="fs13 c9eacb4">最多显示1000条数据</span>
          </>
        }
        manualRequest={true}
        options={{
          show: false,
          density: false,
          fullScreen: false,
          setting: true,
          reload: false,
          search: {
            onSearch: (value) => {
              if (!value) {
                setDataSource(globalData.current)
              } else {
                let globalCartQuery = dataSource.filter((item, index) => {
                  let isCheck = false
                  for (let key in item) {
                    if (String(item[key]).indexOf(value) > -1) {
                      isCheck = true
                    }
                  }
                  return isCheck
                })

                setDataSource(globalCartQuery)
              }
            },
          },
        }}
      />
    </div>
  )
}
export default TableList