import React, { useEffect, useMemo, useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit, ProFormList } from '@ant-design/pro-form'
import { Button, Card, Space, message, Divider, Form, Table, Select, Input } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getDetail as getRiskLabelDetail, save as saveRiskLabel, edit as editRiskLabel, getAtt as getOutputFeatureAtt } from '@/services/cp-manager/risk-label'
import { getEventPoint } from '@/services/common'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'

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
    const [sysAttrMap, setSysAttrMap] = useState({})
    const [outputVersion, setOutputVersion] = useState(0)

    const formRef = useRef()

    const configNo = searchParams.get('configNo')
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

    const onNameSelect = (rowKey, value) => {
        const attr = sysAttrMap?.[value]
        if (attr) {
            updateRowByKey(rowKey, { name: attr?.saName, dataType: attr?.saDataType, desc: attr?.desc })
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
            render: (value, record) => (
                <Select
                    showSearch
                    allowClear
                    placeholder="请选择系统属性"
                    style={{ width: '100%' }}
                    value={record?.name}
                    options={sysAttrOptions}
                    onChange={(v) => onNameSelect(record.key || record.name, v)}
                    filterOption={(input, option) => (option?.label || '').toLowerCase().includes((input || '').toLowerCase())}
                />
            ),
        },
        {
            title: '数据类型',
            dataIndex: 'dataType',
            key: 'dataType',
            render: (text) => (
                <Input value={text ? (dataTypeMap[text] || text) : ''} disabled />
            ),
        },
        {
            title: '描述',
            dataIndex: 'desc',
            key: 'desc',
            render: (text, record) => (
                <Input value={text} onChange={(e) => onDescChange(record.key || record.name, e)} />
            ),
        },
        {
            title: '操作',
            key: 'action',
            width: 80,
            render: (_, record) => (
                <Button danger type="link" onClick={() => removeRow(record.key || record.name)}>删除</Button>
            ),
        },
    ]), [sysAttrOptions, dataTypeMap, inputRows])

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
                const res = await getRiskLabelDetail({ configNo })
                if (res?.code === '0') {
                    const data = res?.body || {}
                    const mappedInputs = (data?.inputConfigs || []).map((i, idx) => ({
                        key: `${i?.name || 'row'}_${idx}`,
                        name: i?.name,
                        dataType: i?.dataType,
                        desc: i?.desc,
                    }))
                    setInitialValues({
                        epNo: data?.epNo,
                        rlName: data?.rlName,
                        desc: data?.desc,
                        cacheTime: data?.cacheTime,
                        cacheUnit: data?.cacheUnit,
                        remark: data?.remark,
                        outputConfigs: (data?.outputConfigs || [])
                            .filter((o) => !o?.type || o?.type === 'FEATURE')
                            .map((o) => ({
                                featureCode: o?.name || o?.featureCode,
                                alias: o?.alias,
                            })),
                        inputConfigs: mappedInputs,
                    })
                    setInputRows(mappedInputs)
                } else if (res) {
                    message.error(res?.message || '获取详情失败')
                }
            } else {
                setInputRows([])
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
                cacheTime: values?.cacheTime,
                cacheUnit: values?.cacheUnit,
                remark: values?.remark,
                outputConfigs: (values?.outputConfigs || []).map((o) => ({
                    type: 'FEATURE',
                    name: o?.featureCode,
                    alias: o?.alias,
                })),
                inputConfigs: (inputRows || []).map((i) => ({
                    name: i?.name,
                    dataType: i?.dataType,
                    desc: i?.desc,
                })),
            }

            const res = isEdit ? await editRiskLabel(payload) : await saveRiskLabel(payload)
            if (res?.code === '0') {
                message.success(isEdit ? '更新成功' : '创建成功')
                navigate('/cp-manager/risk-label')
            } else if (res) {
                message.error(res?.message || (isEdit ? '更新失败' : '创建失败'))
            }
        } catch (e) {
            message.error(isEdit ? '更新失败' : '创建失败')
        } finally {
            setLoading(false)
        }
    }

    // 单个特征选择后，拉取该特征的系统属性并合并到表格
    const handleFeatureSelected = async (rowIndex, featureCode) => {
        if (!featureCode) return
        try {
            const res = await getOutputFeatureAtt(featureCode)
            if (res?.code === '0') {
                const atts = res?.body || []
                const newMap = { ...(sysAttrMap || {}) }
                    ; (atts || []).forEach((a) => { if (a?.saName) newMap[a.saName] = a })
                setSysAttrMap(newMap)
                const options = Object.values(newMap).map((a) => ({
                    label: `${a?.saName}(${a?.saDataType})${a?.desc ? `(${a?.desc})` : ''}`,
                    value: a?.saName,
                }))
                setSysAttrOptions(options)

                const mergedMap = new Map((inputRows || []).map((i) => [i?.name, i]))
                    ; (atts || []).forEach((a) => {
                        const name = a?.saName
                        if (!name) return
                        if (!mergedMap.has(name)) {
                            mergedMap.set(name, { key: `${name}`, name, dataType: a?.saDataType, desc: a?.desc })
                        }
                    })
                const merged = Array.from(mergedMap.values())
                setInputRows(merged)
                formRef.current?.setFieldsValue?.({ inputConfigs: merged })

                // 触发一次重渲染以应用禁用态
                setOutputVersion((v) => v + 1)
            }
        } catch (e) {
            // ignore
        }
    }

    // 兼容保留：批量变化时（不常用）按原逻辑合并
    const handleOutputChange = async () => {
        const list = formRef.current?.getFieldValue?.(['outputConfigs']) || []
        const featureCodes = list.map((it) => it?.featureCode).filter(Boolean)
        if (!featureCodes?.length) {
            setInputRows([])
            setSysAttrOptions([])
            setSysAttrMap({})
            formRef.current?.setFieldsValue?.({ inputConfigs: [] })
            return
        }
        try {
            const results = await Promise.all(
                featureCodes.map((code) => getOutputFeatureAtt(code))
            )
            const allAtts = results
                .filter((res) => res?.code === '0')
                .flatMap((res) => res?.body || [])
            const attrMap = {}
                ; (allAtts || []).forEach((a) => { if (a?.saName) attrMap[a.saName] = a })
            setSysAttrMap(attrMap)
            const options = Object.values(attrMap).map((a) => ({
                label: `${a?.saName}(${a?.saDataType})${a?.desc ? `(${a?.desc})` : ''}`,
                value: a?.saName,
            }))
            setSysAttrOptions(options)

            const existedByName = new Map((inputRows || []).map((i) => [i?.name, i]))
            const mergedMap = new Map(existedByName)
                ; (allAtts || []).forEach((a) => {
                    const name = a?.saName
                    if (!name) return
                    if (!mergedMap.has(name)) {
                        mergedMap.set(name, {
                            key: `${name}`,
                            name: a?.saName,
                            dataType: a?.saDataType,
                            desc: a?.desc,
                        })
                    }
                })
            const merged = Array.from(mergedMap.values())
            setInputRows(merged)
            formRef.current?.setFieldsValue?.({ inputConfigs: merged })
        } catch (e) {
            // ignore
        }
    }

    useEffect(() => {
        fetchDetail()

    }, [configNo])

    return (
        <div>
            <Card
                title={isEdit ? '编辑风险标签' : '新建风险标签'}
                extra={
                    <Space>
                        <Button onClick={() => navigate('/cp-manager/risk-label')}>返回</Button>
                    </Space>
                }
            >
                <ProForm
                    formRef={formRef}
                    initialValues={initialValues}
                    onFinish={handleSave}
                    loading={loading}
                    layout="horizontal"
                    labelCol={{ span: 2 }}
                    wrapperCol={{ span: 12 }}
                    submitter={{
                        searchConfig: { submitText: isEdit ? '更新' : '保存' },
                        resetButtonProps: false,
                    }}
                >
                    {/* 基础信息 */}
                    <Card title="基础信息" style={{ marginBottom: 16 }}>
                        <ProFormSelect
                            name="epNo"
                            label="CP点"
                            placeholder="请选择CP点"
                            rules={[{ required: true, message: '请选择CP点' }]}
                            options={cpOptions}
                            fieldProps={{ showSearch: true }}
                        />
                        <ProFormText
                            name="rlName"
                            label="标签名称"
                            placeholder="请输入标签名称"
                            rules={[
                                { required: true, message: '请输入标签名称' },
                                { pattern: /^[a-z_]+$/, message: '仅支持英文小写及下划线_' },
                            ]}
                        />
                        <ProFormTextArea name="desc" label="描述" placeholder="请输入描述" rules={[{ required: true, message: '请输入描述' }]} fieldProps={{ rows: 3 }} />
                        <ProFormDigit
                            name="cacheTime"
                            label="缓存时间（秒）"
                            placeholder="请输入数值"
                            rules={[{ required: true, message: '请输入缓存时间' }]}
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
                    <Card title="参数信息" style={{ marginBottom: 16 }}>
                        <ProFormList
                            name="outputConfigs"
                            label="出参设置"
                            creatorButtonProps={{ position: 'top', creatorButtonText: '添加出参' }}
                            min={0}
                            itemRender={({ listDom, action }) => (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                                    <div>{listDom}</div>
                                    <div style={{ textAlign: 'right' }}>{action}</div>
                                </div>
                            )}
                        >
                            {(f, index, action) => (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <ProFormSelect
                                        name={[f.name, 'featureCode']}
                                        label="特征"
                                        rules={[{ required: true, message: '请选择特征' }]}
                                        showSearch
                                        fieldProps={{
                                            showSearch: true,
                                            filterOption: false,
                                            allowClear: false,
                                            disabled: !!formRef.current?.getFieldValue?.(['outputConfigs', index, 'featureCode']),
                                            onSearch: async (value) => {
                                                if (!value) return
                                                const res = await getFuzzyFeature({ text: value })
                                                const options = (res?.body || []).map((it) => ({
                                                    label: `${it?.fName}(${it?.dataType})(${it?.desc})`,
                                                    value: it?.fName,
                                                }))
                                                setFeatureSearchOptions((prev) => ({ ...prev, [index]: options }))
                                            },
                                            options: featureSearchOptions[index] || [],
                                            onChange: (value) => handleFeatureSelected(index, value),
                                        }}
                                    />
                                    <ProFormText name={[f.name, 'alias']} label="对外名称" placeholder="不填默认用特征名" />
                                </div>
                            )}
                        </ProFormList>

                        {/* 入参设置 - ProForm样式的可编辑表格 */}
                        <Form.Item label="入参设置" style={{ marginTop: 12 }}>
                            <div>
                                <div style={{ marginBottom: 8 }}>
                                    <Button type="primary" onClick={addRow}>新增入参</Button>
                                </div>
                                <Table
                                    size="small"
                                    columns={editableColumns}
                                    dataSource={inputRows}
                                    rowKey={(row) => row?.key || row?.name}
                                    pagination={false}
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
    )
}

export default Details 