import ProTable from '@ant-design/pro-table'
import { Button, Form, message, Modal, Space, Tag } from 'antd'
import { useEffect, useRef, useState } from 'react'

import {
  addScenesConfig,
  editScenesConfig,
  getAlreadyConfigScenesNo,
  getBWListNoByParams,
  getInputListNo,
  getLocalField,
  operate,
  queryScenesConfig,
} from '@/services/bwlist'
import { ExclamationCircleFilled, MenuUnfoldOutlined } from '@ant-design/icons'
import { useAsyncEffect, useSetState } from 'ahooks'
const { confirm } = Modal
import { useRouteLoaderData } from 'react-router-dom'
import { msgTip } from '@/utils/common'
import { DrawerForm, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useSelector } from 'react-redux'
import * as clogging from '@/utils/clogging'

const layout = {
  labelCol: {
    span: 3,
  },
  wrapperCol: {
    span: 16,
  },
}

function TableList(props) {
  const { bwScenesConfigEdit } = props
  const actionRef = useRef()
  const globalData = useRef()
  const formRef = useRef()
  const drawFormRef = useRef()
  const [form] = Form.useForm()
  const [state, setState] = useSetState({})
  const [dataSource, setDataSource] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const [bwList, setBwList] = useState([])
  const [visible, setVisible] = useState(false)
  const tenantDomain = useRouteLoaderData('root-layout')
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
  useAsyncEffect(async () => {
    const { body } = await getInputListNo(webSite.list[0].value)
    const { body: localBody } = await getLocalField()
    const { body: scenesNoBody } = await getAlreadyConfigScenesNo()

    for (const key in body) {
      if (Object.hasOwnProperty.call(body, key)) {
        const element = body[key]
        body[key] = `${key}(${element})`
      }
    }
    for (const key in scenesNoBody) {
      if (Object.hasOwnProperty.call(scenesNoBody, key)) {
        const element = scenesNoBody[key]
        scenesNoBody[key] = `${key}(${element})`
      }
    }
    setState({ inputListNo: body, localField: localBody, alreadyConfigScenesNo: scenesNoBody })
  }, [])

  const initColumns = [
    {
      title: '场景编号',
      dataIndex: 'scenesNo',
      width: 140,
      sorter: (a, b) => a.scenesNo.localeCompare(b.scenesNo, 'zh-CN'),
    },
    {
      title: '名单库编号',
      dataIndex: 'listNos',
      width: 140,
      render: (listNos) => {
        if (listNos.length < 1) return <></>
        return <span className="wbba wsbs maw200">{listNos.join(' , ')}</span>
      },
    },
    {
      title: '场景名称',
      width: 200,
      dataIndex: 'scenesName',
      sorter: (a, b) => a.scenesName.localeCompare(b.scenesName, 'zh-CN'),
    },
    {
      title: '场景描述',
      dataIndex: 'scenesDesc',
      width: 200,
      hideInSearch: true,
      render: (record) => <span className="wbba wsbs maw200">{record}</span>,
    },
    {
      title: '站点',
      dataIndex: 'corps',
      width: 80,
      valueEnum: webSite.map,
      initialValue: webSite.list[0].value,
      render: (_, { corp }) => {
        const arr = corp.split(',')
        return arr.map((item) => {
          return <Tag color={item == 'CTRIP' ? 'green' : 'blue'}>{webSite.map[item]}</Tag>
        })
      },

      // initialValue: '0',
    },
    {
      title: '在线状态',
      dataIndex: 'status',
      hideInTable: true,
      valueEnum: {
        0: '禁用',
        1: '启用',
      },
      width: 100,
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
    },
    {
      title: '在线状态',
      dataIndex: 'status',
      hideInSearch: true,
      valueType: 'select',
      width: 100,
      valueEnum: {
        禁用: {
          text: '禁用',
          status: 'Error',
        },
        启用: {
          text: '启用',
          status: 'Success',
        },
      },
    },
    {
      title: '查询维度',
      dataIndex: 'queryDimension',
      width: 200,
      hideInSearch: true,

      render: (queryDimension) => {
        return Object.keys(queryDimension || {}).map((key) => (
          <>
            {key} <br />
          </>
        ))
      },
    },
    {
      title: '加密方式',
      dataIndex: 'enType',
      hideInSearch: true,
      valueEnum: {
        sd: '神盾加密',
        tc: 'TC加密',
      },
      width: 100,
    },
    {
      title: '创建人',
      dataIndex: 'dataCreatedName',
      hideInSearch: true,

      width: 120,
      sorter: (a, b) => a.dataCreatedName.localeCompare(b.dataCreatedName, 'zh-CN'),
    },
    {
      title: '创建时间',
      dataIndex: 'dataCreatedTime',
      hideInSearch: true,

      width: 200,
      sorter: (a, b) =>
        new Date(a.dataCreatedTime).getTime() - new Date(b.dataCreatedTime).getTime(),
    },
    {
      title: '更新人',
      dataIndex: 'dataUpdateName',
      hideInSearch: true,

      sorter: (a, b) => a.dataUpdateName.localeCompare(b.dataUpdateName, 'zh-CN'),
      width: 120,
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      hideInSearch: true,

      width: 200,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      hideInSearch: true,

      fixed: 'right',
      align: 'left',
      width: 80,
      render: (record) => (
        <Space size="middle">
          {bwScenesConfigEdit && (
            <Button
              type="primary"
              size="small"
              onClick={() => {
                form.setFieldsValue({
                  ...record,
                  status: record.status == '启用' ? '1' : '0',
                  corps: record.corp.split(','),
                })
                setState({
                  type: 'edit',
                  ...record,
                })
                // 任务调度复用handleSelectChange获取 form.getFieldsValue
                setTimeout(() => {
                  handleSelectChange(true)
                }, 0)
                setVisible(true)
              }}>
              <a className="editrow" name="edit">
                编辑
              </a>
            </Button>
          )}
        </Space>
      ),
    },
  ]

  const requestDataSource = async () => {
    const params = formRef.current.getFieldsValue()
    const {
      body,
      code,
      message: msg,
    } = await queryScenesConfig({
      ...params,
      pageNo: 1,
      pageSize: 1000,
      listNos: params.listNos || '',
    })
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.lists
    setDataSource(body.lists)
  }
  const resetDataSource = async () => {
    actionRef.current.reset()
    const params = formRef.current.getFieldsValue()
    const {
      body,
      code,
      message: msg,
    } = await queryScenesConfig({
      ...params,
      pageNo: 1,
      pageSize: 1000,
      queryType: '0',
    })
    if (code != 0) {
      message.error(msg)
    }
    globalData.current = body.lists
    setDataSource(body.lists)
  }

  useEffect(() => {
    requestDataSource()
  }, [])

  const handleSelectChange = async (init) => {
    const { corps, libraryType, enType } = form.getFieldsValue()
    if (init !== true) {
      form.setFieldsValue({
        listNos: undefined,
      })
    }
    if (corps && libraryType && enType) {
      const { body } = await getBWListNoByParams({ corps: corps.join(','), libraryType, enType })

      for (const key in body || {}) {
        if (Object.hasOwnProperty.call(body, key)) {
          const element = body[key]
          body[key] = `${element}(${key})`
        }
      }
      setBwList(body || {})
    }
  }

  /**
   *
   * @param {*} status 1: enable, 0: disable
   * @returns
   */
  const batchOperation = async (status) => {
    if (selectedRowKeys.length < 1) {
      message.error('请选择')
      return
    }
    confirm({
      title: '确认这样操作吗',
      icon: <ExclamationCircleFilled />,
      async onOk() {
        try {
          const { code, message: msg } = await operate({
            status,
            invokeScenes: '2',
            listNos: selectedRowKeys,
          })
          msgTip(code, msg)
          requestDataSource()
        } catch (error) {
          clogging.custom({
            type: 'error',
            title: '启用|禁用失败',
            message: error.message,
          })
          console.log(error)
        }
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }
  return (
    <>
      <ProTable
        rowKey="scenesNo"
        actionRef={actionRef}
        formRef={formRef}
        form={{
          ignoreRules: false,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 120,
          optionRender: () => {
            let arr = [
              // ...dom.reverse(),
              <Button key="sreach" type="primary" onClick={requestDataSource}>
                查询
              </Button>,
              <Button key="reset" onClick={resetDataSource}>
                重置
              </Button>,
              <Button
                key="batch"
                type="primary"
                onClick={() => {
                  // setImportVisible(true)
                  // form.setFieldsValue({
                  //   ...record,
                  //   status: record.status == '启用' ? '1' : '0',
                  // })
                  setState({
                    type: undefined,
                  })
                  form.resetFields()
                  setVisible(true)
                }}>
                新建
              </Button>,
            ]

            return arr
          },
        }}
        scroll={{ x: 1500 }}
        headerTitle={
          <>
            <MenuUnfoldOutlined className="mr5" />
             <span className="inline-block font-size-16 font-bold mr5">查询结果</span>
            <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
          </>
        }
        options={{
          show: false,
          density: false,
          fullScreen: false,
          setting: true,
          reload: false,
          search: {
            onSearch: (value) => {
              if (!value) {
                setDataSource(globalData.current)
              } else {
                let globalCartQuery = dataSource.filter((item) => {
                  let isCheck = false
                  for (let key in item) {
                    if (String(item[key]).indexOf(value) > -1) {
                      isCheck = true
                    }
                  }
                  return isCheck
                })

                setDataSource(globalCartQuery)
              }

              // this.globalSearch(value)
            },
          },
        }}
        manualRequest={false}
        toolBarRender={() => [
          <Button type="primary" key="primary" onClick={() => batchOperation(1)}>
            启用
          </Button>,
          <Button type="primary" key="danger" danger onClick={() => batchOperation(0)}>
            禁用
          </Button>,
        ]}
      />

      <DrawerForm
        title="新增服务场景"
        form={form}
        formRef={drawFormRef}
        {...layout}
        open={visible}
        onOpenChange={setVisible}
        // width="750px"
        layout="horizontal"
        labelAlign="left"
        autoFocusFirstInput
        drawerProps={{
          //    destroyOnHidden: true,
          // destroyOnClose: true,
          onClose: () => {
            drawFormRef.current.resetFields()
            form.resetFields()
            setVisible(false)
          },
        }}
        submitTimeout={2000}
        onFinish={async (values) => {
          // await waitTime(2000)
          console.log(values)
          const { type, id } = state
          values.corps = values.corps.join(',')
          if (type == 'edit') {
            const { code } = await editScenesConfig({
              id,
              ...values,
              scenesNo: values.scenesNo || state.scenesNo, //非金融租户不展示场景编号，from表单中拿不到，取该行上的
            })
            if (code == 0) {
              message.success('操作成功')
              resetDataSource()
              return true
            }
          } else {
            const { code } = await addScenesConfig(values)
            if (code == 0) {
              message.success('操作成功')
              resetDataSource()
              return true
            }
          }

          // 不返回不会关闭弹框
        }}>
        <ProFormSelect
          name="corps"
          label="站点"
          onChange={handleSelectChange}
          disabled={state.type == 'edit'}
          rules={[{ required: true, message: '请选择' }]}
          valueEnum={webSite.map}
          fieldProps={{
            mode: 'multiple',
          }}
        />
        {tenantDomain['rsk_tenant_id'] == 'finance' && (
          <ProFormText
            name="scenesNo"
            label="场景编号"
            disabled={state.type == 'edit'}
            rules={[{ required: true, message: '请选择' }]}
          />
        )}

        <ProFormText
          name="scenesName"
          label="场景名称"
          rules={[{ required: true, message: '请选择' }]}
        />

        <ProFormSelect
          name="status"
          label="状态"
          rules={[{ required: true, message: '请选择' }]}
          valueEnum={{
            0: '禁用',
            1: '启用',
          }}
        />
        <ProFormTextArea name="scenesDesc" label="场景描述" />
        <ProFormSelect
          name="libraryType"
          label="名单库性质"
          onChange={handleSelectChange}
          rules={[{ required: true, message: '请选择' }]}
          valueEnum={{
            1: '黑名单',
            2: '白名单',
          }}
        />
        <ProFormSelect
          name="enType"
          label="加密方式"
          rules={[{ required: true, message: '请选择' }]}
          onChange={handleSelectChange}
          fieldProps={{
            options: [
              { value: 'sd', label: '神盾加密' },
              { value: 'tc', label: 'TC加密' },
            ],
          }}
        />
        <ProFormSelect
          valueEnum={bwList}
          name="listNos"
          mode="multiple"
          // onChange={handleBwChange}
          label="名单库编号"
          rules={[{ required: true, message: '请选择' }]}
          fieldProps={{
            mode: 'multiple',
          }}
        />
      </DrawerForm>
    </>
  )
}

export default TableList
