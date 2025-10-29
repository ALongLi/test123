import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import LinkButton from '@/components/LinkButton'
import { batchAddRelease } from '@/services/feature-manage'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
// import { getWorkDomain } from '@/utils/common'
import { runtimeStatus } from '@/utils/enum'
import { useSelector } from 'react-redux'
import { deleteCacheConfig, enableCacheConfig, getCacheConfigList } from '@/services/event-point-cache-config'

function ViewList() {
    const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
    const eventPointRead = useSelector(({ common }) => common?.eventPointRead || {})
    const actionRef = useRef()
    const formRef = useRef()

    const [selectedRowKeys, setSelectedRowKeys] = useState([])
    const [selectedRows, setSelectedRows] = useState([])
    // const workDomain = getWorkDomain()

    // 批量上下线
    const [batchVisible, setBatchVisible] = useState(false)
    const [batchType, setBatchType] = useState('')
    // 批量上下线 --end
    const initColumns = [
        // 搜索：多选 epNos（列表隐藏）
        {
            title: 'CP点名称',
            dataIndex: 'epNos',
            hideInTable: true,
            valueType: 'select',
            valueEnum: eventPointRead?.selectMap,
            fieldProps: {
                showSearch: true,
                allowClear: true,
                mode: 'multiple',
                maxTagCount: 'responsive',
            },
        },
        // 列表：单值 epNo（搜索隐藏）
        {
            title: 'CP点名称',
            dataIndex: 'epNo',
            width: 200,
            valueEnum: eventPointRead?.selectMap,
            hideInSearch: true,
            ellipsis: true,
        },

        {
            title: '配置名称',
            dataIndex: 'configName',
            hideInSearch: true,
        },
        {
            title: '优先级',
            dataIndex: 'priority',
            hideInSearch: true,
        },
        {
            title: '运行状态',
            dataIndex: 'runtimeStatus',
            hideInTable: true,
            valueEnum: runtimeStatus,
        },
        {
            title: '备注',
            dataIndex: 'remark',
            hideInSearch: true,
            ellipsis: true,
        },
        {
            title: '状态',
            dataIndex: 'draftEnable',
            hideInSearch: true,
            render: (_, record) => {
                return <CommonStatus record={record} />
            },
        },

        {
            title: '创建人',
            dataIndex: 'createUserName',
        },
        {
            title: '创建时间',
            dataIndex: 'createAt',
            hideInSearch: true,
            valueType: 'dateTime',
        },
        {
            title: '更新人',
            dataIndex: 'updateUserName',
        },

        {
            title: '更新时间',
            dataIndex: 'updateAt',
            hideInSearch: true,
            valueType: 'dateTime',
            sorter: (a, b) => a.updateAt - b.updateAt,
        },
        {
            title: '操作',
            key: 'option',
            width: 260,
            valueType: 'option',
            fixed: 'right',
            align: 'left',
            render: (_, record) => {
                let arr = []
                if (isCanOption(roles, ['cache_config:view', 'B00000336'])) {
                    arr.push(
                        <a
                            id="btnDetail"
                            href={`/tool/event-point-cache-config/detailsView?ruleNo=${record.ruleNo}`}
                            target="_blank"
                            rel="noreferrer">
                            查看
                        </a>
                    )
                }
                if (isCanOption(roles, ['cache_config:edit', 'B00000335'])) {
                    arr.push(
                        <LinkButton
                            id="btnCopy"
                            key="copy"
                            onClick={() => {
                                window.open(`/tool/event-point-cache-config/details?type=copy&ruleNo=${record.ruleNo}`)
                            }}>
                            复制
                        </LinkButton>
                    )
                    if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
                        arr.push(
                            <CommonShoping
                                record={record}
                                key="shopping"
                                ruleCartType={'EVENT_POINT_CACHE_CONFIG'}
                                reload={reload}
                                ruleNo={record?.ruleNo}
                            />
                        )
                    }
                }
                return arr
            },
        },
    ]

    // 批量添加到待验证清单
    const handleBatchAddRelease = async () => {
        const param = selectedRows.map((item) => ({
            ruleCartType: 'EVENT_POINT_CACHE_CONFIG',
            ruleNo: item?.ruleNo,
        }))
        Modal.confirm({
            title: '确认批量添加到待验证清单吗？',
            icon: <ExclamationCircleOutlined />,
            content: '',
            okText: '确认',
            cancelText: '取消',
            onOk: async (close) => {
                let res = await batchAddRelease(param)
                if (res.code === '0') {
                    message.success(`批量添加到待验证清单成功${res.body}`)
                    actionRef.current.reload()
                    setSelectedRowKeys([])
                } else if (res.code == 1) {
                    message.warning(res?.message)
                    actionRef.current.reload()
                    setSelectedRowKeys([])
                } else {
                    close()
                }
            },
        })
    }

    // 批量申请上线/下线
    const handleBatchONOFF = async (val) => {
        let res = await enableCacheConfig({
            ...val,
            enable: batchType === 'online' ? true : false,
            nos: selectedRows.map((v) => v?.ruleNo),
        })
        if (res.code === '0') {
            message.success(res.message)
            setSelectedRowKeys([])
            setBatchVisible(false)
            reload()
        } else if (res.code == 1) {
            message.warning(res?.message)
            setSelectedRowKeys([])
            setBatchVisible(false)
            reload()
        }
    }

    // 删除
    const onDelete = () => {
        Modal.confirm({
            title: '确认删除吗？',
            icon: <ExclamationCircleOutlined />,
            content: '',
            okText: '确认',
            cancelText: '取消',
            onOk: async (close) => {
                let res = await deleteCacheConfig({
                    ruleNos: selectedRows.map((v) => v?.ruleNo),
                })
                if (res.code === '0') {
                    message.success(res.message || '删除成功')
                    actionRef.current.reload()
                } else if (res.code == 1) {
                    message.warning(res?.message)
                    actionRef.current.reload()
                } else {
                    close()
                }
            },
        })
    }

    const onSelectChange = (keys, rows) => {
        setSelectedRowKeys(keys)
        setSelectedRows(rows)
    }
    const reload = useCallback(() => {
        actionRef.current.reload()
    }, [])
    const handleOnline = useCallback(() => {
        setBatchType('online')
        setBatchVisible(true)
    }, [])
    const handleOffline = useCallback(() => {
        setBatchType('offline')
        setBatchVisible(true)
    }, [])
    return (
        <>
            <ProTable
                headerTitle=""
                rowKey="id"
                actionRef={actionRef}
                formRef={formRef}
                request={async (params, sorter) => {
                    const sorterKey = Object.keys(sorter)[0]
                    const sorterVal = Object.values(sorter)[0]
                    const relParams = {
                        ...params,
                        pageNo: params.current,
                        ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
                        descendBy: sorterVal === 'descend' ? sorterKey : undefined,
                        epNos: params.epNos,
                    }
                    delete relParams.current
                    delete relParams.epNo
                    const { body } = await getCacheConfigList(relParams)
                    return {
                        data: body?.data || [],
                        success: true,
                        total: body?.totalCount || 0,
                    }
                }}
                columns={initColumns}
                pagination={{
                    pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
                }}
                search={{
                    defaultCollapsed: false,
                    labelWidth: '100',
                    optionRender: (searchConfig, formProps, dom) => {
                        let arr = [...dom.reverse()]
                        if (isCanOption(roles, ['cache_config:edit', 'B00000335'])) {
                            arr.push(
                                ...[
                                    <Button
                                        id="btnAdd"
                                        icon={<PlusOutlined />}
                                        key="add"
                                        type="primary"
                                        disabled={!isCanOption(roles, ['cache_config:edit', 'B00000335'])}
                                        onClick={() => {
                                            window.open(`/tool/event-point-cache-config/details?type=add`)
                                        }}>
                                        新建
                                    </Button>,
                                ]
                            )
                        }
                        return arr
                    },
                }}
                manualRequest={false}
                rowSelection={{
                    selectedRowKeys,
                    onChange: onSelectChange,
                }}
                tableAlertRender={false}
                toolBarRender={() => {
                    let arr = []
                    if (isCanOption(roles, ['cache_config:enable', 'B00000337'])) {
                        arr.push(
                            ...[
                                <Button
                                    id="btnBatchOnline"
                                    key="show"
                                    disabled={selectedRowKeys.length === 0}
                                    onClick={handleOnline}>
                                    批量申请上线
                                </Button>,
                                <Button
                                    id="btnBatchOffline"
                                    key="out"
                                    disabled={selectedRowKeys.length === 0}
                                    onClick={handleOffline}>
                                    批量申请下线
                                </Button>,
                            ]
                        )
                    }
                    if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
                        arr.push(
                            ...[
                                <Button
                                    id="btnBatchPulish"
                                    key="add"
                                    disabled={selectedRowKeys.length === 0}
                                    onClick={handleBatchAddRelease}>
                                    批量添加到待验证清单
                                </Button>,
                            ]
                        )
                    }
                    if (isCanOption(roles, ['cache_config:edit', 'B00000335'])) {
                        arr.push(
                            <Button id="btnBatchDel" key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                                批量删除
                            </Button>
                        )
                    }
                    return arr
                }}
                options={{
                    search: false,
                    show: false,
                    density: false,
                    fullScreen: true,
                    setting: true,
                    reload: false,
                }}></ProTable>
            {/* 批量申请上线/下线 */}
            <Apply batchVisible={batchVisible} batchType={batchType} setBatchVisible={setBatchVisible} handleBatchONOFF={handleBatchONOFF} />
        </>
    )
}

export default ViewList
