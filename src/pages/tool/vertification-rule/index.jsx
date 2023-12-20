import ProTable from '@ant-design/pro-table'
import React, { useRef, useState, useEffect } from 'react'
import { getEnumMap } from '@/utils/common'
import { publishTypeEnum } from '@/config/vertificationRule'
import { getSelect, getConfigList, enableByRuleNo,deleteByRuleNo } from '@/services/vertification-rule'

import { withNavigation } from '@/components/BasePage'
import { message, Button, Modal, Tag } from 'antd'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'

export default withNavigation(({ goto,query, roles }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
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
      dataIndex: 'ruleNo',
      width: 120,
      render: (data) => <Tag color="cyan">{data}</Tag>,
    },
    {
      title: '应用范围',
      dataIndex: 'applyScope',
      width: 120,
      valueEnum: applyScopeData,
    },
    {
      title: '配置id',
      dataIndex: 'id',
      width: 120,
      hideInSearch: true,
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
      width: 150,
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
                goto(`/tool/vertification-rule/details?ruleNo=${record.ruleNo}&type=view`)
              }}>
              查看
            </a>
          )
        }
        if (roles.includes('nse_dynamic_config_script:edit')) {
          //判断是否有页面按钮操作权限
          arr.push(
            <a
              key="edit"
              onClick={() => {
                goto(`/tool/vertification-rule/details?ruleNo=${record.ruleNo}&type=edit`)
              }}>
              编辑
            </a>
          )
        }
        if (roles.includes('nse_dynamic_config_script:delete')) {
          //判断是否有页面按钮操作权限
          arr.push(
            <a key="delete" onClick={() => onDelete([record.ruleNo])}>
              删除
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

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    message.info('待开发')
    // window.open(`/event-query/detailsView?eventId=${record?.eventId}`)
  }

  /**
   * 删除
   */
  const onDelete = async (params) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        const { code, message: msg } = await deleteByRuleNo({
          ruleNos: params,
        })
        if (code == '0') {
          message.success(msg || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else{
          message.warning(msg)
          reload()
        }
      },
    })
  }

  const reload = () => {
    actionRef.current.reload()
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  /**
   * 批量启用禁用
   */
  const onDisabled = async (enable) => {
    Modal.confirm({
      title: enable == true ? '确认启用吗？' : '确认禁用吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let {code,message:msg} = await enableByRuleNo({
          enable,
          ruleNos: selectedRowKeys,
        })
        if (code === '0') {
          message.success(msg|| '成功')
          setSelectedRowKeys([])
          reload()
        } else{
          message.warning(msg)
        } 
      },
    })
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
        rowKey="ruleNo"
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
          let response = await getConfigList(relParams)
          if (response?.success) {
            setExpandedRowKeys(response?.data.map((item) => item?.ruleNo))
            return response
          }
          return {
            data: [],
            success: true,
            total: 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!roles.includes('nse_dynamic_config_script:edit')}
              onClick={() => {
                window.open('/tool/vertification-rule/details')
              }}>
              新增配置
            </Button>,
          ],
        }}
        toolBarRender={() => {
          let arr = []
          if (roles.includes('nse_dynamic_config_script:edit')) {
            arr.push(
              <>
                <Button
                  key="enable"
                  type='primary'
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => onDisabled(true)}>
                  批量启用
                </Button>
                <Button
                  key="disable"
                  type='danger'
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => onDisabled(false)}>
                  批量禁用
                </Button>
                <Button key="out" type='danger' disabled={selectedRowKeys.length === 0} onClick={() => onDelete(selectedRowKeys)}>
                  批量删除
                </Button>
              </>
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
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
              setExpandedRowKeys([...expandedRowKeys, record?.ruleNo])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.ruleNo))
            }
          },
        }}
      ></ProTable>
    </>
  )
})
