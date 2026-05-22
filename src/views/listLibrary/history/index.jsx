import { useRef, useState } from 'react'
import { Button } from 'antd'
import ProTable from '@ant-design/pro-table'
import { queryHistoryList } from '@/services/bwlist/rule'
import { convertListToMap } from '@/utils/common'
import { MenuUnfoldOutlined } from '@ant-design/icons'
import AuthWrapper from '@/components/AuthWrapper'
// import './index.ctc.css'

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
    const params = await formRef.current.validateFields()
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
        newDataSource = [...newDataSource, ...Object.values(ruleHistoryMap[key])]
      })
      setDataSource(newDataSource)
      globalData.current = newDataSource
    }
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
            <AuthWrapper  key="sreach" auth={['list_rule_log:view', 'B00000204']}>
              <Button type="primary" onClick={requestDataSource}>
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
            <span className="inline-block font-size-16 font-bold mr5">查询结果</span>
            <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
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
                let globalCartQuery = dataSource.filter((item) => {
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