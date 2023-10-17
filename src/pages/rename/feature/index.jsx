import ProTable from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Button, Modal, message, Popconfirm, Space, Tag } from 'antd'
const { confirm } = Modal;
import React, { useRef, useState, useCallback } from 'react'
import { useAsyncEffect } from 'ahooks'
import { useSelector } from 'react-redux'
import { getFieldStatus, getFieldEvents, fieldList,batchCancel } from '@/services/rename'
import { isCanOption } from '@/utils/member'
import { convertListToMap } from '@/utils/common'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { MyHocPage } from '@/components/BasePage'
import './index.ctc.css'

function TableList(props) {
  const {goto,roles}=props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPoint = useSelector(({ common }) => common?.eventPoint)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [fieldStatus,setFieldStatus]=useState({})
  

  const initColumns = [
    {
      title: '任务编号',
      dataIndex: 'taskNo',
    },
    {
      title: '原特征名',
      dataIndex: 'oldName',
      width: 200,
      render: (val, record) => {
        const name = val.replaceAll(',','\r\n')
        return <span className='wsbs'>{ name}</span>
      }
    },
    {
      title: '新特征名',
      dataIndex: 'newName',
      width: 200,
      render: (val, record) => {
        const name = val.replaceAll(',','\r\n')
        return <span className='wsbs'>{ name}</span>
      }
    },
    {
      title: '规则描述',
      dataIndex: 'ruleDesc',
      hideInSearch:true
    },
    {
      title: '风险域',
      dataIndex: 'riskDomains',
      hideInSearch:true
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch:true
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch:true
    },
    {
      title: '任务状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: fieldStatus.map,
      fieldProps: {
        showSearch: true,
        mode:"multiple"
      },
      render: (_,record) => {
        return <span>{fieldStatus.map[record.status] }</span>
      }
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <>
            {/* <AuthWrapper auth={['']}> */}
              <LinkButton
                key="edit"
                goto={goto}
                href={`/feature-manage/rename/detailsView?taskNo=${record.taskNo}&type=view`}>
                查看
              </LinkButton>
            {/* </AuthWrapper> */}
            <AuthWrapper auth={['nse_feature:edit']}>
              <LinkButton
                key="edit"
                goto={goto}
                href={`/feature-manage/rename/detailsView?taskNo=${record.taskNo}&type=edit`}>
                发布
              </LinkButton>
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  useAsyncEffect(async () => {
    const { body, code } = await getFieldStatus()
    if (code == '0') {
      const map = convertListToMap('name', 'desc', body)
      setFieldStatus({
        list: body,
        map
      })
    }
 
  }, [])
  const onCancel = () => {
    Modal.confirm({
      title: '确认取消吗',
      icon: <ExclamationCircleOutlined />,
      content: '确认取消重命名任务吗',
      okText: '确认',
      cancelText: '取消',
      onOk: async() => {
        const res = await batchCancel({taskNos:selectedRowKeys })
        if (res.code == '0') {
          message.success(res.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.warning(res?.message)
        }
      }
    });
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="taskNo"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        request={async (params) => {
      
          const relParams = {
            ...params,
            pageNo: params.current,
            pageSize: params.pageSize,
          }
          const { body } = await fieldList(relParams)
         // const { body } = executelogData
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_feature:delete'])) {
            arr.push(
              <Button key="del" id="btnBatchDel" disabled={selectedRowKeys.length === 0} onClick={onCancel}>
                批量取消
              </Button>
            )
          }
          return arr
        }}
        pagination={{
          pageSize: 10,
        }}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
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

export default MyHocPage(TableList)
