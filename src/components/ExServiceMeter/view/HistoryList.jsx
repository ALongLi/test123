import React, { useState, useRef, useEffect } from 'react'
import ProTable, { TableDropdown } from 'csr!@ant-design/pro-table'
import { ExclamationCircleOutlined, RollbackOutlined } from '@ant-design/icons'
import { Modal, Button, Divider, Typography, Form, Input } from 'antd'
import { InfoView } from '@/components/index'
import ProDescriptions from '@ant-design/pro-descriptions'
import Params from '@/components/ExServiceMeter/Params'
import { CodeEditor, RiskEditor } from '@/components/RiskEditor/index'

import { request, getRequest } from '@/config/request'

const { Title } = Typography
const { confirm } = Modal

const HistoryList = (props) => {
  const { goto, ruleNo, editAuth = false } = props

  const actionRef = useRef()

  const [ruleInfo, setRuleInfo] = useState({})

  useEffect(() => {
    const res = getRequest(`configs/ex-service-meter/getMeterDetail/${ruleNo}`)
    res.then((values) => {
      values.ruleNo = values.meterNo
      values.ruleName = values.meterName
      values.ruleDesc = values.meterDesc
      setRuleInfo(values)
    })
  }, [])

  const onDelete = () => {
    confirm({
      title: '确认删除当前草稿？',
      icon: <ExclamationCircleOutlined />,
      onOk: () => deleteDraft(),
      okText: '确定',
      cancelText: '取消',
    })
  }

  const deleteDraft = async () => {
    const res = await getRequest(`configs/ex-service-meter/deleteDraft/${ruleNo}`)
    if (res) {
      InfoView('删除成功！', 'success')
      actionRef.current.reload()
    }
  }

  const initColumns = [
    {
      title: '版本号',
      dataIndex: 'ruleVersion',
    },
    {
      title: '使用情况',
      dataIndex: 'used',
      render: (used, record) =>
        `${used ? '使用中' : '未使用'}${record.status === 'DRAFT' ? '(草稿)' : ''}`,
    },
    {
      title: '变更描述',
      dataIndex: 'comment',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
    },
    {
      title: '操作',
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record, index) => {
        const viewHref = `detail?ruleNo=${record.ruleNo}&&ruleVersion=${record.ruleVersion}&&action=view&&status=${record.status}`
        const editHref = `detail?ruleNo=${record.ruleNo}&&ruleVersion=${record.ruleVersion}&&action=update&&status=${record.status}`
        let btns = [
          <Button key="check" type="primary" size="small" href={viewHref}>
            查看
          </Button>
        ]
        if (editAuth) {
          btns.push(
            <Button
            key="edit"
            type="primary"
            size="small"
            style={{ backgroundColor: '#F1C40F', borderColor: '#F1C40F' }}
            href={editHref}>
            编辑
          </Button>
          )
        }
        if (editAuth && record.status === 'DRAFT' && actionRef.current.pageInfo.total > 1) {
          btns.push(
            <Button key="delete" type="danger" onClick={onDelete} size="small">
              删除
            </Button>
          )
        }
        return btns
      },
    },
  ]

  const descColumns = [
    {
      title: '规则编号',
      key: 'ruleNo',
      dataIndex: 'ruleNo',
    },

    {
      title: '名称',
      key: 'ruleName',
      dataIndex: 'ruleName',
    },
    {
      title: '描述',
      key: 'ruleDesc',
      dataIndex: 'ruleDesc',
    },
    {
      title: '平台',
      key: 'platform',
      dataIndex: 'platform',
      render: (val, record, index) => {
        if (val == 'CTRIP') {
          return <span className="risk_ctrip">携程</span>
        } else {
          return <span className="risk_qunar">去哪儿</span>
        }
      },
    },
    {
      title: '状态',
      key: 'enable',
      dataIndex: 'enable',
      valueType: 'select',
      valueEnum: {
        false: {
          text: '禁用',
          status: 'Error',
        },
        true: {
          text: '启用',
          status: 'Success',
        },
      },
    },
    {
      title: '数据来源',
      key: 'dataSource',
      dataIndex: 'dataSource',
    },
    {
      title: '操作',
      valueType: 'option',
      render: () => [
        <Button className="" icon={<RollbackOutlined />} href={`list`}>
          转至列表页
        </Button>,
      ],
    },
  ]

  let paramsLayout = {
    labelCol: {
      xs: { span: 0 },
      sm: { span: 0 },
    },
    wrapperCol: {
      xs: { span: 21 },
      sm: { span: 21 },
    },
  }

  return (
    <>
      <div className="info_container">
        <ProDescriptions
          title="指标管理"
          columns={descColumns}
          dataSource={ruleInfo}></ProDescriptions>
      </div>
      {ruleInfo.status == 'ONLINE' && (
        <div className="info_container">
          <Form name="ex-service-meter-form" initialValues={ruleInfo}>
            <Params title="输入参数" name="inputs" layout={paramsLayout}  />
            <Form.Item name="queryBody" label="查询主体" labelCol={{span:1}}>
              <Input readOnly style={{width: '30%'}} />
            </Form.Item>
            <Params title="输出参数" name="outputs" layout={paramsLayout} />
            <Title level={5}>
              脚本信息
            </Title>
            <Divider />
            <Form.Item name="scriptBody">
              <RiskEditor showFooterBtn={false}></RiskEditor>
            </Form.Item>
            <Divider />
          </Form>
        </div>
      )}
      <ProTable
        headerTitle="版本信息"
        rowKey="ruleVersion"
        columns={initColumns}
        actionRef={actionRef}
        bordered
        request={async (params, sorter, filter) => {
          let histories = await getRequest(`configs/ex-service-meter/getHistories/${ruleNo}`)
          let data = histories.map((history) => {
            return {
              ...history,
              key: history.meterVersion,
              ruleNo: history.meterNo,
              ruleVersion: history.meterVersion,
            }
          })
          return {
            data: data || [],
            success: true,
            total: data.length,
          }
        }}
        pagination={{
          pageSize: 10,
        }}
        search={false}
        manualRequest={false}
      />
    </>
  )
}

export default HistoryList