import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import CommonShoping from '@/components/CommonShoping'
import { Button, message, Modal, Tag } from 'antd'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/cp-manager'
import { queryList, batchDel, enable, getTypeCheckBox } from '@/services/business-contract/validator-configuration'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import CommonStatus from '@/components/CommonStatus'
import Apply from '@/components/Apply'
import { type } from 'os'
import * as clogging from '@/utils/clogging'

function TableList(props) {
  const { goto, roles, query } = props
  //两个path,指向同一个页面，后端请求时区分request,response，两个页面仅此区别
  const actionRef = useRef()
  const formRef = useRef()
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [typeEnum, setTypeEnum] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const initColumns = [
    {
      title: '配置编码',
      dataIndex: 'configNo',
    },
    {
      title: '配置描述',
      dataIndex: 'desc',
    },
    {
      title: '适用类型',
      dataIndex: 'type',
      valueType: 'select',
      width: '300px',
      fieldProps: {
        options: typeEnum,
        mode: "multiple",
        showSearch: true,
      },
      render: (_, record) => (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 4,
          maxWidth: '300px'
        }}>
          {record.type?.map((item, index) => (
            <Tag key={index}>
              {item}
            </Tag>
          ))}
        </div>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 150,
      valueEnum: {
        DRAFT: '草稿',
        OFFLINE: '已下线',
        ONLINE: '已上线',
      },
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '校验器类型',
      dataIndex: 'validatorType',
      width: 150,
      valueEnum: {
        ENUM: '枚举校验',
        FORMAT: '格式校验',
      },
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
      sorter: (a, b) => a.createAt - b.createAt,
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
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['FP43090'])) {
          arr.push(
            <LinkButton
              key="view"
              onClick={() => { window.open(`/validator-configuration/detailsView?ruleNo=${record.configNo}`) }}
            >
              查看
            </LinkButton>
          )
        }
        if (isCanOption(roles, ['FP43091'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                onClick={() => { window.open(`/validator-configuration/details?type=copy&ruleNo=${record.configNo}`) }}
              >
                复制
              </LinkButton>
            ]
          )
        }
        if (isCanOption(roles, ['B00000074'])) {
          arr.push(
            ...[
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'VALIDATOR'}
                reload={reload}
                ruleNo={record?.configNo}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getTypeCheckBox()
        if (res.code === '0') {
          setTypeEnum(res.body)
        }
      } catch (error) {
        clogging.custom({
          type: "error",
          title: "获取数据失败",
          message: error.message
        })
        console.log("🚀 ~ fetchData ~ error:", error)
      }
    }
    fetchData()
  }, [])

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enable({
      ...val,

      enable: batchType === 'online' ? true : false,
      configNos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    } else {
      message.warning(res.message)
    }
    setBatchVisible(false)
  }
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  /**
   * 删除
   * @param {*} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await batchDel({
          // ids: selectedRowKeys,
          configNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          reload()
        } else if (res.code === '1') {
          message.warning(res?.message)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
      },
      // centered: true,
    })
  }
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'VALIDATOR',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待验证清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(`${res.body}` || '操作成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res.body)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
      },
      // centered: true,
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="configNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            isDraft: true,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const { body } = await queryList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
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
              key="create"
              type="primary"
              id="btnFeatureAdd"
              disabled={!isCanOption(roles, ['FP43091'])}
              onClick={() => {
                window.open(`/validator-configuration/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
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
          arr.push(
            ...[
              <AuthWrapper key="handle" auth={['FP43091']}>
                <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                  批量删除
                </Button>
              </AuthWrapper>,
              <AuthWrapper key="handle" auth={['FP43091']}>
                <Button
                  key="show"
                  id="btnBatchOnline"
                  className='mr10'
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>
                <Button
                  key="out"
                  id="btnBatchOffline"
                  className='mr10'
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
                </Button>
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>
              </AuthWrapper>
            ]
          )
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
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}

export default TableList
