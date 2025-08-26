import React, { useEffect, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space, message } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'

const DetailsView = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState({})

    const id = searchParams.get('id')

    const fetchDetail = async () => {
        if (!id) return
        setLoading(true)
        try {
            setData({ id, labelName: '示例风险标签', labelType: '风险类型1', description: '这是一个示例描述', createTime: '2024-01-01 10:00:00', updateTime: '2024-01-01 10:00:00' })
        } catch (e) {
            message.error('获取详情失败')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDetail()
    }, [id])

    const columns = [
        { title: '标签名称', dataIndex: 'labelName', key: 'labelName' },
        { title: '标签类型', dataIndex: 'labelType', key: 'labelType' },
        { title: '描述', dataIndex: 'description', key: 'description', span: 2 },
        { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
        { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime' },
    ]

    return (
        <div>
            <Card
                title="风险标签详情"
                extra={
                    <Space>
                        <Button type="primary" onClick={() => navigate(`/cp-manager/risk-label/details?id=${id || ''}`)}>编辑</Button>
                        <Button onClick={() => navigate('/cp-manager/risk-label')}>返回</Button>
                    </Space>
                }
            >
                <ProDescriptions column={2} title={false} dataSource={data} columns={columns} loading={loading} />
            </Card>
        </div>
    )
}

export default DetailsView 