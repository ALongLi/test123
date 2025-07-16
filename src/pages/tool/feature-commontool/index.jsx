import ProTable from '@ant-design/pro-table'
import React, { useRef, useState, useEffect } from 'react'
import CommonStatus from '@/components/CommonStatus'
import { runtimeStatusEnum } from '@/config/featureCommonTool'
import { getFeatureList } from '@/services/feature-manage'
import { withNavigation } from '@/components/BasePage'
import { Button, TreeSelect } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import useUrlState from '@/hooks/useUrlState'
import {useSelector,useDispatch } from 'react-redux'
import { getFeatureTreeData } from '@/store/stateSlice/commonSlice'

export default withNavigation(({ goto, roles }) => {
  const actionRef = useRef()
  const formRef = useRef()
  const [urlState, setUrlState] = useUrlState({})
  const dispatch = useDispatch()
  const featureList =  useSelector((state) => state?.common?.featureList||[])
  const initColumns = [
    {
      title: '特征名称',
      dataIndex: 'fname',
      width: 200,
      initialValue: urlState?.fname,
    },
    {
      title: '特征描述',
      dataIndex: 'desc',
      width: 150,
      initialValue: urlState?.desc,
    },
    {
      title: '特征类型',
      dataIndex: 'dataType',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatusEnum
    },
    {
      title: '特征分类',
      dataIndex: 'fcno',
      hideInTable: true,
      initialValue: urlState?.fcno,
      valueType: 'treeSelect',
      renderFormItem: (_, { defaultRender, type }) => {
        if (type !== 'form') {
          return (
            <TreeSelect
              showSearch
              treeNodeFilterProp="title"
              notFoundContent={null}
              treeData={featureList?.treeData||[]}
              allowClear></TreeSelect>
          )
        }
        return defaultRender(_)
      },

    },
    {
      title: '特征分类',
      dataIndex: 'categoryPath',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '特征风险域',
      dataIndex: 'riskDomain',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '是否共享',
      dataIndex: 'shared',
      hideInSearch: true,
      valueEnum: {
        true: {
          text: '是',
        },
        false: {
          text: '否',
        },
      },
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
      initialValue: urlState?.scriptBody,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '忽略风险域',
      dataIndex: 'isDomainIgnored',
      initialValue: 'true',
      valueEnum: {
        true: { text: '是' },
        false: { text: '否' },
      },
      hideInTable: true,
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
        if (roles.includes('system_tools_d:view')) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                window.open(`/feature-manage/feature/detailsView?ruleNo=${record.fname}`)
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
    const fetchData = async () => {
      if (featureList?.treeData?.length === 0) {
        await dispatch(getFeatureTreeData())
      }
    }

    fetchData()
  }, [dispatch, featureList]) 

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="fname"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getFeatureList(relParams)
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
              disabled={!roles.includes('system_tools_d:view')}
              onClick={() => {
                window.open('/feature-manage/feature/details?type=add')
              }}>
              新建
            </Button>,
          ],
        }}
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
      ></ProTable>
    </>
  )
})
