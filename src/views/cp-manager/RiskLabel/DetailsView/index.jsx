import React, { useEffect, useMemo, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Card, Space, message, Table, Tag } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getDetail as getRiskLabelDetail, getCategory } from '@/services/cp-manager/risk-label'
import { getEventPoint } from '@/services/common'
import { useSelector } from 'react-redux'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import styles from './index.module.scss'



const DetailsView = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState({})
    const [cpOptions, setCpOptions] = useState([])
    const [categoryOptions, setCategoryOptions] = useState([])

    const configNo = searchParams.get('ruleNo')
    const ruleVersion = searchParams.get('ruleVersion') || ''
    const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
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
            // 获取CP点选项和分类选项
            const [detailRes, cpRes, categoryRes] = await Promise.all([
                getRiskLabelDetail({ configNo, ruleVersion }),
                getEventPoint(),
                getCategory({})
            ])

            const cpOpts = (cpRes?.list || []).map((it) => ({ label: it.desc, value: it.code }))
            setCpOptions(cpOpts)

            if (categoryRes?.code === '0') {
                const categoryOpts = (categoryRes?.body || []).map((d) => ({ label: d?.name, value: d?.code }))
                setCategoryOptions(categoryOpts)
            }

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
    }, [configNo, ruleVersion])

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
        { title: '请求编号', dataIndex: 'rlName', key: 'rlName' },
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



    return (
        <div className={styles.fmDetails}>
            <div className={styles.pageContent}>
                <Card
                    title="风险标签详情"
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
                            <h4 style={{ marginBottom: 16 }}>输出标签</h4>
                            {(() => {
                                // 将出参按 ftype 分组显示
                                const outList = (data?.outputConfigs || []).map((o, idx) => ({
                                    fname: o?.fname || o?.name,
                                    ftype: o?.ftype,
                                    dataType: o?.dataType,
                                    desc: o?.desc,
                                    key: `${o?.fname || 'of'}_${idx}`,
                                }))
                                const groupMap = new Map()
                                    ; (outList || []).forEach((it) => {
                                        const type = it?.ftype || '__NA__'
                                        if (!groupMap.has(type)) groupMap.set(type, [])
                                        groupMap.get(type).push({ key: it.key, fname: it.fname, ftype: it.ftype, dataType: it.dataType, desc: it.desc })
                                    })
                                const groups = Array.from(groupMap.entries()).map(([ftype, items], gidx) => ({
                                    key: `g_${ftype || 'na'}_${gidx}`,
                                    ftype: ftype === '__NA__' ? undefined : ftype,
                                    items,
                                }))

                                if (groups.length === 0) {
                                    return <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>暂无输出标签配置</div>
                                }

                                return groups.map((group) => (
                                    <Card key={group.key} size="small" style={{ marginBottom: 12 }}>
                                        <div style={{ marginBottom: 8 }}>
                                            <strong>标签类型：</strong>
                                            {(() => {
                                                const ftype = group?.ftype
                                                if (!ftype) return '未分类'
                                                const categoryOption = categoryOptions.find(cat => cat.value === ftype)
                                                return categoryOption ? categoryOption.label : ftype
                                            })()}
                                        </div>
                                        <Table
                                            size="small"
                                            columns={[{
                                                title: '特征代码',
                                                dataIndex: 'fname',
                                                key: 'fname',
                                            }, {
                                                title: '数据类型',
                                                dataIndex: 'dataType',
                                                key: 'dataType',
                                                render: (text) => text ? (dataTypeMap[text] || text) : '-'
                                            }, {
                                                title: '描述',
                                                dataIndex: 'desc',
                                                key: 'desc'
                                            }]}
                                            dataSource={group?.items || []}
                                            rowKey={(row) => row?.key || row?.fname}
                                            pagination={false}
                                            locale={{ emptyText: '暂无特征' }}
                                        />
                                    </Card>
                                ))
                            })()}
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

                <CommonHistoryList
                    historyType="RISK_LABEL"
                    ruleNo={data?.rlName}
                    editAuth={isCanOption(roles, ['B00000324'])}
                />
            </div>

            {/* 固定底部按钮 */}
            <div className={styles.fmDetails_footer}>
                <div className={styles.fmDetails_footer_left}></div>
                <Space size="large">
                    <Button onClick={() => navigate('/cp-manager/risk-label')}>
                        返回列表页
                    </Button>
                </Space>
            </div>
        </div>
    )
}

export default DetailsView 