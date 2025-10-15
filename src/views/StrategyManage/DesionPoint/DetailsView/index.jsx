/*
 * 决策分管理 - 查看视图 占位
 */
import React from 'react'
import { Card, Descriptions, Table } from 'antd'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'

export default function DetailsView(props) {
    const { details = {}, roles } = props
    const descriptions = details?.descriptions || []
    const columns = [
        { title: '优先级', dataIndex: 'priority', width: 180 },
        { title: '决策分', dataIndex: 'levelRange', width: 180 },
        { title: '结果名称', dataIndex: 'code', width: 180 },
        { title: '结果描述', dataIndex: 'name' },
    ]
    return (
        <div className="con-bg">
            <Card bordered={false} title="基础信息" style={{ marginBottom: 16 }}>
                <Descriptions column={2} size="small">
                    <Descriptions.Item label="接入点">
                        {(details?.epNos || []).join('、') || 'default'}
                    </Descriptions.Item>
                    <Descriptions.Item label="备注">{details?.remark || '-'}</Descriptions.Item>
                    <Descriptions.Item label="创建人">{details?.createUserName || '-'}</Descriptions.Item>
                    <Descriptions.Item label="创建时间">{details?.createAt || '-'}</Descriptions.Item>
                    <Descriptions.Item label="更新人">{details?.updateUserName || '-'}</Descriptions.Item>
                    <Descriptions.Item label="更新时间">{details?.updateAt || '-'}</Descriptions.Item>
                </Descriptions>
            </Card>
            <Card bordered={false} title="分数说明">
                <Table
                    rowKey={(r, i) => `${r.levelRange}-${i}`}
                    columns={columns}
                    dataSource={descriptions}
                    pagination={false}
                />
            </Card>
            <CommonHistoryList
                historyType="RISK_LEVEL"
                ruleNo={details?.ruleNo || details?.configNo}
                editAuth={isCanOption(roles, ['risk_level:edit', 'B00000062'])}
                title="版本信息"
            />
        </div>
    )
} 