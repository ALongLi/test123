import React, { useEffect, useMemo, useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit, ProFormList } from '@ant-design/pro-form'
import { Button, Card, Space, message, Divider, Form, Table, Select, Input } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getDetail as getRiskLabelDetail, save as saveRiskLabel, edit as editRiskLabel, getAtt as getOutputFeatureAtt, getCategory } from '@/services/cp-manager/risk-label'
import { getEventPoint } from '@/services/common'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'
import { queryAllAttributes } from '@/services/cp-manager'
import styles from './index.module.scss'

const Details = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [initialValues, setInitialValues] = useState({})
    const [cpOptions, setCpOptions] = useState([])
    const [originConfigNo, setOriginConfigNo] = useState('')
    const [featureSearchOptions, setFeatureSearchOptions] = useState({})
    const [inputRows, setInputRows] = useState([])
    const [sysAttrOptions, setSysAttrOptions] = useState([])
    const [categoryOptions, setCategoryOptions] = useState([])
    const [sysAttrMap, setSysAttrMap] = useState({})
    const [outputVersion, setOutputVersion] = useState(0)
    const [outputGroups, setOutputGroups] = useState([])

    const formRef = useRef()

    const configNo = searchParams.get('ruleNo')
    const ruleVersion = searchParams.get('ruleVersion') || ''
    const isEdit = !!configNo

    const dataTypeMap = useMemo(() => ({
        STRING: '字符型',
        DOUBLE: '浮点型',
        INTEGER: '整数型',
        BOOLEAN: '布尔型',
    }), [])

    const syncInputConfigsToForm = (rows = []) => {
        const data = (rows || []).map(({ name, dataType, desc }) => ({ name, dataType, desc }))
        formRef.current?.setFieldsValue?.({ inputConfigs: data })
    }
    const syncOutputConfigsToForm = (groups = []) => {
        const flat = []
            ; (groups || []).forEach((g) => {
                const ftype = g?.ftype
                    ; (g?.items || []).forEach((it) => {
                        if (it?.fname && ftype) flat.push({ fname: it.fname, ftype, dataType: it?.dataType, desc: it?.desc })
                    })
            })
        formRef.current?.setFieldsValue?.({ outputConfigs: flat })
    }

    const addRow = () => {
        const newRow = { key: `${Date.now()}_${Math.random()}`, name: undefined, dataType: undefined, desc: '' }
        const rows = [...(inputRows || []), newRow]
        setInputRows(rows)
        syncInputConfigsToForm(rows)
    }

    const removeRow = (rowKey) => {
        const rows = (inputRows || []).filter((r) => (r.key || r.name) !== rowKey)
        setInputRows(rows)
        syncInputConfigsToForm(rows)
    }

    const updateRowByKey = (rowKey, patch) => {
        const rows = (inputRows || []).map((r) => ((r.key || r.name) === rowKey ? { ...r, ...patch } : r))
        setInputRows(rows)
        syncInputConfigsToForm(rows)
    }

    // 出参分组操作
    const addOutputGroup = () => {
        const newGroup = { key: `${Date.now()}_${Math.random()}`, ftype: undefined, items: [] }
        const groups = [...(outputGroups || []), newGroup]
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const removeOutputGroup = (groupKey) => {
        const groups = (outputGroups || []).filter((g) => (g.key || g.ftype) !== groupKey)
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const setGroupType = (groupKey, ftype) => {
        const groups = (outputGroups || []).map((g) => ((g.key || g.ftype) === groupKey ? { ...g, ftype } : g))
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const addFeatureRow = (groupKey) => {
        const groups = (outputGroups || []).map((g) => {
            if ((g.key || g.ftype) !== groupKey) return g
            const newItem = { key: `${Date.now()}_${Math.random()}`, fname: undefined, dataType: undefined, desc: '' }
            return { ...g, items: [...(g.items || []), newItem] }
        })
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const removeFeatureRow = (groupKey, rowKey) => {
        const groups = (outputGroups || []).map((g) => {
            if ((g.key || g.ftype) !== groupKey) return g
            const items = (g.items || []).filter((r) => (r.key || r.fname) !== rowKey)
            return { ...g, items }
        })
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const updateFeatureRowByKey = (groupKey, rowKey, patch) => {
        const groups = (outputGroups || []).map((g) => {
            if ((g.key || g.ftype) !== groupKey) return g
            const items = (g.items || []).map((r) => ((r.key || r.fname) === rowKey ? { ...r, ...patch } : r))
            return { ...g, items }
        })
        setOutputGroups(groups)
        syncOutputConfigsToForm(groups)
    }

    const onNameSelect = (rowKey, value) => {
        const attr = sysAttrMap?.[value]
        if (attr) {
            const filled = {
                name: attr?.key || attr?.saName || value,
                dataType: attr?.extra?.dataType || attr?.saDataType,
                desc: attr?.value || attr?.desc || '',
            }
            updateRowByKey(rowKey, filled)
        } else {
            updateRowByKey(rowKey, { name: value })
        }
    }

    const onDescChange = (rowKey, e) => {
        updateRowByKey(rowKey, { desc: e?.target?.value })
    }

    const editableColumns = useMemo(() => ([
        {
            title: '显示名称',
            dataIndex: 'name',
            key: 'name',
            width: 300,
            ellipsis: true,
            render: (value, record) => (
                <Select
                    showSearch
                    allowClear
                    placeholder="请选择系统属性"
                    style={{ width: '100%' }}
                    value={record?.name}
                    options={sysAttrOptions}
                    onChange={(v) => onNameSelect(record.key || record.name, v)}
                    optionFilterProp="label"
                    virtual={false}
                    filterOption={(input, option) => (option?.label || '').toLowerCase().includes((input || '').toLowerCase())}
                    disabled={isEdit && record?.locked}
                />
            ),
        },
        {
            title: '数据类型',
            dataIndex: 'dataType',
            key: 'dataType',
            width: 150,
            render: (text, record) => {
                const baseOptions = Object.keys(dataTypeMap).map((k) => ({ label: dataTypeMap[k], value: k }))
                const hasCustom = record?.dataType && !Object.prototype.hasOwnProperty.call(dataTypeMap, record.dataType)
                const finalOptions = hasCustom ? [...baseOptions, { label: record.dataType, value: record.dataType }] : baseOptions
                return (
                    <Select
                        style={{ width: '100%' }}
                        value={record?.dataType}
                        options={finalOptions}
                        onChange={(v) => updateRowByKey(record.key || record.name, { dataType: v })}
                        allowClear
                        virtual={false}
                        disabled
                    />
                )
            },
        },
        {
            title: '描述',
            dataIndex: 'desc',
            width: 200,
            key: 'desc',
            render: (text, record) => {
                console.log("🚀 ~ text:", text)
                return (<Input value={text} onChange={(e) => onDescChange(record.key || record.name, e)} disabled />);
            },
        },
        {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 80,
            render: (_, record) => (
                !(isEdit && record?.locked) ? <Button danger type="link" onClick={() => removeRow(record.key || record.name)}>删除</Button> : null
            ),
        },
    ]), [sysAttrOptions, dataTypeMap, inputRows, isEdit])

    const getFeatureColumns = (group) => ([
        {
            title: '特征',
            dataIndex: 'fname',
            key: 'fname',
            width: 300,
            ellipsis: true,
            render: (value, record) => (
                <Select
                    showSearch
                    placeholder="请选择特征"
                    style={{ width: '100%' }}
                    value={record?.fname}
                    filterOption={false}
                    options={featureSearchOptions[record.key || record.fname] || []}
                    onSearch={async (val) => {
                        if (!val) return
                        const res = await getFuzzyFeature({ text: val, queryOnline: true })
                        const options = (res?.body || []).map((it) => ({
                            label: `${it?.fName}(${it?.dataType})(${it?.desc})`,
                            value: it?.fName,
                            // 同时保留描述信息与数据类型
                            desc: it?.value ?? it?.desc ?? '',
                            dataType: it?.dataType,
                        }))
                        setFeatureSearchOptions((prev) => ({ ...prev, [record.key || record.fname]: options }))
                    }}
                    onChange={(v, option) => {
                        updateFeatureRowByKey(
                            group.key || group.ftype,
                            record.key || record.fname,
                            { fname: v, dataType: option?.dataType, desc: option?.desc || '' }
                        )
                        handleFeatureSelected(0, v)
                    }}
                    disabled={isEdit && record?.locked}
                />
            ),
        },
        {
            title: '数据类型',
            dataIndex: 'dataType',
            key: 'dataType',
            width: 150,
            render: (text, record) => {
                const baseOptions = Object.keys(dataTypeMap).map((k) => ({ label: dataTypeMap[k], value: k }))
                const hasCustom = record?.dataType && !Object.prototype.hasOwnProperty.call(dataTypeMap, record.dataType)
                const finalOptions = hasCustom ? [...baseOptions, { label: record.dataType, value: record.dataType }] : baseOptions
                return (
                    <Select
                        style={{ width: '100%' }}
                        value={record?.dataType}
                        options={finalOptions}
                        virtual={false}
                        disabled
                    />
                )
            },
        },
        {
            title: '描述',
            dataIndex: 'desc',
            key: 'desc',
            width: 200,
            render: (text, record) => (
                <Input value={record?.desc} disabled />
            ),
        },
        {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 80,
            render: (_, record) => (
                !(isEdit && record?.locked) ? <Button danger type="link" onClick={() => removeFeatureRow(group.key || group.ftype, record.key || record.fname)}>删除</Button> : null
            ),
        },
    ])

    const fetchDetail = async () => {
        setLoading(true)
        try {
            // 基础枚举
            const [cpRes] = await Promise.all([
                getEventPoint(),
            ])
            const cpOpts = (cpRes?.list || []).map((it) => ({ label: it.desc, value: it.code }))
            setCpOptions(cpOpts)

            if (isEdit) {
                const res = await getRiskLabelDetail({ configNo, ruleVersion })
                if (res?.code === '0') {
                    const data = res?.body || {}
                    const onlineInputSet = new Set(data?.onlineInputNames || [])
                    const onlineOutputSet = new Set(data?.onlineOutputNames || [])
                    const mappedInputs = (data?.inputConfigs || []).map((i, idx) => ({
                        key: `${i?.saName || 'row'}_${idx}`,
                        name: i?.saName || i?.name,
                        dataType: i?.saDataType || i?.dataType,
                        desc: i?.desc,
                        locked: onlineInputSet.has(i?.saName || i?.name),
                    }))
                    // 将出参按 ftype 分组
                    const outList = (data?.outputConfigs || []).map((o, idx) => ({
                        fname: o?.fname || o?.name,
                        ftype: o?.ftype,
                        dataType: o?.dataType,
                        desc: o?.desc,
                        locked: onlineOutputSet.has(o?.fname || o?.name),
                        key: `${o?.fname || 'of'}_${idx}`,
                    }))
                    const groupMap = new Map()
                        ; (outList || []).forEach((it) => {
                            const type = it?.ftype || '__NA__'
                            if (!groupMap.has(type)) groupMap.set(type, [])
                            groupMap.get(type).push({ key: it.key, fname: it.fname, locked: it.locked, dataType: it.dataType, desc: it.desc })
                        })
                    const groups = Array.from(groupMap.entries()).map(([ftype, items], gidx) => ({
                        key: `g_${ftype || 'na'}_${gidx}`,
                        ftype: ftype === '__NA__' ? undefined : ftype,
                        items,
                        locked: (items || []).some((it) => it?.locked),
                    }))

                    setInitialValues({
                        epNo: data?.epNo,
                        rlName: data?.rlName,
                        desc: data?.desc,
                        cacheTime: data?.cacheTimeValue || data?.cacheTime,
                        timeout: data?.timeout,
                        remark: data?.remark,
                    })
                    // 回填
                    formRef.current?.setFieldsValue?.({
                        epNo: data?.epNo,
                        rlName: data?.rlName,
                        desc: data?.desc,
                        cacheTime: data?.cacheTimeValue || data?.cacheTime,
                        timeout: data?.timeout,
                        remark: data?.remark,
                    })
                    setInputRows(mappedInputs)
                    setOutputGroups(groups)
                    syncOutputConfigsToForm(groups)
                } else if (res) {
                    message.error(res?.message || '获取详情失败')
                }
            } else {
                setInputRows([])
                setOutputGroups([])
                setInitialValues((prev) => ({ ...prev, epNo: 'RL0001001' }))
                formRef.current?.setFieldsValue?.({ epNo: 'RL0001001' })
            }
        } catch (e) {
            message.error('获取详情失败')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (values) => {
        setLoading(true)
        try {
            const payload = {
                epNo: values?.epNo,
                rlName: values?.rlName,
                desc: values?.desc,
                cacheTimeValue: values?.cacheTime,
                timeout: values?.timeout,
                remark: values?.remark,
                outputConfigs: (outputGroups || []).flatMap((g) => (
                    (g?.items || []).filter((o) => o && o.fname && g?.ftype).map((o) => ({ fname: o.fname, ftype: g.ftype, dataType: o?.dataType, desc: o?.desc }))
                )),
                inputConfigs: (inputRows || []).map((i) => ({
                    saName: i?.name,
                    saDataType: i?.dataType,
                    desc: i?.desc,
                })),
                ruleVersion: ruleVersion || undefined,
            }

            const res = isEdit ? await editRiskLabel(payload) : await saveRiskLabel(payload)
            if (res?.code === '0') {
                message.success(isEdit ? '保存成功' : '创建成功')
                navigate('/cp-manager/risk-label')
            } else if (res) {
                message.error(res?.message || (isEdit ? '保存失败' : '创建失败'))
            }
        } catch (e) {
            message.error(isEdit ? '保存失败' : '创建失败')
        } finally {
            setLoading(false)
        }
    }

    // 单个特征选择后，拉取该特征的系统属性并合并到表格
    const handleFeatureSelected = async (rowIndex, featureCode) => {
        if (!featureCode) return
        try {
            const res = await getOutputFeatureAtt({ featureName: featureCode })
            if (res?.code === '0') {
                const atts = res?.body || []
                const mergedMap = new Map((inputRows || []).map((i) => [i?.name, i]))
                    ; (atts || []).forEach((attr) => {
                        const name = attr?.saName
                        if (!name) return
                        if (!mergedMap.has(name)) {
                            mergedMap.set(name, { key: `${name}`, name, dataType: attr?.saDataType, desc: attr?.desc })
                        }
                    })
                const merged = Array.from(mergedMap.values())
                setInputRows(merged)
                formRef.current?.setFieldsValue?.({ inputConfigs: merged })
                setOutputVersion((v) => v + 1)
            }
        } catch (e) {
            // ignore
        }
    }

    useEffect(() => {
        const fetchAllSystemAttributes = async () => {
            try {
                const res = await queryAllAttributes({})
                const list = (res?.body || []).filter((d) => d?.extra?.attributeType === 'System')
                const map = {}
                    ; (list || []).forEach((d) => { if (d?.key) map[d.key] = d })
                setSysAttrMap(map)
                const options = (list || []).map((d) => ({ label: `${d.key}(${d?.extra?.dataType ? `${d.extra.dataType}` : ''})(${d.value})`, value: d.key }))
                setSysAttrOptions(options)
            } catch (e) {
                // ignore
            }
        }
        const fetchCategories = async () => {
            try {
                const res = await getCategory({})
                if (res?.code === '0') {
                    const options = (res?.body || []).map((d) => ({ label: d?.name, value: d?.code }))
                    setCategoryOptions(options)
                }
            } catch (e) {
                // ignore
            }
        }
        fetchDetail()
        fetchAllSystemAttributes()
        fetchCategories()
    }, [configNo, ruleVersion])

    return (
        <div className={styles.fmDetails}>
            <div className={styles.pageContent}>
                <Card
                    title={isEdit ? '编辑风险标签' : '新建风险标签'}
                >
                    <ProForm
                        key={isEdit ? configNo : 'create'}
                        formRef={formRef}
                        initialValues={initialValues}
                        onFinish={handleSave}
                        loading={loading}
                        layout="horizontal"
                        labelWrap
                        labelCol={{ span: 3 }}
                        wrapperCol={{ span: 9 }}
                        submitter={false}
                    >
                        {/* 基础信息 */}
                        <Card title="基础信息" style={{ marginBottom: 16 }} type="inner">
                            <ProFormSelect
                                name="epNo"
                                label="CP点"
                                placeholder="请选择CP点"
                                rules={[{ required: true, message: '请选择CP点' }]}
                                options={cpOptions}
                                fieldProps={{ showSearch: true, disabled: true }}
                            />
                            <ProFormText
                                name="rlName"
                                label="请求编号"
                                placeholder="请输入标签名称"
                                rules={[
                                    { required: true, message: '请输入标签名称' },
                                    { pattern: /^[a-z_]+$/, message: '仅支持英文小写及下划线_' },
                                ]}
                                fieldProps={{ disabled: isEdit }}
                            />
                            <ProFormTextArea name="desc" label="描述" placeholder="请输入描述" rules={[{ required: true, message: '请输入描述' }]} fieldProps={{ rows: 3 }} />
                            <ProFormDigit
                                name="cacheTime"
                                label="缓存时间（秒）"
                                placeholder="请输入数值"
                                fieldProps={{ precision: 0, min: 1 }}
                            />
                            <ProFormDigit
                                name="timeout"
                                label="timeout（毫秒）"
                                placeholder="请输入数值"
                                rules={[{ required: true, message: '请输入timeout' }]}
                                fieldProps={{ precision: 0, min: 1 }}
                            />
                            <ProFormTextArea name="remark" label="备注信息" placeholder="请输入备注（选填）" fieldProps={{ rows: 2 }} />
                        </Card>

                        {/* 参数信息 - 出参配置 */}
                        <Card title="参数信息" style={{ marginBottom: 16 }} type="inner">
                            <Form.Item label="输出标签" labelCol={{ span: 3 }} wrapperCol={{ span: 12 }}>
                                <div>
                                    <div style={{ marginBottom: 8 }}>
                                        <Button type="primary" onClick={addOutputGroup}>新增标签组</Button>
                                    </div>
                                    {
                                        (outputGroups || []).map((group, groupIndex) => (
                                            <Card
                                                key={group.key || group.ftype}
                                                size="small"
                                                style={{
                                                    marginBottom: 12,
                                                    boxShadow: `0 1px 2px rgba(0,0,0,0.05)`,
                                                    transition: 'box-shadow 0.3s ease'
                                                }}
                                            >
                                                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                                                    <div style={{ flex: 1 }}>
                                                        标签类型：
                                                        <Select
                                                            placeholder="请选择类型"
                                                            style={{ width: '70%' }}
                                                            value={group?.ftype}
                                                            options={categoryOptions}
                                                            onChange={(v) => setGroupType(group.key || group.ftype, v)}
                                                            disabled={isEdit && group?.locked}
                                                        />
                                                    </div>
                                                    {!(isEdit && group?.locked) ? (
                                                        <Button danger type="primary" onClick={() => removeOutputGroup(group.key || group.ftype)}>删除该组</Button>
                                                    ) : null}
                                                </div>
                                                <Table
                                                    size="small"
                                                    tableLayout="fixed"
                                                    columns={getFeatureColumns(group)}
                                                    dataSource={group?.items || []}
                                                    rowKey={(row) => row?.key || row?.fname}
                                                    pagination={false}
                                                    scroll={{ x: '1000' }}
                                                    footer={() => (
                                                        <div style={{ textAlign: 'center', padding: '8px 0' }}>
                                                            <Button
                                                                type="dashed"
                                                                onClick={() => addFeatureRow(group.key || group.ftype)}
                                                                style={{ width: '100%' }}
                                                                disabled={!group?.ftype}
                                                            >
                                                                + 新增特征
                                                            </Button>
                                                        </div>
                                                    )}
                                                />
                                            </Card>
                                        ))
                                    }
                                </div>
                                {/* 为了保持表单值同步，隐藏存放一份 */}
                                <Form.Item name="outputConfigs" style={{ display: 'none' }}>
                                    <input />
                                </Form.Item>
                            </Form.Item>

                            {/* 入参设置 - ProForm样式的可编辑表格 */}
                            <Form.Item label="入参设置" style={{ marginTop: 12 }} labelCol={{ span: 3 }} wrapperCol={{ span: 12 }}>
                                <div>
                                    <Table
                                        size="small"
                                        tableLayout="fixed"
                                        columns={editableColumns}
                                        dataSource={inputRows}
                                        rowKey={(row) => row?.key || row?.name}
                                        pagination={false}
                                        scroll={{ x: '1000' }}
                                        footer={() => (
                                            <div style={{ textAlign: 'center', padding: '8px 0' }}>
                                                <Button
                                                    type="dashed"
                                                    onClick={addRow}
                                                    style={{ width: '100%' }}
                                                >
                                                    + 新增入参
                                                </Button>
                                            </div>
                                        )}
                                    />
                                </div>
                                {/* 为了保持表单值同步，隐藏存放一份 */}
                                <Form.Item name="inputConfigs" style={{ display: 'none' }}>
                                    <input />
                                </Form.Item>
                            </Form.Item>
                        </Card>
                    </ProForm>
                </Card>
            </div>

            {/* 固定底部按钮 */}
            <div className={styles.fmDetails_footer}>
                <div className={styles.fmDetails_footer_left}></div>
                <Space size="large">
                    <Button
                        type="primary"
                        loading={loading}
                        onClick={() => formRef.current?.submit?.()}
                    >
                        保存
                    </Button>
                    <Button onClick={() => navigate('/cp-manager/risk-label')}>
                        返回列表页
                    </Button>
                </Space>
            </div>
        </div>
    )
}

export default Details 