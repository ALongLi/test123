import LinkButton from '@/components/LinkButton'
import { getDashboardList } from '@/services/fact-monitor'
import { adjustCreator, del, getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { useAsyncEffect, useSetState } from 'ahooks'
import { Button, Form, message, Modal } from 'antd'
import ProTable from '@ant-design/pro-table'
import { useCallback, useRef, useState } from 'react'
import EditorForm from './Form'
import AuthWrapper from '@/components/AuthWrapper'
import { getAllRiskDomains } from '@/services/common'
import '../common-mobile.css'
import { isMobile } from '@/utils/hooks/useMediaQuery'

export default function Manager({ goto }) {
  const actionRef = useRef()
  const formRef = useRef()
  const [form] = Form.useForm()
  const [modalState, setModalState] = useSetState({
    visible: false,
    type: 'add',
    rowData: {},
  })
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [userList, setUserList] = useState([])
  const [riskDomainEnum, setRiskDomainEnum] = useState({})

  const initColumns = [
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueEnum: riskDomainEnum,
      hideInSearch: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'oneself',
      initialValue: '1',
      width: 100,
      valueType: 'radio',
      hideInTable: true,
      valueEnum: {
        1: '自己',
        0: '全部',
      },
    },
    {
      title: '创建人',
      dataIndex: 'userName',
      hideInSearch: true,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },

    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updatedAt - b.updatedAt,
    },
    {
      title: '操作',
      key: 'option',
      width: isMobile() ? 60 : 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      className: 'operation-column',
      render: (_, record) => [
        <AuthWrapper key="edit" auth={['B00000232']}>
          <LinkButton
            key="look"
            onClick={() => window.open(`/fact-monitor/dashboard?id=${record.id}`)}>
            查看
          </LinkButton>
        </AuthWrapper>,

        <AuthWrapper key="edit" auth={['biz_monitor:edit', 'B00000233']}>
          <LinkButton
            onClick={() => {
              setModalState({
                visible: true,
                type: 'edit',
                rowData: record,
              })
            }}>
            修改
          </LinkButton>
        </AuthWrapper>,
      ],
    },
  ]

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await del(selectedRowKeys)
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  useAsyncEffect(async () => {
    const { body } = await getMonitorEnum()
    setUserList(body.allUser)
  }, [])

  // 获取详情
  useAsyncEffect(async () => {
    const { code, body: authDomains } = await getAllRiskDomains()

    const newAuthDomains = {}
    authDomains?.map((item) => {
      newAuthDomains[item?.key] = item?.key + '-' + item?.value
    })
    setRiskDomainEnum(newAuthDomains)
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            oneself: Boolean(+params.oneself),
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const { body } = await getDashboardList(relParams)
          // setUrlState(params)
          setSelectedRowKeys([])
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="edit" auth={['biz_monitor:edit', 'B00000233']}>
              <Button
                icon={<PlusOutlined />}
                key="add"
                type="primary"
                onClick={() => {
                  console.log('add')
                  setModalState({
                    visible: true,
                    type: 'add',
                  })
                }}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 'max-content',
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => [
          <AuthWrapper key="adjust" auth={['biz_monitor_admin', 'B00000113']}>
            <ModalForm
              title="调整创建人"
              key="adjust"
              trigger={<Button disabled={selectedRowKeys.length === 0}>调整创建人</Button>}
              form={form}
              layout="horizontal"
              autoFocusFirstInput
              modalProps={{
                destroyOnHidden: true,
                destroyOnClose: true,
                onCancel: () => console.log('run'),
              }}
              onFinish={async (values) => {
                values.ids = selectedRowKeys
                await adjustCreator({
                  // values,
                  ids: selectedRowKeys,
                  userId: values.userObj.key,
                  userName: values.userObj.label,
                })
                message.success('提交成功')
                reload()
                return true
              }}>
              <ProFormSelect
                labelInValue
                name="userObj"
                label="用户列表"
                showSearch
                fieldProps={{
                  labelInValue: true,
                }}
                options={userList}
              />
            </ModalForm>
          </AuthWrapper>,
          <AuthWrapper key="del" auth={['biz_monitor:delete', 'B00000234']}>
            <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
        ]}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>

      <EditorForm
        key="EditorFormEdit"
        visible={modalState.visible}
        onCancel={() => {
          setModalState({ visible: false })
        }}
        rowData={modalState.rowData}
        type={modalState.type}
        riskDomainEnum={riskDomainEnum}
        reload={reload}></EditorForm>
    </>
  )
}
