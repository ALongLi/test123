import React, { useEffect, useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { MinusCircleOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { Button, Form, Input, Select, Modal, Table, Space, message, Tabs, Tooltip } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { generateUUID, generateNoPrefix } from '@/utils'
import { decisionConsistencyEnum, getHiveTable, generateSql } from '@/services/business-contract/bizScene'

// 决策结果一致率比对 - 表格枚举
const SITE_OPTIONS = [
    { label: 'SHA', value: 'SHA' },
    { label: 'SGP', value: 'SGP' },
]
const EXTRACT_TYPE_OPTIONS = [
    { label: '指定路径', value: 'path' },
    { label: '指定数值', value: 'value' },
    { label: '指定枚举', value: 'enum' },
    { label: 'List抽取', value: 'list' },
]
const COMPARE_TABLE_OPTIONS = [
    { label: '新引擎结果表', value: 'nse' },
    { label: '旧引擎结果表', value: 'old' },
    { label: '自定义离线表', value: 'offline' },
]
const ORIGINAL_CP_OPTIONS = [
    { label: '新引擎结果表', value: 'nse' },
    { label: '旧引擎结果表', value: 'old' },
]
const SPECIFIED_FIELD_TYPE_OPTIONS = {
    'nse': [{ label: 'final_result', value: 'final_result' },
    { label: 'final_result_by_scene', value: 'final_result_by_scene' }]
    ,
    'old': [{ label: 'finalresult', value: 'finalresult' },
    { label: 'finalresultgroupbyscene', value: 'finalresultgroupbyscene' },
    { label: 'finalresultbygroup', value: 'finalresultbygroup' }
    ]
}





/** 指定路径：输入框内过长省略，悬停 Tooltip 展示全文 */
function SourcePathInput({ value, onChange, style, ...rest }) {
    const text = value != null && value !== '' ? String(value) : ''
    return (
        <Tooltip
            title={text || undefined}
            placement="topLeft"
            overlayInnerStyle={{
                maxWidth: 560,
                maxHeight: '50vh',
                overflow: 'auto',
                wordBreak: 'break-all',
                whiteSpace: 'pre-wrap',
            }}
        >
            <Input
                {...rest}
                value={value}
                onChange={onChange}
                placeholder="请输入"
                style={{
                    width: 120,
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    ...style,
                }}
            />
        </Tooltip>
    )
}

function Comparison(props) {
    const { name, mode, form } = props
    const webSite = useSelector(({ common }) => common?.webSite || { list: [] })
    const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
    const decisionCompareList = Form.useWatch('decisionConsistencyConfigs', form) || []
    const epNo = form.getFieldValue('epNo')
    const [enumList, setEnumList] = useState([])
    const [sqlModalOpen, setSqlModalOpen] = useState(false)
    /** 当前 SQL 预览对应的 decisionConsistencyConfigs 行下标 */
    const [sqlPreviewRowIndex, setSqlPreviewRowIndex] = useState(null)
    const [sqlPreview, setSqlPreview] = useState({
        code: '',
        diffSql: '',
        sourceTableSql: '',
        targetTableSql: '',
    })
    /** 与编辑器同步写入，确定时读取（含未 re-render 前的最新输入） */
    const sqlPreviewDraftRef = useRef(sqlPreview)

    const closeSqlModal = () => {
        setSqlModalOpen(false)
        setSqlPreviewRowIndex(null)
    }

    const handleSqlModalOk = () => {
        if (sqlPreviewRowIndex == null || !name) {
            closeSqlModal()
            return
        }
        if (mode === 'view') {
            //查看状态，直接关闭
            closeSqlModal()
            return
        }

        const draft = sqlPreviewDraftRef.current
        form.setFieldValue([name, sqlPreviewRowIndex, 'diffSql'], draft.diffSql ?? '')
        form.setFieldValue([name, sqlPreviewRowIndex, 'sourceTableSql'], draft.sourceTableSql ?? '')
        form.setFieldValue([name, sqlPreviewRowIndex, 'targetTableSql'], draft.targetTableSql ?? '')
        message.success('已写入当前行')
        closeSqlModal()
    }


    useEffect(() => {
        if(!epNo) return
        const getEnum = async () => {
            const res = await decisionConsistencyEnum({epNo})
            if (res.code === '0') {
                const nseSGPTable = res.body.nseSGPTable?.map((item) => {
                    return {
                        label: item,
                        value: item
                    }
                })||[]
                const nseSHATable = res.body.nseSHATable?.map((item) => {
                    return {
                        label: item,
                        value: item
                    }
                })||[]
                const offlineTable = res.body.offlineTable?.map((item) => {
                    return {
                        label: item,
                        value: item
                    }
                })||[]
                const oldTable = res.body.oldTable?.map((item) => {
                    return {
                        label: item,
                        value: item
                    }
                }) ||[]
                setEnumList({ ...res.body, nseSGPTable, nseSHATable, offlineTable, oldTable })
            }
        }


        getEnum()
    }, [epNo])
    useEffect(() => {
        if (!enumList || decisionCompareList.length == 0) return
        const fillFieldOptions = async () => {
            for (let index = 0; index < decisionCompareList.length; index++) {
                const row = decisionCompareList[index]
                if (!row) continue
                //已有 field_option 的跳过，避免编辑页反复刷
                if (row.field_option && row.field_option.length) continue

                //新引擎直接用枚举值
                if (row.sourceRegion === 'CTRIP' && row.targetChannel == 'nse') {
                    form.setFieldValue([name, index, 'field_option'], enumList.nseSHATable)
                    continue
                }
                if (row.sourceRegion === 'TRIP' && row.targetChannel == 'nse') {
                    form.setFieldValue([name, index, 'field_option'], enumList.nseSGPTable)
                    continue
                }
                //旧引擎/自定义离线表，需要按表查字段
                if (row.targetChannel === 'old' || row.targetChannel === 'offline') {
                    const tableValue = row.targetChannel === 'offline' ? row.targetTable : row.targetEpNo
                    if (!tableValue || !row.sourceRegion) continue
                    const res = await getHiveTable({
                        eventPoint: tableValue,
                        region: row.sourceRegion,
                        source: row.targetChannel,
                        tableName: tableValue,
                    })
                    if (res?.code === '0' && Array.isArray(res.body)) {
                        const opt = res.body.map((item) => ({ label: item, value: item }))
                        form.setFieldValue([name, index, 'field_option'], opt)
                    }
                }
            }
        }
        fillFieldOptions()
    }, [decisionCompareList.length, enumList])

    return (
        <>
            <Form.List name={name}>
                {(fields, { add, remove }) => (
                    <>
                        <Table
                            size="small"
                            pagination={false}
                            rowKey={(_, i) => String(i)}
                            scroll={{ x: 2500 }}
                            columns={[
                                {
                                    title: '规则名称',
                                    dataIndex: 'ruleName',
                                    width: 150,
                                    render: (_, __, index) => (
                                        <Form.Item
                                            name={[index, 'ruleName']}
                                            rules={[{ required: true, message: '请输入规则名称' }]}
                                            style={{ marginBottom: 0 }}
                                        >
                                            <Input placeholder="请输入规则名称" style={{ width: 150 }} />
                                        </Form.Item>
                                    ),
                                },
                                {
                                    title: '原接入点底表',
                                    dataIndex: 'sourceChannel',
                                    width: 150,
                                    render: (_, __, index) => (
                                        <Form.Item
                                            name={[index, 'sourceChannel']}
                                            rules={[{ required: true, message: '请选择原接入点底表' }]}
                                            style={{ marginBottom: 0 }}
                                        >
                                            <Select
                                                placeholder="请选择"
                                                allowClear
                                                style={{ width: 150 }}
                                                options={ORIGINAL_CP_OPTIONS}
                                                onChange={(value) => {
                                                    if (!!value) {
                                                        form.setFieldValue([name, index, 'sourceRegion'], 'CTRIP')
                                                        form.setFieldValue([name, index, 'targetRegion'], 'CTRIP')
                                                    } else {
                                                        form.setFieldValue([name, index, 'sourceRegion'], '')
                                                        form.setFieldValue([name, index, 'targetRegion'], '')
                                                    }
                                                }}
                                            />
                                        </Form.Item>
                                    ),
                                },
                                {
                                    title: '站点',
                                    dataIndex: 'sourceRegion',
                                    width: 80,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        return <Form.Item
                                            name={[index, 'sourceRegion']}
                                            rules={[{ required: true, message: '请选择站点' }]}
                                            style={{ marginBottom: 0 }}
                                        >
                                            <Select
                                                placeholder="请选择"
                                                allowClear
                                                style={{ width: 80 }}
                                                disabled={row.sourceChannel === 'old'}
                                                options={webSite.list}
                                                onChange={(value) => {
                                                    //targetRegion 跟着 sourceRegion 走
                                                    form.setFieldValue([name, index, 'targetRegion'], value)
                                                }}
                                            />
                                        </Form.Item>
                                    },
                                },
                                {
                                    title: '原始字段抽取方式',
                                    dataIndex: 'sourceExtractType',
                                    width: 120,
                                    render: (_, __, index) => (
                                        <Form.Item
                                            name={[index, 'sourceExtractType']}
                                            rules={[{ required: true, message: '请选择' }]}
                                            style={{ marginBottom: 0 }}
                                        >
                                            <Select
                                                placeholder="请选择"
                                                allowClear
                                                style={{ width: 120 }}
                                                options={enumList.extractTypeEnums}
                                            />
                                        </Form.Item>
                                    ),
                                },
                                {
                                    title: '指定路径',  //原指定字段
                                    dataIndex: 'specifyPath',
                                    width: 270,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        const fieldOptions = SPECIFIED_FIELD_TYPE_OPTIONS[row.sourceChannel] || []
                                        return (
                                            // <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <Space.Compact style={{ width: '100%' }}>
                                                <Form.Item name={[index, 'sourceField']} style={{ marginBottom: 0 }}>
                                                    <Select placeholder="请选择" allowClear style={{ width: 150 }} options={fieldOptions} />
                                                </Form.Item>
                                                <Form.Item name={[index, 'sourcePath']} style={{ marginBottom: 0 }}>
                                                    <SourcePathInput />
                                                </Form.Item>
                                            </Space.Compact>
                                            // </div>
                                        )
                                    },
                                },
                                {
                                    title: '数值/枚举',  //原指定字段
                                    dataIndex: 'sourceEnums',
                                    width: 180,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        if (row.sourceExtractType === 'value' || row.sourceExtractType === 'enum') {
                                            return <Form.Item name={[index, 'sourceEnums']} style={{ marginBottom: 0 }}>
                                                <Input placeholder="请输入数值/枚举值" style={{ width: 140 }} />
                                            </Form.Item>
                                        }
                                        return null
                                    },
                                },
                                {
                                    title: '比对用底表',
                                    dataIndex: 'targetChannel',
                                    width: 130,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        return <Form.Item
                                            name={[index, 'targetChannel']}
                                            rules={[{ required: true, message: '请选择' }]}
                                            style={{ marginBottom: 0 }}
                                        >
                                            <Select
                                                placeholder="请选择"
                                                allowClear
                                                style={{ width: 130 }}
                                                options={COMPARE_TABLE_OPTIONS}
                                                onChange={(value) => {
                                                    if (!row.sourceRegion) {
                                                        message.warning('请先选择站点')
                                                        return
                                                    }
                                                    //只有比对用底表是nse才从枚举中取值，其他情况不取
                                                    if (row.sourceRegion === 'CTRIP' && value == 'nse') {
                                                        form.setFieldValue([name, index, 'field_option'], enumList.nseSHATable)
                                                    }
                                                    if (row.sourceRegion === 'TRIP' && value == 'nse') {
                                                        form.setFieldValue([name, index, 'field_option'], enumList.nseSGPTable)
                                                    }
                                                }}
                                            />
                                        </Form.Item>
                                    },
                                },
                                {
                                    title: '表名',  //原字段比对接入点
                                    dataIndex: 'targetEpNo',
                                    width: 180,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        const relatedConfigs = row.relatedConfigs
                                        let options = []
                                        let field_name = ''
                                        if (row.targetChannel === 'offline') {
                                            //选择了自定义离线表，使用到的下拉框内容和字段名
                                            options = enumList.offlineTable
                                            field_name = 'targetTable'

                                            // return <Form.Item name={[index, 'targetEpNo']} style={{ marginBottom: 0 }}>
                                            //       <Select
                                            //     placeholder="请选择"
                                            //     allowClear
                                            //     style={{ width: 180 }}
                                            //     options={enumList.offlineTable}
                                            // />
                                            // </Form.Item>
                                        }
                                        if (row.targetChannel === 'nse' || row.targetChannel === 'old') {
                                            options = eventPointRead.readList.map((item) => ({
                                                label: item.desc,
                                                value: item.code,
                                            }))
                                            field_name = 'targetEpNo'
                                        }
                                        //if (row.targetChannel === 'nse' || row.targetChannel === 'old') {
                                        return (
                                            <Form.Item
                                                name={[index, field_name]}
                                                rules={[{ required: true, message: '请选择比对接入点' }]}
                                                style={{ marginBottom: 0 }}
                                            >
                                                <Select
                                                    placeholder="请选择生产启用接入点"
                                                    allowClear
                                                    style={{ width: 180 }}
                                                    options={options}
                                                    showSearch
                                                    onChange={async (value) => {
                                                        //   const listName = name || 'decisionCompareList'
                                                        //   const row = decisionCompareList[index] || {}
                                                        //先清下比对字段值
                                                        form.setFieldValue([name, index, 'targetField'], '')
                                                        if (row.targetChannel == 'nse') {
                                                            //新引擎不用处理，取枚举中的值
                                                            return
                                                        }
                                                        if (!row.sourceRegion) {
                                                            message.error('请先选择站点')
                                                            return
                                                        }
                                                       
                                                            //比对用底表是自定义离线表、旧引擎时，才需调接口
                                                            const res = await getHiveTable({
                                                                eventPoint:value,
                                                                region: row.sourceRegion,
                                                                source: row.targetChannel,
                                                                tableName: value
                                                            })
                                                            const opt = res.body.map((item) => {
                                                                return {
                                                                    label: item,
                                                                    value: item
                                                                }
                                                            })
                                                            form.setFieldValue([name, index, 'field_option'], opt)
                                                        

                                                        //这个是关联字段中源接入点取值下拉框用
                                                        // const res_sourceField = await getHiveTable({
                                                        //     eventPoint:row.sourceChannel=='old'? epNo:'',
                                                        //     region: row.sourceRegion,
                                                        //     source: row.sourceChannel,
                                                        //     tableName: value
                                                        // })
                                                        // if (res.code === '0' && res_sourceField.code === '0') {

                                                        //     const opt_sourceField = res_sourceField.body.map((item) => {
                                                        //         return {
                                                        //             label: item,
                                                        //             value: item
                                                        //         }
                                                        //     })

                                                        //     form.setFieldValue([name, index, 'field_option_sourceField'], opt_sourceField)


                                                        // }

                                                        //修改了表名，把关联字段中的下拉框清空
                                                        relatedConfigs.forEach(item => {
                                                            item['sourceField'] = ''
                                                            item['targetField'] = ''
                                                        })
                                                        form.setFieldValue([name, index, 'relatedConfigs'], relatedConfigs)
                                                    }}
                                                />
                                            </Form.Item>
                                        )
                                        //}
                                        // return (
                                        //   <Form.Item
                                        //     name={[index, 'offlineTableName']}
                                        //     rules={[{ required: true, message: '请选择比对离线表名' }]}
                                        //     style={{ marginBottom: 0 }}
                                        //   >
                                        //     <Select
                                        //       placeholder="请选择比对离线表名"
                                        //       allowClear
                                        //       style={{ width: 180 }}
                                        //       options={[{ label: 'table_test_count', value: "table_test_count" }]}
                                        //     />
                                        //   </Form.Item>
                                        // )

                                    },
                                },
                                {
                                    title: '比对逻辑',
                                    dataIndex: 'compareType',
                                    width: 120,
                                    render: (_, __, index) => {
                                        return (
                                            <Form.Item
                                                name={[index, 'compareType']}
                                                rules={[{ required: true, message: '请选择比对离线表名' }]}
                                                style={{ marginBottom: 0 }}
                                            >
                                                <Select
                                                    placeholder="请选择比对离线表名"
                                                    allowClear
                                                    style={{ width: 120 }}
                                                    options={enumList.compareTypeEnums}
                                                    onChange={(value) => {
                                                        if (value == 'not_in') {
                                                            form.setFieldValue([name, index, 'targetField'], '')
                                                            form.setFieldValue([name, index, 'targetPath'], '')
                                                        }
                                                    }}
                                                />
                                            </Form.Item>
                                        )
                                    },
                                },
                                {
                                    title: '比对字段取值',
                                    dataIndex: 'comparisonGetValue',
                                    width: 240,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        const show = row.compareType == 'not_in'
                                        if (show) return null

                                        //const tableKey = row.compareTableName
                                        // const fieldOptions =
                                        //   compareFieldOptionsByTable[tableKey] ||
                                        //   enumList?.fieldOptionsByTable?.[tableKey] ||
                                        //   SPECIFIED_FIELD_TYPE_OPTIONS
                                        // const loading = tableKey && compareFieldLoading[tableKey]
                                        const fieldOptions = row['field_option'] || []
                                        return (
                                            <Space.Compact style={{ width: '100%' }}>
                                                <Form.Item name={[index, 'targetField']} style={{ marginBottom: 0 }}>
                                                    <Select
                                                        placeholder={'请先选择站点和比对用底表'}
                                                        showSearch
                                                        allowClear
                                                        style={{ width: 120 }}
                                                        // disabled={!tableKey}
                                                        // loading={!!loading}
                                                        options={fieldOptions}
                                                    // onDropdownVisibleChange={(open) => {
                                                    //   if (open && tableKey) loadCompareFieldOptions(tableKey)
                                                    // }}
                                                    />
                                                </Form.Item>
                                                <Form.Item name={[index, 'targetPath']} style={{ marginBottom: 0 }}>
                                                    <Input placeholder="请输入" style={{ width: 120 }} />
                                                </Form.Item>
                                            </Space.Compact>
                                        )
                                    },
                                },
                                {
                                    title: '枚举字段',
                                    dataIndex: 'targetEnums',
                                    width: 220,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        const show = row.compareType === 'not_in_enum' || row.compareType === 'in_enum'
                                        if (!show) return null

                                        return <Form.List name={[index, 'targetEnums']}>
                                            {(subFields, { add: subAdd, remove: subRemove }) => (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                    {subFields.map((subField, subIndex) => (
                                                        <div key={subField.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <Form.Item
                                                                {...subField}
                                                                style={{ marginBottom: 0, flex: 1 }}
                                                            >
                                                                <Input placeholder="请输入枚举字段" style={{ width: 200 }} />
                                                            </Form.Item>
                                                            <Button
                                                                type="text"
                                                                danger
                                                                size="small"
                                                                icon={<DeleteOutlined />}
                                                                onClick={() => subRemove(subIndex)}
                                                                disabled={subFields.length <= 1}
                                                            />
                                                        </div>
                                                    ))}
                                                    <Button type="dashed" size="small" onClick={() => subAdd()} icon={<PlusOutlined />}>
                                                    </Button>
                                                </div>
                                            )}
                                        </Form.List>
                                    },
                                },
                                {
                                    title: '关联字段',
                                    dataIndex: 'relatedConfigs',
                                    width: 400,
                                    render: (_, __, index) => {
                                        const row = decisionCompareList[index] || {}
                                        const fieldOptions = row['field_option'] || []
                                        let sourceFieldOptions = []
                                        if (row.sourceChannel == 'old') {
                                            //原接入点底表为旧引擎时的取值
                                            sourceFieldOptions = enumList.oldTable || []
                                        }
                                        if (row.sourceChannel == 'nse') {
                                            //原接入点底表为新引擎时的取值
                                            if(row.sourceRegion === 'CTRIP'){
                                                sourceFieldOptions = enumList.nseSHATable
                                            }
                                            if(row.sourceRegion === 'TRIP'){
                                                sourceFieldOptions = enumList.nseSGPTable
                                            }
                                        }

                                        return <Form.List name={[index, 'relatedConfigs']}>
                                            {(relevanceFields, { add: subAdd, remove: subRemove }) => (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                    {relevanceFields.map((subField, subIndex) => (
                                                        <div key={subField.key} style={{ border: '1px solid #ccc', paddingTop: 10 }}>
                                                            <Form.Item
                                                                style={{ marginBottom: 5, flex: 1 }}
                                                                label="关联字段"
                                                                labelCol={{ span: 7 }}
                                                                wrapperCol={{ span: 17 }}
                                                            >
                                                                <Space.Compact style={{ width: '100%' }}>
                                                                    <Form.Item name={[subField.name, 'relatedField']} style={{ marginBottom: 0 }}>
                                                                        <Input placeholder="请输入" style={{ width: 270 }} />
                                                                    </Form.Item>
                                                                </Space.Compact>
                                                            </Form.Item>
                                                            <Form.Item
                                                                style={{ marginBottom: 5, flex: 1 }}
                                                                label="源接入点取值"
                                                                labelCol={{ span: 7 }}
                                                                wrapperCol={{ span: 17 }}
                                                            >
                                                                <Space.Compact style={{ width: '100%' }}>
                                                                    <Form.Item name={[subField.name, 'sourceField']} style={{ marginBottom: 0 }}>
                                                                        <Select placeholder="请选择" allowClear style={{ width: 170 }} showSearch options={sourceFieldOptions} />
                                                                    </Form.Item>
                                                                    <Form.Item name={[subField.name, 'sourceValue']} style={{ marginBottom: 0 }}>
                                                                        <Input placeholder="请输入" style={{ width: 100 }} />
                                                                    </Form.Item>
                                                                </Space.Compact>
                                                            </Form.Item>
                                                            <Form.Item
                                                                style={{ marginBottom: 5, flex: 1 }}
                                                                label="比对离线表取值"
                                                                labelCol={{ span: 7 }}
                                                                wrapperCol={{ span: 17 }}
                                                            >
                                                                <Space.Compact style={{ width: '100%' }}>
                                                                    <Form.Item name={[subField.name, 'targetField']} style={{ marginBottom: 0 }}>
                                                                        <Select placeholder="请选择" allowClear style={{ width: 170 }} options={fieldOptions} showSearch />
                                                                    </Form.Item>
                                                                    <Form.Item name={[subField.name, 'targetValue']} style={{ marginBottom: 0 }}>
                                                                        <Input placeholder="请输入" style={{ width: 100 }} />
                                                                    </Form.Item>
                                                                </Space.Compact>
                                                            </Form.Item>
                                                            <Button
                                                                type="text"
                                                                danger
                                                                size="small"
                                                                icon={<DeleteOutlined />}
                                                                onClick={() => subRemove(subIndex)}
                                                                disabled={relevanceFields.length <= 1}
                                                            />
                                                        </div>
                                                    ))}
                                                    {
                                                        mode === 'view' ? null :
                                                            <Button type="dashed" size="small" onClick={() => subAdd()} icon={<PlusOutlined />}>
                                                            </Button>
                                                    }
                                                </div>
                                            )}
                                        </Form.List>
                                    },
                                },
                                {
                                    title: '操作',
                                    width: 80,
                                    fixed: 'right',
                                    render: (_, __, index) => {
                                        const elem = [<Button type="link" onClick={async () => {
                                            const decisionConsistencyConfig = decisionCompareList[index]
                                            const nextPreview = {
                                                code: '0',
                                                diffSql: decisionConsistencyConfig.diffSql || '',
                                                sourceTableSql: decisionConsistencyConfig.sourceTableSql || '',
                                                targetTableSql: decisionConsistencyConfig.targetTableSql || '',

                                            }
                                            setSqlPreviewRowIndex(index)
                                            sqlPreviewDraftRef.current = nextPreview
                                            setSqlPreview(nextPreview)
                                            setSqlModalOpen(true)
                                        }}> SQL预览</Button>]
                                        if (mode === 'edit') {
                                            elem.push(...[
                                                <Button
                                                    type="link"
                                                    danger
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => remove(index)}
                                                >
                                                    删除
                                                </Button>])
                                        }
                                        return elem
                                    },
                                },
                            ]}
                            dataSource={fields}
                        />
                        <Form.Item style={{ marginTop: 8, display: "flex" }}>
                            {
                                mode === 'view' ? null : <Button
                                    type="primary"
                                    onClick={() => add({ ruleName: `flag${decisionCompareList.length + 1}`, targetEnums: [''], relevanceFields: [{}] })}
                                    // block
                                    icon={<PlusOutlined />}
                                //style={{ width: 100 }}
                                >
                                    新增一行
                                </Button>
                            }


                        </Form.Item>
                    </>
                )}
            </Form.List>
            <Modal
                title="SQL预览"
                open={sqlModalOpen}
                onCancel={closeSqlModal}
                onOk={handleSqlModalOk}
                okText="确定"
                cancelText="取消"
                width="70%"
                style={{ top: 24 }}
                destroyOnClose
                styles={{ body: { maxHeight: 'calc(100vh - 120px)', overflow: 'auto' } }}>
                {
                    mode === 'edit' ? <Button
                        type="primary"
                        onClick={async () => {
                            const value = form.getFieldsValue()
                            const decisionConsistencyConfig = decisionCompareList[sqlPreviewRowIndex]
                            const res = await generateSql({
                                contractNo: value.configNo,
                                epNo: value.epNo,
                                decisionConsistencyConfig,
                            })
                            if (res.code === '0') {
                                //使用后端返回的SQL
                                const nextPreview = {
                                    code: '0',
                                    diffSql: res.body?.diffSql || '',
                                    sourceTableSql: res.body?.sourceTableSql || '',
                                    targetTableSql: res.body?.targetTableSql || '',
                                }
                                sqlPreviewDraftRef.current = nextPreview
                                setSqlPreview(nextPreview)
                            } else {
                                message.error(res.message)
                            }
                        }}
                    >
                        生成初始SQL
                    </Button>
                        : null}

                <Tabs
                    defaultActiveKey="diff"
                    items={[
                        {
                            key: 'diff',
                            label: 'Diff SQL',
                            children: (
                                <CodeEditor
                                    side={false}
                                    value={sqlPreview.diffSql || ''}
                                    showFooter={false}
                                    showHead={false}
                                    height={420}
                                    language="sql"
                                    onChange={(v) => {
                                        sqlPreviewDraftRef.current = {
                                            ...sqlPreviewDraftRef.current,
                                            diffSql: v,
                                        }
                                        setSqlPreview((prev) => ({ ...prev, diffSql: v }))
                                    }}
                                    showAICompletionButton={false}
                                />
                            ),
                        },
                        {
                            key: 'source',
                            label: '源表 SQL',
                            children: (
                                <CodeEditor
                                    side={false}
                                    value={sqlPreview.sourceTableSql || ''}
                                    showFooter={false}
                                    showHead={false}
                                    height={420}
                                    language="sql"
                                    onChange={(v) => {
                                        sqlPreviewDraftRef.current = {
                                            ...sqlPreviewDraftRef.current,
                                            sourceTableSql: v,
                                        }
                                        setSqlPreview((prev) => ({ ...prev, sourceTableSql: v }))
                                    }}
                                    showAICompletionButton={false}
                                />
                            ),
                        },
                        {
                            key: 'target',
                            label: '目标表 SQL',
                            children: (
                                <CodeEditor
                                    side={false}
                                    value={sqlPreview.targetTableSql || ''}
                                    showFooter={false}
                                    showHead={false}
                                    height={420}
                                    language="sql"
                                    onChange={(v) => {
                                        sqlPreviewDraftRef.current = {
                                            ...sqlPreviewDraftRef.current,
                                            targetTableSql: v,
                                        }
                                        setSqlPreview((prev) => ({ ...prev, targetTableSql: v }))
                                    }}
                                    showAICompletionButton={false}
                                />
                            ),
                        },
                    ]}
                />
            </Modal>

        </>
    )
}

export default Comparison