import React, { useEffect, useMemo, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space, message, Table, Tag } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getDetail as getRiskLabelDetail } from '@/services/cp-manager/risk-label'
import { getEventPoint } from '@/services/common'

const DetailsView = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState({})
    const [cpOptions, setCpOptions] = useState([])

    const configNo = searchParams.get('configNo')

    const dataTypeMap = useMemo(() => ({
        STRING: '字符型',
        DOUBLE: '浮点型',
        INTEGER: '整数型',
        BOOLEAN: '布尔型',
    }), [])

    const fetchDetail = async () => {
        if (!configNo) return
        setLoading(true)
        try {
            // 获取CP点选项
            const [detailRes, cpRes] = await Promise.all([
                getRiskLabelDetail({ configNo }),
                getEventPoint()
            ])

            const cpOpts = (cpRes?.list || []).map((it) => ({ label: it.desc, value: it.code }))
            setCpOptions(cpOpts)

            if (detailRes?.code === '0') {
                const detailData = detailRes?.body || {}
                setData(detailData)
            } else if (detailRes) {
                message.error(detailRes?.message || '获取详情失败')
            }
        } catch (e) {
            message.error('获取详情失败')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDetail()
    }, [configNo])

    // 基础信息描述列
    const basicColumns = [
        {
            title: 'CP点',
            dataIndex: 'epNo',
            key: 'epNo',
            render: (value) => {
                const cpOption = cpOptions.find(cp => cp.value === value)
                return cpOption ? cpOption.label : value
            }
        },
        { title: '标签名称', dataIndex: 'rlName', key: 'rlName' },
        { title: '描述', dataIndex: 'desc', key: 'desc', span: 2 },
        {
            title: '缓存时间（秒）', dataIndex: 'cacheTimeValue', key: 'cacheTimeValue',
            render: (value) => value || data?.cacheTime
        },
        { title: 'timeout（毫秒）', dataIndex: 'timeout', key: 'timeout' },
        { title: '备注信息', dataIndex: 'remark', key: 'remark', span: 2 },
    ]

    // 入参配置表格列
    const inputColumns = [
        {
            title: '显示名称',
            dataIndex: 'saName',
            key: 'saName',
            render: (text, record) => record?.saName || record?.name
        },
        {
            title: '数据类型',
            dataIndex: 'saDataType',
            key: 'saDataType',
            render: (text, record) => {
                const dataType = record?.saDataType || record?.dataType
                return dataType ? (dataTypeMap[dataType] || dataType) : '-'
            }
        },
        {
            title: '描述',
            dataIndex: 'desc',
            key: 'desc'
        }
    ]

    // 出参配置表格列
    const outputColumns = [
        {
            title: '特征代码',
            dataIndex: 'fname',
            key: 'fname',
            render: (text, record) => record?.fname || record?.name || record?.featureCode
        }
    ]

    return (
        <div>
            <Card
                title="风险标签详情"
                extra={
                    <Space>
                        <Button type="primary" onClick={() => navigate(`/cp-manager/risk-label/details?configNo=${configNo || ''}`)}>编辑</Button>
                        <Button onClick={() => navigate('/cp-manager/risk-label')}>返回</Button>
                    </Space>
                }
            >
                {/* 基础信息 */}
                <Card title="基础信息" style={{ marginBottom: 16 }}>
                    <ProDescriptions
                        column={1}
                        title={false}
                        dataSource={data}
                        columns={basicColumns}
                        loading={loading}
                    />
                </Card>

                {/* 参数配置信息 */}
                <Card title="参数配置" style={{ marginBottom: 16 }}>
                    {/* 出参设置 */}
                    <div style={{ marginBottom: 24 }}>
                        <h4 style={{ marginBottom: 16 }}>出参设置</h4>
                        <Table
                            size="small"
                            columns={outputColumns}
                            dataSource={data?.outputConfigs || []}
                            rowKey={(row, index) => row?.fname || row?.featureCode || index}
                            pagination={false}
                            locale={{ emptyText: '暂无出参配置' }}
                        />
                    </div>

                    {/* 入参设置 */}
                    <div>
                        <h4 style={{ marginBottom: 16 }}>入参设置</h4>
                        <Table
                            size="small"
                            columns={inputColumns}
                            dataSource={data?.inputConfigs || []}
                            rowKey={(row, index) => row?.saName || row?.name || index}
                            pagination={false}
                            locale={{ emptyText: '暂无入参配置' }}
                        />
                    </div>
                </Card>
            </Card>
        </div>
    )
}

export default DetailsView 