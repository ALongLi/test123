import React, { useRef, useState, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Tag, Space, message, Modal } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { queryPageList, deleteById } from '@/services/cp-manager/risk-label'
import { applyEnable } from '@/services/cp-manager/risk-label'
import CommonStatus from '@/components/CommonStatus'
import { runtimeStatus } from '@/utils/enum'
import Apply from '@/components/Apply'
import { batchAddRelease } from '@/services/cp-manager'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'

const TableList = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const actionRef = useRef()
    const [selectedRowKeys, setSelectedRowKeys] = useState([])
    const [selectedRows, setSelectedRows] = useState([])
    const [batchVisible, setBatchVisible] = useState(false)
    const [batchType, setBatchType] = useState('online')

    const renderParamTags = (value) => {
        if (!value) return '-'
        const list = Array.isArray(value) ? value : String(value).split(',')
        const items = (list || []).filter(Boolean)
        if (!items.length) return '-'
        return items.map((item) => (
            <Tag key={item} style={{ marginBottom: 4 }} color='blue'>{item}</Tag>
        ))
    }

    const onSelectChange = (keys, rows) => {
        setSelectedRowKeys(keys)
        setSelectedRows(rows)
    }

    const handleOnline = useCallback(() => {
        setBatchType('online')
        setBatchVisible(true)
    }, [])

    const handleOffline = useCallback(() => {
        setBatchType('offline')
        setBatchVisible(true)
    }, [])

    const handleBatchONOFF = async (val) => {
        const rlNames = (selectedRows || []).map((item) => item?.rlName).filter(Boolean)
        if (!rlNames.length) {
            message.warning('请选择需要操作的记录')
            return
        }
        const res = await applyEnable({
            comment: val?.comment,
            enable: batchType === 'online',
            rlNames,
        })
        if (res?.code === '0') {
            message.success(res?.message || '操作成功')
            setSelectedRowKeys([])
            setSelectedRows([])
            actionRef.current?.reload()
        } else if (res) {
            let detailText = res?.message || '操作失败'
            if (res?.body) {
                if (typeof res.body === 'string') {
                    detailText = `${detailText}\n${res.body}`
                } else {
                    try {
                        detailText = `${detailText}\n${JSON.stringify(res.body, null, 2)}`
                    } catch (e) {
                        detailText = `${detailText}\n${String(res.body)}`
                    }
                }
            }
            Modal.error({
                title: '提交结果',
                width: 720,
                content: (<div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{detailText}</div>),
            })
        }
        setBatchVisible(false)
    }

    // 批量添加到待验证清单（先弹确认再执行）
    const handleBatchAddRelease = async () => {
        if (!selectedRowKeys.length) {
            message.warning('请选择需要添加的记录')
            return
        }
        Modal.confirm({
            title: '确认批量添加到待验证清单吗？',
            content: '',
            okText: '确认',
            cancelText: '取消',
            onOk: async () => {
                const param = selectedRowKeys.map((ruleNo) => ({
                    ruleCartType: 'RISK_LABEL',
                    ruleNo,
                }))
                const res = await batchAddRelease(param)
                if (res?.code === '0') {
                    message.success(res?.body || '操作成功')
                    setSelectedRowKeys([])
                    setSelectedRows([])
                    actionRef.current?.reload()
                } else if (res?.code === '1') {
                    message.warning(res?.body || res?.message || '操作失败')
                } else {
                    message.error(res?.message || '操作失败')
                }
            },
        })
    }

    // 批量删除
    const handleBatchDelete = async () => {
        if (!selectedRowKeys.length) {
            message.warning('请选择需要删除的记录')
            return
        }
        Modal.confirm({
            title: '确认批量删除选中的风险标签吗？',
            content: `即将删除 ${selectedRowKeys.length} 条记录，删除后将无法恢复`,
            okText: '确认删除',
            cancelText: '取消',
            okType: 'danger',
            onOk: async () => {
                const res = await deleteById({
                    rlNames: selectedRowKeys
                })
                if (res?.code === '0') {
                    message.success(res?.message || '删除成功')
                    setSelectedRowKeys([])
                    setSelectedRows([])
                    actionRef.current?.reload()
                } else if (res) {
                    let detailText = res?.message || '删除失败'
                    if (res?.body) {
                        if (typeof res.body === 'string') {
                            detailText = `${detailText}\n${res.body}`
                        } else {
                            try {
                                detailText = `${detailText}\n${JSON.stringify(res.body, null, 2)}`
                            } catch (e) {
                                detailText = `${detailText}\n${String(res.body)}`
                            }
                        }
                    }
                    Modal.error({
                        title: '删除结果',
                        width: 720,
                        content: (<div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{detailText}</div>),
                    })
                }
            },
        })
    }

    const columns = [
        {
            title: 'CP点',
            dataIndex: 'epNo',
            hideInSearch: true,
            width: 100,
        },
        {
            title: '请求编号',
            dataIndex: 'rlName',
            width: 150,
        },
        {
            title: '描述',
            dataIndex: 'desc',
            hideInSearch: true,
            ellipsis: true,
            width: 150,
        },
        {
            title: '入参',
            dataIndex: 'inputConfigs',
            hideInSearch: true,
            width: 200,
            render: (_, record) => renderParamTags(record?.inputConfigs),
        },
        {
            title: '输出标签',
            dataIndex: 'outputConfigs',
            hideInSearch: true,
            width: 200,
            render: (_, record) => renderParamTags(record?.outputConfigs),
        },
        {
            title: '运行状态',
            dataIndex: 'runtimeStatus',
            valueEnum: runtimeStatus,
            hideInTable: true,
        },
        {
            title: '状态',
            key: 'status',
            hideInSearch: true,
            width: 150,
            render: (_, record) => <CommonStatus record={record} />,
        },
        {
            title: '创建人',
            width: 100,
            dataIndex: 'createUserName',
        },
        {
            title: '创建时间',
            dataIndex: 'createAt',
            valueType: 'dateTime',
            hideInSearch: true,
            width: 100,
            render: (_, record) => record?.createAt || record?.createTime || '-',
        },
        {
            title: '更新人',
            dataIndex: 'updateUserName',
            width: 100,

        },
        {
            title: '更新时间',
            dataIndex: 'updateAt',
            valueType: 'dateTime',
            hideInSearch: true,
            width: 100,
            render: (_, record) => record?.updateAt || record?.updateTime || '-',
        },
        {
            title: '操作',
            key: 'action',
            valueType: 'option',
            width: 100,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <AuthWrapper key="handle" auth={['B00000325']}>
                        <LinkButton
                            key="view"
                            onClick={() => window.open(`/cp-manager/risk-label/detailsView?ruleNo=${record?.rlName || ''}`)}
                        >
                            查看
                        </LinkButton>
                    </AuthWrapper>
                    {/* <AuthWrapper key="handle" auth={['B00000324']} >
                        <LinkButton
                            key="edit"
                            onClick={() => window.open(`/cp-manager/risk-label/details?ruleNo=${record?.rlName || ''}`)}
                        >
                            编辑
                        </LinkButton>
                    </AuthWrapper> */}
                </Space>
            ),
        },
    ]

    return (
        <div>
            <ProTable
                actionRef={actionRef}
                columns={columns}
                request={(params, sorter) => {
                    const sorterKey = Object.keys(sorter || {})[0]
                    const sorterVal = sorterKey ? sorter[sorterKey] : undefined
                    const relParams = {
                        pageNo: params.current,
                        pageSize: params.pageSize,
                        rlName: params?.rlName,
                        runtimeStatus: params?.runtimeStatus,
                        createUserName: params?.createUserName,
                        updateUserName: params?.updateUserName,
                        ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
                        descendBy: sorterVal === 'descend' ? sorterKey : undefined,
                    }
                    return queryPageList(relParams)
                }}
                scroll={{ x: 1500 }}
                rowKey="rlName"
                rowSelection={{
                    selectedRowKeys,
                    onChange: onSelectChange,
                }}
                tableAlertRender={({ selectedRowKeys }) => (
                    <Space size={24}>
                        <span>已选 {selectedRowKeys.length} 项</span>
                    </Space>
                )}
                pagination={{ defaultPageSize: 10, showSizeChanger: true }}
                //收起按钮默认展开，可以切换
                search={{
                    labelWidth: 'auto',
                    defaultCollapsed: false,
                    optionRender: (searchConfig, formProps, dom) => [
                        ...dom.reverse(),
                        <AuthWrapper key="handle_add" auth={['B00000324']}>
                            <Button
                                icon={<PlusOutlined />}
                                key="create"
                                type="primary"
                                onClick={() => window.open('/cp-manager/risk-label/details')}>
                                新建
                            </Button>
                        </AuthWrapper>
                    ],
                }}
                options={{ setting: { listsHeight: 400 } }}
                headerTitle="风险标签管理"
                toolBarRender={() => [
                    <AuthWrapper key="handle_online_offline" auth={['B00000324']}>
                        <Button key="online" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                            批量申请上线
                        </Button>
                        <Button key="offline" disabled={selectedRowKeys.length === 0} onClick={handleOffline} style={{ marginLeft: 8 }}>
                            批量申请下线
                        </Button>
                    </AuthWrapper>,
                    <AuthWrapper key="handle_add_release" auth={['shopping_cart:add', 'B00000074']}>
                        <Button key="addRelease" disabled={selectedRowKeys.length === 0} onClick={handleBatchAddRelease}>
                            批量添加到待验证清单
                        </Button>
                    </AuthWrapper>,
                    <AuthWrapper key="handle_delete" auth={['B00000324']}>
                        <Button key="delete" danger disabled={selectedRowKeys.length === 0} onClick={handleBatchDelete}>
                            批量删除
                        </Button>
                    </AuthWrapper>,
                ]}
            />

            <Apply
                batchVisible={batchVisible}
                batchType={batchType}
                setBatchVisible={setBatchVisible}
                handleBatchONOFF={handleBatchONOFF}
            />
        </div>
    )
}

export default TableList 