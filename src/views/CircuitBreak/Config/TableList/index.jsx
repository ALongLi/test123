import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { TreeSelect, Button, Modal } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { isCanOption } from '@/utils/member'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp } from '@/services/circuit-break'
import {queryConfigList} from '@/services/circuit-break'
import { async } from '@antv/x6/lib/registry/marker/async'
const { confirm } = Modal
function TableList(props) {
  const { goto, roles, eventPoint, authDomains } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [sceneCodeEnum, setSceneCodeEnum] = useState([])
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      hideInTable: true,
      valueEnum: eventPoint.selectMap,
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          fetchSelect(value)
          formRef?.current?.resetFields(['sceneCode'])
        },
      },
    },
    {
      title: '场景',
      dataIndex: 'sceneCode',
      hideInTable: true,
      valueEnum: sceneCodeEnum,
      ellipsis: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      hideInTable: true,
      valueEnum: authDomains,
      ellipsis: true,
    },
    {
      title: '熔断配置编号',
      dataIndex: 'configId',
      hideInTable:true
    },

    {
      title: '熔断配置编号',
      dataIndex: 'id',
      hideInSearch:true
    },
    {
      title: '熔断配置类型',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '熔断描述',
      dataIndex: 'dataType',
      hideInSearch: true,
    },
    // {
    //   title: '特征分类',
    //   dataIndex: 'fcno',
    //   hideInTable: true,
    //   renderFormItem: (_, { defaultRender, type }) => {
    //     if (type !== 'form') {
    //       return (
    //         <TreeSelect
    //           showSearch
    //           treeNodeFilterProp="title"
    //           notFoundContent={null}
    //           treeData={treeData}
    //           allowClear></TreeSelect>
    //       )
    //     }
    //     return defaultRender(_)
    //   },
    // },
    {
      title: '接入点',
      dataIndex: 'epNo',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '是否启用',
      dataIndex: 'circuitBreakEnabled',
      hideInSearch: true,
    },
    {
      title: '阈值类型',
      dataIndex: 'thresholdType',  //两种，用颜色区分
      hideInSearch: true,
    },
    {
      title: '熔断阈值（百分比）',
      dataIndex: 'threshold',
      hideInSearch: true,
    },
    {
      title: '熔断阈值（绝对值）',
      dataIndex: 'absoluteThreshold',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['nse_feature:view'])) {
          arr.push(
            <a
              key="view"
              href={`/circuit-break/config/details?id=${record.id}&type=view`}
              target='_blank'
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_feature:edit'])) {
          arr.push(
            <a
              key="edit"
              href={`/circuit-break/config/details?id=${record.id}&type=edit`}
              target='_blank'
              rel="noreferrer"
              id="btnFeatureDetail">
              修改
            </a>
          )
        }
        if (isCanOption(roles, ['nse_feature:edit'])) {
          arr.push(
            <a
              key="sample"
              href={`/circuit-break/config/sample?configId=${record.configId}`}
              target='_blank'
              rel="noreferrer"
              id="btnFeatureDetail">
              抽样
            </a>
          )
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    (async () => {
      const { code, body, message: msg } = await getAllScenes()
      if (code == '0') {
        let newObj = {}
        body.forEach((item) => {
          newObj[item?.key] = { text: item?.value }
        })
        setSceneCodeEnum(newObj)
      }
    })()
  }, [])

  //根据cp点切换场景
  async function fetchSelect(value) {
    const res = await getAllScenesInCp({ epNo: value })
    if (res.code == '0') {
      let newObj = {}
      res.body.forEach((item) => {
        newObj[item?.key] = { text: item?.value }
      })
      setSceneCodeEnum(newObj)
    }
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  //批量启用/禁用
  const batchHandle=(enable)=>{
    confirm({
      title: enable==true?'批量禁用':'批量禁用',
      content: `确认处理${selectedRowKeys.length}条数据吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        console.log('批量禁用')
        //发送请求-todo
      }
    })
  }

  const reload = () => {
    actionRef.current.reload()
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          delete params.current
          delete params.pageSize
          const res=await queryConfigList(params)
          // return getFeatureList(relParams)
          return {
            data: [{ id: 'test', desc: 'test2' }],
            total: 1,
            success: true,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['attribute_dict:edit', 'attribute_dict_complex:edit'])) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit2"
                  type="primary"
                  onClick={() => {
                    goto(`details?type=add`)
                  }}>
                  新建
                </Button>
              )
            }
            return arr
          },
        }}
        columns={initColumns}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_feature:delete'])) {
            arr.push(
              ...[
                <Button key="enable" type='primary' disabled={selectedRowKeys.length === 0} onClick={()=>batchHandle(true)}>
                  批量启用
                </Button>,
                <Button key="disable" type='danger' disabled={selectedRowKeys.length === 0} onClick={()=>batchHandle(false)}>
                  批量禁用
                </Button>]
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
        
    </>
  )
}
export default TableList

