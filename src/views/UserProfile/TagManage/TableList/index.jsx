import ProTable from '@ant-design/pro-table'
import { Button, Tag, message, Modal, Form, Input } from 'antd'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import React, { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { getTagList, batchEnableOrDisable, batchPublish, batchDeleteTag } from '@/services/profile/tag-manage'
import AuthWrapper from '@/components/AuthWrapper'
import { isCanOption } from '@/utils/member'
import CommonStatus from '@/components/CommonStatus'


export default function Index({ goto, roles }) {

  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })

  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [tagVersion, setTagVersion] = useState({}) //保存每个tag的版本
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [batchForm] = Form.useForm()

  const initColumns = [
    {
      title: 'Tag名称',
      dataIndex: 'tagName',
    },
    {
      title: 'Tag描述',
      dataIndex: 'desc',
    },
    {
      title: '站点',
      dataIndex: 'platform',
      hideInSearch: true,
      valueType: 'select',
      fieldProps: {
        options: webSite.list,
      },
      render: (_, record) => {
        return record?.platform?.map((item, index) => {
          return <Tag key={index} color={item === 'CTRIP' ? 'green' : 'cyan'} style={{ marginBottom: '5px' }}>{webSite.map[item]}</Tag>
        })
      }
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      valueType: 'select',
      valueEnum: {
        true: { text: '启用' },
        false: { text: '禁用' },
      },
      render: (_, record) => {
        return <CommonStatus record={record} isProfile={true} />
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      sorter: true
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      sorter: true
    },
    {
      title: '查看范围',  //目前后端没提供这个字段，确认下
      dataIndex: 'onlyViewMyself',
      hideInTable: true,
      valueType: 'radio',
      initialValue: 'true',
      valueEnum: {
        true: { text: '只看自己' },
        false: { text: '全部' },
      },
    },
    {
      title: '操作',
      key: 'option',
      width: 250,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => [
        <AuthWrapper key="view" auth={['B00000358']}>
          <a
            onClick={() => {
              window.open(`/profile/tag-manage/details?type=view&name=${record.tagName}`)
            }}>
            查看
          </a>
        </AuthWrapper>,
        // 实时查询本期不上，先隐掉
        // <AuthWrapper key="delete" auth={['B00000358']}>
        //   <a
        //     onClick={() => {
        //       window.open(`/profile/tag-manage/real-time-query?ruleNo=${record.tagNo}`)
        //     }}>
        //     实时查询
        //   </a>
        // </AuthWrapper>,
        <AuthWrapper key="copy" auth={['B00000359']}>
          <a
            onClick={() => {
              window.open(`/profile/tag-manage/details?type=copy&name=${record.tagName}`)
            }}>
            复制
          </a>
        </AuthWrapper>,
      ],
    }
  ]

  // 批量启用/禁用
  const handleEnableOrDisable = async (type) => {
    setBatchType(type)
    setBatchVisible(true)
    batchForm.resetFields()
  }

  const handleBatchEnableOrDisable = async () => {
    try {
      const values = await batchForm.validateFields()
      let res
      // 发布
      if (batchType == 'publish') {
        const tags = selectedRowKeys.map((item) => {
          return {
            name: item,
            version: tagVersion[item],
          }
        })
        res = await batchPublish({
          tags,
          comment: values.comment,
        })
      } else {
        // 启用/禁用
        res = await batchEnableOrDisable({
          names: selectedRowKeys,
          comment: values.comment,
          enable: batchType === 'enable' ? true : false,
        })
      }
      if (res.code === '0') {
        message.success(res.message || '操作成功')
        setBatchVisible(false)
        setSelectedRowKeys([])
        batchForm.resetFields()
        actionRef.current?.reload()
      } else {
        message.error(res.message || '操作失败')
      }
    } catch (error) {
      console.log('表单验证失败或请求失败:', error)
    }
  }

  // 批量删除
  const handleBatchDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: `您已选中 ${selectedRowKeys.length} 条数据，确认删除吗？`,
      okText: '确认',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await batchDeleteTag({
            names: selectedRowKeys,
          })
          if (res.code === '0') {
            message.success(res.message || '删除成功')
            setSelectedRowKeys([])
            actionRef.current?.reload()
          } else if (res.code == 1) {
            message.warning(res?.message)
            setSelectedRowKeys([])
            actionRef.current?.reload()
          } else {
            message.error(res.message || '删除失败，请重试')
          }
        } catch (error) {
          message.error('删除失败，请重试')
        }
      },
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="tagName"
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
            pageSize: params.pageSize,
            ascendBy: sorterVal === "ascend" ? sorterKey : undefined,
            descendBy: sorterVal === "descend" ? sorterKey : undefined,
          }
          delete relParams.current
          const { data } = await getTagList(relParams)
          console.log('data', data)

          const newTagVersion = data?.map((item) => {
            return {
              [item.tagName]: item.version,
            }
          })
          setTagVersion(newTagVersion)

          return {
            data: data || [],
            success: true,
            total: data?.length || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          // labelWidth: '120',
          labelWidth: 'auto',
          collapseRender: false,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['B00000359']}>
              <Button icon={<PlusOutlined />} key="create" type="primary" onClick={() => { window.open('/profile/tag-manage/details?type=add') }}>
                新建
              </Button>
            </AuthWrapper>,

          ],
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['B00000359'])) {
            arr.push(
              ...[
                <Button type='primary' key="show" disabled={selectedRowKeys.length === 0} onClick={() => handleEnableOrDisable('enable')}>
                  批量启用
                </Button>,
                <Button type='primary' key="out" disabled={selectedRowKeys.length === 0} onClick={() => handleEnableOrDisable('disable')}>
                  批量禁用
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['B00000359'])) {
            arr.push(
              ...[
                <Button
                  type='primary'
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => handleEnableOrDisable('publish')}>
                  批量发布
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['B00000359'])) {
            arr.push(
              <Button
                type='primary'
                danger
                key="delete"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchDelete}>
                批量删除
              </Button>
            )
          }
          return arr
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
        }} />

      {/* 批量启用/禁用/发布弹窗 */}
      <Modal
        title={`批量${batchType === 'enable' ? '启用' : batchType === 'disable' ? '禁用' : '发布'}`}
        open={batchVisible}
        onCancel={() => {
          setBatchVisible(false)
          batchForm.resetFields()
        }}
        onOk={handleBatchEnableOrDisable}>
        <div style={{ marginBottom: 16, color: '#666' }}>
          您已选中 <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{selectedRowKeys.length}</span> 条
        </div>
        <Form form={batchForm}>
          <Form.Item
            name="comment"
            label="描述"
            rules={[{ required: true, message: '请输入描述' }]}>
            <Input.TextArea
              placeholder="请输入描述"
              rows={4}
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}