import React, { useEffect, useMemo, useRef, useState } from 'react'
import ProForm, { ProFormText, ProFormTextArea, ProFormSelect, ProFormDigit, ProFormList } from '@ant-design/pro-form'
import { Button, Card, Space, message, Divider, Form } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getDetail as getRiskLabelDetail, save as saveRiskLabel, edit as editRiskLabel, getAtt as getOutputFeatureAtt } from '@/services/cp-manager/risk-label'
import { getEventPoint } from '@/services/common'
import { getFuzzyFeature } from '@/services/cp-manager/contract-manage'

const unitOptions = [
    { label: '秒', value: 'SECOND' },
    { label: '分钟', value: 'MINUTE' },
    { label: '小时', value: 'HOUR' },
    { label: '天', value: 'DAY' },
]

const Details = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [initialValues, setInitialValues] = useState({})
    const [cpOptions, setCpOptions] = useState([])
    const [originConfigNo, setOriginConfigNo] = useState('')
    const [featureSearchOptions, setFeatureSearchOptions] = useState({})

    const formRef = useRef()

    const configNo = searchParams.get('configNo')
    const isEdit = !!configNo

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
                        inputConfigs: (data?.inputConfigs || []).map((i) => ({
                            name: i?.name,
                            dataType: i?.dataType,
                            desc: i?.desc,
                        })),
                    })
                } else if (res) {
                    message.error(res?.message || '获取详情失败')
                }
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
                inputConfigs: (values?.inputConfigs || []).map((i) => ({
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

    // 监听出参配置，自动解析入参
    const handleOutputChange = async () => {
        const list = formRef.current?.getFieldValue?.(['outputConfigs']) || []
        const featureCodes = list.map((it) => it?.featureCode).filter(Boolean)
        if (!featureCodes?.length) return
        try {
            const res = await getOutputFeatureAtt({ featureCodes })
            if (res?.code === '0') {
                const atts = res?.body || []
                // 去重并合并已有的入参
                const existed = formRef.current?.getFieldValue?.(['inputConfigs']) || []
                const existedNames = new Set((existed || []).map((i) => i?.name).filter(Boolean))
                const merged = [
                    ...existed,
                    ...atts
                        .filter((a) => !existedNames.has(a?.name))
                        .map((a) => ({ name: a?.name, dataType: a?.dataType, desc: a?.desc })),
                ]
                formRef.current?.setFieldsValue?.({ inputConfigs: merged })
            }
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
                        <ProForm.Item label="缓存时间" required>
                            <Space>
                                <ProFormDigit
                                    name="cacheTime"
                                    placeholder="请输入数值"
                                    rules={[{ required: true, message: '请输入缓存时间' }]}
                                    fieldProps={{ precision: 0, min: 1 }}
                                    noStyle
                                />
                                <ProFormSelect
                                    name="cacheUnit"
                                    placeholder="请选择"
                                    rules={[{ required: true, message: '请选择缓存时间单位' }]}
                                    options={unitOptions}
                                    width="xs"
                                    noStyle
                                />
                            </Space>
                        </ProForm.Item>
                        <ProFormTextArea name="remark" label="备注信息" placeholder="请输入备注（选填）" fieldProps={{ rows: 2 }} />
                    </Card>

                    {/* 参数信息 - 出参配置 */}
                    <Card title="参数信息" style={{ marginBottom: 16 }}>
                        <ProFormList
                            name="outputConfigs"
                            label="出参设置"
                            creatorButtonProps={{ position: 'top', creatorButtonText: '添加出参' }}
                            min={1}
                            itemRender={({ listDom, action }) => (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                                    <div>{listDom}</div>
                                    <div style={{ textAlign: 'right' }}>{action}</div>
                                </div>
                            )}
                            onValuesChange={handleOutputChange}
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
                                            onChange: () => setTimeout(handleOutputChange, 0),
                                        }}
                                    />
                                    <ProFormText name={[f.name, 'alias']} label="对外名称" placeholder="不填默认用特征名" />
                                </div>
                            )}
                        </ProFormList>
                        <ProFormList
                            name="inputConfigs"
                            label="入参设置"
                            creatorButtonProps={{ position: 'top', creatorButtonText: '新增入参' }}
                            itemRender={({ listDom, action }, { index }) => (
                                <div style={{ marginBottom: 12 }}>
                                    {listDom}
                                    <div style={{ textAlign: 'right' }}>{action}</div>
                                </div>
                            )}
                        >
                            {(f) => (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 1fr', gap: 12 }}>
                                    <ProFormText
                                        name={[f.name, 'name']}
                                        label="入参名称"
                                        placeholder="%开头的英文字符"
                                        rules={[
                                            { required: true, message: '请选择/填写入参名称' },
                                            { pattern: /^%[A-Za-z_][A-Za-z0-9_]*$/, message: '格式：%开头，英文与下划线' },
                                        ]}
                                    />
                                    <ProFormSelect
                                        name={[f.name, 'dataType']}
                                        label="数据类型"
                                        placeholder="自动带入或选择"
                                        options={[
                                            { label: '字符型', value: 'STRING' },
                                            { label: '浮点型', value: 'DOUBLE' },
                                            { label: '整数型', value: 'INTEGER' },
                                            { label: '布尔型', value: 'BOOLEAN' },
                                        ]}
                                        rules={[{ required: true, message: '请选择数据类型' }]}
                                    />
                                    <ProFormTextArea name={[f.name, 'desc']} label="描述" fieldProps={{ rows: 1 }} />
                                </div>
                            )}
                        </ProFormList>
                    </Card>
                </ProForm>
            </Card>
        </div>
    )
}

export default Details 