import React, { useEffect, useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { MinusCircleOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { Button, Form, Input, Select, Modal, Table, Space, message, Tabs, Tooltip } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import { generateUUID, generateNoPrefix } from '@/utils'
import {
  decisionConsistencyEnum,
  getHiveTable,
  generateSql,
  generateMatchDetailSql,
  relatedSample,
} from '@/services/business-contract/bizScene'

/** 抽样结果列标题：eventid → 事件ID，其余列 → 关联字段值（列名） */
const isSampleEventIdColumn = (col) => String(col).toLowerCase() === 'eventid'

const getSampleColumnTitle = (col) => {
  const colKey = String(col)
  if (isSampleEventIdColumn(colKey)) {
    return '事件ID'
  }
  return `关联字段值（${colKey}）`
}

const renderSampleCell = (col, text) => {
  if (text == null || text === '') return '-'
  const value = String(text)
  if (isSampleEventIdColumn(col)) {
    return (
      <a
        href={`/event-query/detailsView?eventId=${encodeURIComponent(value)}`}
        target="_blank"
        rel="noreferrer">
        {value}
      </a>
    )
  }
  return value
}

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

/** SQL 预览类型：一致率 SQL / 未匹配明细 SQL */
const SQL_PREVIEW_TYPE = {
    MATCH: 'match',
    UNMATCHED: 'unmatched',
}

const SQL_PREVIEW_META = {
    [SQL_PREVIEW_TYPE.MATCH]: {
        title: 'SQL预览',
        generateApi: generateSql,
        generateButtonText: '生成初始SQL',
        fields: {
            diffSql: 'diffSql',
            sourceTableSql: 'sourceTableSql',
            targetTableSql: 'targetTableSql',
        },
    },
    [SQL_PREVIEW_TYPE.UNMATCHED]: {
        title: '预览未匹配SQL',
        generateApi: generateMatchDetailSql,
        generateButtonText: '生成初始SQL',
        fields: {
            diffSql: 'unmatchedDiffSql',
            sourceTableSql: 'unmatchedSourceTableSql',
            targetTableSql: 'unmatchedTargetTableSql',
        },
    },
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
    const readOnly = mode === 'view'
    const webSite = useSelector(({ common }) => common?.webSite || { list: [] })
    const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
    const decisionCompareList = Form.useWatch(name, form) || []
    const epNo = form.getFieldValue('epNo')
    const [enumList, setEnumList] = useState(null)
    const [rowFieldOptionsMap, setRowFieldOptionsMap] = useState({})
    const [sqlModalOpen, setSqlModalOpen] = useState(false)
    /** 当前 SQL 预览对应的 decisionConsistencyConfigs 行下标 */
    const [sqlPreviewRowIndex, setSqlPreviewRowIndex] = useState(null)
    /** match: 一致率 SQL；unmatched: 未匹配明细 SQL */
    const [sqlPreviewType, setSqlPreviewType] = useState(SQL_PREVIEW_TYPE.MATCH)
    const [sqlPreview, setSqlPreview] = useState({
        code: '',
        diffSql: '',
        sourceTableSql: '',
        targetTableSql: '',
    })
    /** 与编辑器同步写入，确定时读取（含未 re-render 前的最新输入） */
    const sqlPreviewDraftRef = useRef(sqlPreview)
    const [sampleModalOpen, setSampleModalOpen] = useState(false)
    const [sampleLoadingIndex, setSampleLoadingIndex] = useState(null)
    const [sampleResult, setSampleResult] = useState({ columns: [], rows: [], executedSql: '' })
    const sampleReqSeqRef = useRef(0)

    const sqlPreviewMeta = SQL_PREVIEW_META[sqlPreviewType] || SQL_PREVIEW_META[SQL_PREVIEW_TYPE.MATCH]

    const openSqlPreviewModal = (index, type = SQL_PREVIEW_TYPE.MATCH) => {
        const decisionConsistencyConfig = decisionCompareList[index] || {}
        const fields = SQL_PREVIEW_META[type].fields
        const nextPreview = {
            code: '0',
            diffSql: decisionConsistencyConfig[fields.diffSql] || '',
            sourceTableSql: decisionConsistencyConfig[fields.sourceTableSql] || '',
            targetTableSql: decisionConsistencyConfig[fields.targetTableSql] || '',
        }
        setSqlPreviewType(type)
        setSqlPreviewRowIndex(index)
        sqlPreviewDraftRef.current = nextPreview
        setSqlPreview(nextPreview)
        setSqlModalOpen(true)
    }

    const handleRelatedSample = async (index) => {
        // 已有抽样进行中时不允许再点其它行，避免并发结果互相覆盖
        if (sampleLoadingIndex != null) {
            message.warning('正在抽样执行中，请稍候')
            return
        }
        const value = form.getFieldsValue()
        const decisionConsistencyConfig = decisionCompareList[index]
        if (!decisionConsistencyConfig) {
            message.warning('请先完善当前行配置')
            return
        }
        const reqSeq = ++sampleReqSeqRef.current
        setSampleLoadingIndex(index)
        message.info('执行中，需等待约2分钟，请稍等')
        try {
            const res = await relatedSample({
                contractNo: value.configNo,
                epNo: value.epNo,
                decisionConsistencyConfig,
            })
            // 过期请求（理论上已拦截并发，双保险）
            if (reqSeq !== sampleReqSeqRef.current) return
            if (res.code === '0' || res.success) {
                const body = res.body || {}
                let columns =
                    body.columns?.length > 0
                        ? [...body.columns]
                        : Object.keys(body.rows?.[0] || {})
                // eventid 固定第一列，其余列保持接口顺序
                columns = [
                    ...columns.filter((k) => isSampleEventIdColumn(k)),
                    ...columns.filter((k) => !isSampleEventIdColumn(k)),
                ]
                setSampleResult({
                    columns,
                    rows: body.rows || [],
                    executedSql: body.executedSql || '',
                })
                setSampleModalOpen(true)
            } else {
                message.error(res.message || '抽样执行失败')
            }
        } catch (err) {
            if (reqSeq === sampleReqSeqRef.current) {
                const isTimeout =
                    err?.code === 'ECONNABORTED' || String(err?.message || '').includes('timeout')
                if (isTimeout) {
                    message.error('抽样执行超时，请稍后重试')
                }
            }
        } finally {
            if (reqSeq === sampleReqSeqRef.current) {
                setSampleLoadingIndex(null)
            }
        }
    }

    const closeSqlModal = () => {
        setSqlModalOpen(false)
        setSqlPreviewRowIndex(null)
        setSqlPreviewType(SQL_PREVIEW_TYPE.MATCH)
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
        const fields = sqlPreviewMeta.fields
        form.setFieldValue([name, sqlPreviewRowIndex, fields.diffSql], draft.diffSql ?? '')
        form.setFieldValue([name, sqlPreviewRowIndex, fields.sourceTableSql], draft.sourceTableSql ?? '')
        form.setFieldValue([name, sqlPreviewRowIndex, fields.targetTableSql], draft.targetTableSql ?? '')
        message.success('已写入当前行')
        closeSqlModal()
    }

    const setRowFieldOptionsAt = (index, opt) => {
        form.setFieldValue([name, index, 'field_option'], opt)
        setRowFieldOptionsMap((prev) => ({ ...prev, [index]: opt }))
    }

    const clearRowFieldOptionsAt = (index) => {
        form.setFieldValue([name, index, 'field_option'], [])
        setRowFieldOptionsMap((prev) => {
            const next = { ...prev }
            delete next[index]
            return next
        })
    }

    const getRowFieldOptions = (index, row) =>
        rowFieldOptionsMap[index] || row?.field_option || []

    const loadRowFieldOptions = async (index, row) => {
        if (!row?.sourceRegion || !enumList) return

        if (row.sourceRegion === 'CTRIP' && row.targetChannel === 'nse') {
            setRowFieldOptionsAt(index, enumList.nseSHATable || [])
            return
        }
        if (row.sourceRegion === 'TRIP' && row.targetChannel === 'nse') {
            setRowFieldOptionsAt(index, enumList.nseSGPTable || [])
            return
        }
        if (row.targetChannel === 'offline') {
            if (!row.targetTable) return
            const res = await getHiveTable({
                region: row.sourceRegion,
                source: row.targetChannel,
                tableName: row.targetTable,
            })
            if (res?.code === '0' && Array.isArray(res.body)) {
                setRowFieldOptionsAt(
                    index,
                    res.body.map((item) => ({ label: item, value: item }))
                )
            } else {
                setRowFieldOptionsAt(index, [])
            }
            return
        }
        if (row.targetChannel === 'old') {
            if (!row.targetEpNo) return
            const res = await getHiveTable({
                eventPoint: row.targetEpNo,
                region: row.sourceRegion,
                source: row.targetChannel,
                tableName: row.targetEpNo,
            })
            if (res?.code === '0' && Array.isArray(res.body)) {
                setRowFieldOptionsAt(
                    index,
                    res.body.map((item) => ({ label: item, value: item }))
                )
            } else {
                setRowFieldOptionsAt(index, [])
            }
        }
    }

    /** 切换比对用底表：清空比对侧下游字段（源侧、关联字段名不动） */
    const resetAfterTargetChannelChange = (index, row, value) => {
        if (value === row?.targetChannel) return

        form.setFieldValue([name, index, 'targetEpNo'], undefined)
        form.setFieldValue([name, index, 'targetTable'], undefined)
        form.setFieldValue([name, index, 'targetField'], '')
        form.setFieldValue([name, index, 'targetPath'], '')
        clearRowFieldOptionsAt(index)
        form.setFieldValue([name, index, 'diffSql'], '')
        form.setFieldValue([name, index, 'sourceTableSql'], '')
        form.setFieldValue([name, index, 'targetTableSql'], '')
        form.setFieldValue([name, index, 'unmatchedDiffSql'], '')
        form.setFieldValue([name, index, 'unmatchedSourceTableSql'], '')
        form.setFieldValue([name, index, 'unmatchedTargetTableSql'], '')

        const relatedConfigs = row?.relatedConfigs
        if (relatedConfigs?.length) {
            form.setFieldValue(
                [name, index, 'relatedConfigs'],
                relatedConfigs.map((item) => ({
                    ...item,
                    targetField: '',
                    targetValue: '',
                }))
            )
        }

        if (!value) return
        if (value === 'nse') {
            loadRowFieldOptions(index, { ...row, targetChannel: value })
        }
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

    const fieldOptionDeps = decisionCompareList
        .map(
            (r) =>
                `${r?.targetChannel || ''}:${r?.targetTable || ''}:${r?.targetEpNo || ''}:${r?.sourceRegion || ''}`
        )
        .join('|')

    useEffect(() => {
        if (enumList == null || decisionCompareList.length === 0) return
        const fillFieldOptions = async () => {
            for (let index = 0; index < decisionCompareList.length; index++) {
                const row = decisionCompareList[index]
                if (!row) continue
                if (Object.prototype.hasOwnProperty.call(rowFieldOptionsMap, index)) continue
                await loadRowFieldOptions(index, row)
            }
        }
        fillFieldOptions()
    }, [fieldOptionDeps, enumList])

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
                                            <Input placeholder="请输入规则名称" style={{ width: 150 }} disabled={readOnly} />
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
                                                disabled={readOnly}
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
                                                disabled={readOnly || row.sourceChannel === 'old'}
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
                                                options={enumList?.extractTypeEnums || []}
                                                disabled={readOnly}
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
                                                    <Select placeholder="请选择" allowClear style={{ width: 150 }} options={fieldOptions} disabled={readOnly} />
                                                </Form.Item>
                                                <Form.Item name={[index, 'sourcePath']} style={{ marginBottom: 0 }}>
                                                    <SourcePathInput disabled={readOnly} />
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
                                                <Input placeholder="请输入数值/枚举值" style={{ width: 140 }} disabled={readOnly} />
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
                                                disabled={readOnly}
                                                onChange={(value) => {
                                                    if (!row.sourceRegion) {
                                                        message.warning('请先选择站点')
                                                        return
                                                    }
                                                    resetAfterTargetChannelChange(index, row, value)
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
                                        let options = []
                                        let field_name = ''
                                        if (row.targetChannel === 'offline') {
                                            options = enumList?.offlineTable || []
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
                                                    disabled={readOnly}
                                                    onChange={async (value) => {
                                                        form.setFieldValue([name, index, 'targetField'], '')
                                                        const currentRow = form.getFieldValue([name, index]) || {}
                                                        const mergedRow = {
                                                            ...currentRow,
                                                            ...(field_name === 'targetTable'
                                                                ? { targetTable: value }
                                                                : { targetEpNo: value }),
                                                        }
                                                        if (mergedRow.targetChannel === 'nse') {
                                                            return
                                                        }
                                                        if (!mergedRow.sourceRegion) {
                                                            message.error('请先选择站点')
                                                            return
                                                        }

                                                        await loadRowFieldOptions(index, mergedRow)

                                                        const relatedConfigs = mergedRow.relatedConfigs || []
                                                        if (relatedConfigs.length) {
                                                            form.setFieldValue(
                                                                [name, index, 'relatedConfigs'],
                                                                relatedConfigs.map((item) => ({
                                                                    ...item,
                                                                    sourceField: '',
                                                                    targetField: '',
                                                                }))
                                                            )
                                                        }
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
                                                    options={enumList?.compareTypeEnums || []}
                                                    disabled={readOnly}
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
                                        const fieldOptions = getRowFieldOptions(index, row)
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
                                                        disabled={readOnly}
                                                    // onDropdownVisibleChange={(open) => {
                                                    //   if (open && tableKey) loadCompareFieldOptions(tableKey)
                                                    // }}
                                                    />
                                                </Form.Item>
                                                <Form.Item name={[index, 'targetPath']} style={{ marginBottom: 0 }}>
                                                    <Input placeholder="请输入" style={{ width: 120 }} disabled={readOnly} />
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
                                                                <Input placeholder="请输入枚举字段" style={{ width: 200 }} disabled={readOnly} />
                                                            </Form.Item>
                                                            {!readOnly && (
                                                            <Button
                                                                type="text"
                                                                danger
                                                                size="small"
                                                                icon={<DeleteOutlined />}
                                                                onClick={() => subRemove(subIndex)}
                                                                disabled={subFields.length <= 1}
                                                            />
                                                            )}
                                                        </div>
                                                    ))}
                                                    {!readOnly && (
                                                    <Button type="dashed" size="small" onClick={() => subAdd()} icon={<PlusOutlined />}>
                                                    </Button>
                                                    )}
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
                                        const fieldOptions = getRowFieldOptions(index, row)
                                        let sourceFieldOptions = []
                                        if (row.sourceChannel == 'old') {
                                            sourceFieldOptions = enumList?.oldTable || []
                                        }
                                        if (row.sourceChannel == 'nse') {
                                            if (row.sourceRegion === 'CTRIP') {
                                                sourceFieldOptions = enumList?.nseSHATable || []
                                            }
                                            if (row.sourceRegion === 'TRIP') {
                                                sourceFieldOptions = enumList?.nseSGPTable || []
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
                                                                        <Input placeholder="请输入" style={{ width: 270 }} disabled={readOnly} />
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
                                                                        <Select placeholder="请选择" allowClear style={{ width: 170 }} showSearch options={sourceFieldOptions} disabled={readOnly} />
                                                                    </Form.Item>
                                                                    <Form.Item name={[subField.name, 'sourceValue']} style={{ marginBottom: 0 }}>
                                                                        <Input placeholder="请输入" style={{ width: 100 }} disabled={readOnly} />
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
                                                                        <Select placeholder="请选择" allowClear style={{ width: 170 }} options={fieldOptions} showSearch disabled={readOnly} />
                                                                    </Form.Item>
                                                                    <Form.Item name={[subField.name, 'targetValue']} style={{ marginBottom: 0 }}>
                                                                        <Input placeholder="请输入" style={{ width: 100 }} disabled={readOnly} />
                                                                    </Form.Item>
                                                                </Space.Compact>
                                                            </Form.Item>
                                                            {!readOnly && (
                                                            <Button
                                                                type="text"
                                                                danger
                                                                size="small"
                                                                icon={<DeleteOutlined />}
                                                                onClick={() => subRemove(subIndex)}
                                                                disabled={relevanceFields.length <= 1}
                                                            />
                                                            )}
                                                        </div>
                                                    ))}
                                                    {
                                                        readOnly ? null :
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
                                    width: 100,
                                    fixed: 'right',
                                    render: (_, __, index) => {
                                        return (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                                <Button
                                                    type="link"
                                                    style={{ padding: 0, height: 'auto' }}
                                                    onClick={() =>
                                                        openSqlPreviewModal(index, SQL_PREVIEW_TYPE.MATCH)
                                                    }>
                                                    SQL预览
                                                </Button>
                                                <Button
                                                    type="link"
                                                    style={{ padding: 0, height: 'auto' }}
                                                    loading={sampleLoadingIndex === index}
                                                    disabled={
                                                        sampleLoadingIndex != null &&
                                                        sampleLoadingIndex !== index
                                                    }
                                                    onClick={() => handleRelatedSample(index)}>
                                                    抽样执行
                                                </Button>
                                                <Button
                                                    type="link"
                                                    style={{ padding: 0, height: 'auto' }}
                                                    onClick={() =>
                                                        openSqlPreviewModal(
                                                            index,
                                                            SQL_PREVIEW_TYPE.UNMATCHED
                                                        )
                                                    }>
                                                    预览未匹配SQL
                                                </Button>
                                                {!readOnly ? (
                                                    <Button
                                                        type="link"
                                                        danger
                                                        style={{ padding: 0, height: 'auto' }}
                                                        icon={<DeleteOutlined />}
                                                        onClick={() => remove(index)}>
                                                        删除
                                                    </Button>
                                                ) : null}
                                            </div>
                                        )
                                    },
                                },
                            ]}
                            dataSource={fields}
                        />
                        <Form.Item style={{ marginTop: 8, display: "flex" }}>
                            {
                                readOnly ? null : <Button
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
                title={sqlPreviewMeta.title}
                open={sqlModalOpen}
                onCancel={closeSqlModal}
                onOk={handleSqlModalOk}
                okText={readOnly ? '关闭' : '确定'}
                cancelButtonProps={readOnly ? { style: { display: 'none' } } : undefined}
                cancelText="取消"
                width="70%"
                style={{ top: 24 }}
                destroyOnClose
                styles={{ body: { maxHeight: 'calc(100vh - 120px)', overflow: 'auto' } }}>
                {
                    !readOnly ? <Button
                        type="primary"
                        onClick={async () => {
                            const value = form.getFieldsValue()
                            const decisionConsistencyConfig = decisionCompareList[sqlPreviewRowIndex]
                            const res = await sqlPreviewMeta.generateApi({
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
                        {sqlPreviewMeta.generateButtonText}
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
                                    readOnly={readOnly}
                                    onChange={(v) => {
                                        if (readOnly) return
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
                                    readOnly={readOnly}
                                    onChange={(v) => {
                                        if (readOnly) return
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
                                    readOnly={readOnly}
                                    onChange={(v) => {
                                        if (readOnly) return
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

            <Modal
                title="抽样执行结果"
                open={sampleModalOpen}
                onCancel={() => setSampleModalOpen(false)}
                footer={[
                    <Button key="close" type="primary" onClick={() => setSampleModalOpen(false)}>
                        关闭
                    </Button>,
                ]}
                width={720}
                destroyOnClose>
                <Table
                    size="small"
                    rowKey={(_, idx) => String(idx)}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    dataSource={sampleResult.rows}
                    locale={{ emptyText: '暂无抽样数据' }}
                    columns={(sampleResult.columns?.length
                        ? sampleResult.columns
                        : ['eventid', 'rid']
                    ).map((col) => ({
                        title: getSampleColumnTitle(col),
                        dataIndex: col,
                        key: col,
                        ellipsis: true,
                        render: (text) => renderSampleCell(col, text),
                    }))}
                />
            </Modal>

        </>
    )
}

export default Comparison