import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Tag, Tooltip } from 'antd'
import { getRuleList,ruleEnable,del} from '@/services/list-rule'
import { isCanOption } from '@/utils/member'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
function Index(props) {
  const { goto, roles} = props
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])



  const initColumns = [
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
    },
    {
      title: '配置描述',
      dataIndex: 'ruleDesc',
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
    },
    {
      title: '名单库描述',
      dataIndex: 'listNoDesc',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum:{'0':'禁用','1':'启用'},
    },
    {
      title: '有效期',
      dataIndex: 'validData',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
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
            <AuthWrapper auth={['nse_flow_selector:view','B00000185']}>
              <LinkButton
                key="edit"
                goto={goto}
                href={`/list-rule/detailsView?ruleNo=${record.ruleNo}`}>
                查看
              </LinkButton>
            </AuthWrapper>
            {/* <AuthWrapper auth={['nse_data_view:edit']}>
              <a
                key="copy"
                onClick={() => {
                  goto(`/flow/selector/details?type=copy&ruleNo=${record.selectorNo}`)
                }}>
                复制
              </a>
            </AuthWrapper> */}
            <AuthWrapper auth={['nse_flow_selector:edit','B00000184']}>
            <LinkButton
                key="edit"
                goto={goto}
                onClick={() => {
                  onDelete(record.id)
                }}>
                删除
              </LinkButton>
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  // /**
  //  * 编辑
  //  * @param {object} record
  //  */
  // const onEdit = async (record) => {
  //   console.log(record)
  //   goto(`/feature-manage/data-view/detail?type=edit`)
  // }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])

  const getData = async (values = {}) => {
    const relParams = {
      ...values,
      pageNo:values.current,
      pageSize: 20,
    }
    const res = await getRuleList(relParams)
    if (res.code === '0') {
      return {
        data: res.body || [],
        success: true,
        total:res.body?.length<20?(values.current*20+res.body.length):values.current*20+20
      }
    }
    return {
      data: [],
      success: true,
      total: 0,
    }

    
  }

  /**
   * 删除
   */
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await del({
          id,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }




  /**
   * 批量添加到待验证清单
   */
  const handleStatus = async (type) => {
    Modal.confirm({
      title: `确认${type=="1"?'启用':'禁用'}吗`,
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await ruleEnable({
          ids: selectedRowKeys,
          status:type
        })
        if (res.code === '0') {
          message.success(`操作成功`)
          setSelectedRowKeys([])
          reload()
        } else{
          message.error(res?.message)
          close()
        }
      },
      // centered: true,
    })
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const res = await getData(params)
          return res
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            if (isCanOption(roles, ['nse_flow_selector:edit','B00000184'])) {
              arr.push(
                ...[
                  ...dom.reverse(),
                  <Button
                    icon={<PlusOutlined />}
                    key="submit"
                    type="primary"
                    onClick={() => {
                      goto(`/list-rule/details?type=add`)
                    }}>
                    新建
                  </Button>,
                ]
              )
            }
            return arr
          },
        }}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_flow_selector:edit','B00000184'])) {
            arr.push(
              ...[
                <Button  type="primary"  key="show" disabled={selectedRowKeys.length === 0} onClick={()=>handleStatus('1')}>
                  标记为启用
                </Button>,
                <Button  type="primary" danger key="out" disabled={selectedRowKeys.length === 0} onClick={()=>handleStatus('0')}>
                  标记为禁用
                </Button>,
              ]
            )
          }
          return arr
        }}></ProTable>
    </>
  )
}
export default Index
