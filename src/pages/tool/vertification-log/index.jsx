import ProTable from '@ant-design/pro-table'
import React, { useRef, useState, useEffect } from 'react'
import { getEnumMap } from '@/utils/common'
import { publishTypeEnum } from '@/config/vertificationRule'
import { getSelect, getLogList } from '@/services/vertification-rule'

import { withNavigation } from '@/components/BasePage'
import { Tag } from 'antd'

export default withNavigation(({ roles, goto }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const [applyScopeData, setApplyScopeData] = useState({})
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const initColumns = [
    {
      title: '来源',
      dataIndex: 'source',
      hideInTable: true,
      valueEnum: publishTypeEnum.list,
      initialValue: 'nse',
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          fetchSelect(value)
          formRef?.current?.resetFields(['applyScope'])
        },
      },
    },
    {
      title: '配置编号',
      dataIndex: 'refRuleNo',
      width: 120,
      render: (data) => <Tag color="cyan">{data}</Tag>,
    },
    {
      title: 'id',
      dataIndex: 'id',
      hideInSearch: true,
      hideInTable: true
    },
    {
      title: '应用范围',
      dataIndex: 'applyScope',
      width: 120,
      valueEnum: applyScopeData,
    },
    {
      title: '状态',
      dataIndex: 'enable',
      width: 120,
      valueEnum: {
        true: '启用',
        false: '禁用'
      },
    },
    {
      title: '版本号',
      dataIndex: 'version',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '信息',
      dataIndex: 'message',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '操作',
      dataIndex: 'option',
      width: 100,
      hideInSearch: true,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (roles.includes('nse_dynamic_config_script:view')) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                window.open(`/tool/vertification-log/details?id=${record.id}`)
              }}>
              查看
            </a>
          )
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    fetchSelect("nse")
  }, [])

  /**
   * 获取应用范围选项
   */
  async function fetchSelect(value) {
    const res = await getSelect({ source: value })
    if (res.code == '0') {
      let listMap = getEnumMap(res?.body, 'label')
      setApplyScopeData(listMap)
    }
  }

  const expandedRowRender = (record) => {
    const data = []
    let whitelistSize = record?.whitelist?.length || 0
    let blacklistSize = record?.blacklist?.length || 0
    let maxSize = whitelistSize > blacklistSize ? whitelistSize : blacklistSize
    for (let i = 0; i < maxSize; i += 1) {
      data.push({
        key: i,
        whitelist: record?.whitelist[i] || '',
        blacklist: record?.blacklist[i] || '',
      })
    }
    return (
      <ProTable
        columns={[
          { title: '白名单', dataIndex: 'whitelist', key: 'whitelist', width: 500 },
          { title: '黑名单', dataIndex: 'blacklist', key: 'blacklist', width: 500 },
        ]}
        headerTitle={false}
        search={false}
        options={false}
        dataSource={data}
        pagination={false}
      />
    )
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params) => {
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          let response = await getLogList(relParams)
          if (response?.success) {
            setExpandedRowKeys(response?.data.map((item) => item?.id))
            return response
          }
          return {
            data: [],
            success: true,
            total: 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}
        expandable={{
          expandedRowKeys,
          expandedRowRender,
          onExpand: (expanded, record) => {
            if (expanded) {
              setExpandedRowKeys([...expandedRowKeys, record?.id])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.id))
            }
          },
        }}
      ></ProTable>
    </>
  )
})
