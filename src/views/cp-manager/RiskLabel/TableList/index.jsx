import React from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const TableList = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate

    const columns = [
        {
            title: '标签名称',
            dataIndex: 'labelName',
            key: 'labelName',
        },
        {
            title: '标签类型',
            dataIndex: 'labelType',
            key: 'labelType',
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: '创建时间',
            dataIndex: 'createTime',
            key: 'createTime',
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="link" onClick={() => navigate(`/cp-manager/risk-label/detailsView?id=${record?.id || ''}`)}>查看</Button>
                    <Button type="link" onClick={() => navigate(`/cp-manager/risk-label/details?id=${record?.id || ''}`)}>编辑</Button>
                </Space>
            ),
        },
    ]

    const request = async () => {
        return {
            data: [],
            success: true,
            total: 0,
        }
    }

    return (
        <div>
            <ProTable
                columns={columns}
                request={request}
                rowKey="id"
                pagination={{ defaultPageSize: 10, showSizeChanger: true }}
                search={{ labelWidth: 'auto' }}
                options={{ setting: { listsHeight: 400 } }}
                headerTitle="风险标签管理"
                toolBarRender={() => [
                    <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => navigate('/cp-manager/risk-label/details')}>
                        新建
                    </Button>,
                ]}
            />
        </div>
    )
}

export default TableList 