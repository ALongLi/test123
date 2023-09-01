import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Modal } from 'antd'
import { isCanOption } from '@/utils/member'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp } from '@/services/circuit-break'
import {queryConfigList} from '@/services/circuit-break/config'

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
      dataIndex: 'eventPoints',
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
      title: '接入点编号',
      dataIndex: 'categoryPath',
      hideInSearch: true,
    },
    {
      title: '最后更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '最后更新时间',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '阈值类型',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '阈值/窗口',
      dataIndex: 'updateUserName',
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
            <Button
              type='primary'
              style={{backgroundColor:'orange',border:'none'}}
              onClick={(record)=>{
                confirm({
                  title: '解除熔断',
                  content: `确认解除熔断吗？`,
                  okText: '确认',
                  cancelText: '取消',
                  onOk: () => {
                    console.log('解除熔断')
                    //发送请求-todo
                  }
            
                })
              }}>
              解除熔断
            </Button>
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

   // 批量解除熔断
   const onEnable = () => {
    confirm({
      title: '批量解除熔断',
      content: `确认处理${selectedRowKeys.length}条数据吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        console.log('批量解除熔断')
        //发送请求-todo
      }

    })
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
          console.log(params)
          // const res=await queryConfigList({params})
          return {
            data: [],
            total: 1,
            success: true,
          }
        }}
        columns={initColumns}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_feature:delete'])) {
            arr.push(
              ...[
                <Button key="enable" type='primary' disabled={selectedRowKeys.length === 0} onClick={onEnable}>
                  批量解除熔断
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

