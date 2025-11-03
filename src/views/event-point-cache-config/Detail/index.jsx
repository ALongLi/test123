import { Button, Card, Col, Form, message, notification, Row, Select, Space, Radio, Checkbox, Input, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { useRef, useState } from 'react'

import ProForm, { ProFormDigit, ProFormGroup, ProFormList, ProFormText, ProFormTextArea } from '@ant-design/pro-form'

import { Expression } from '@/components'
import { getCacheConfigDetail, saveCacheConfig } from '@/services/event-point-cache-config'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { useAsyncEffect, useLockFn } from 'ahooks'
import { useSelector } from 'react-redux'
const { TextArea } = Input
const layout = {
    labelCol: {
        flex: '200px',
    },
    wrapperCol: {
        span: 10,
    },
}

const formItemLayout = {
    labelCol: {
        xs: { span: 3 },
        sm: { span: 1 },
    },
    wrapperCol: {
        xs: { span: 21 },
        sm: { span: 23 },
    },
}
function ViewDetail({ goto, query }) {
    const { ruleNo, ruleVersion, type } = query
    const [form] = Form.useForm()
    const formRef = useRef()

    const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite || {})
    const { writeList = [] } = eventPointWrite

    const [details, setDetails] = useState({})

    useAsyncEffect(async () => {
        if (ruleNo) {
            const { body } = await getCacheConfigDetail({ configNo: ruleNo, ruleVersion })
            setDetails(body)
            const cacheCondition = convertStrToExpression(body?.cacheCondition)
            const writeCondition = convertStrToExpression(body?.writeCondition)
            const readCondition = convertStrToExpression(body?.readCondition)
            formRef.current?.setFieldsValue({
                ...body,
                cacheCondition,
                cacheCondition_expr: cacheCondition.expr,
                cacheCondition_condition: cacheCondition.conditions,
                writeCondition,
                writeCondition_expr: writeCondition?.expr,
                writeCondition_condition: writeCondition?.conditions,
                readCondition,
                readCondition_expr: readCondition?.expr,
                readCondition_condition: readCondition?.conditions,
                configName: type === 'copy' ? `${body?.configName}_copy` : body?.configName,
                cacheKey: body?.cacheKey?.map((v) => ({ ...v })) || [],
            })
        }
    }, [])

    const submit = useLockFn(async (values) => {
        const cacheKeyList = values?.cacheKey || []
        if (!Array.isArray(cacheKeyList) || cacheKeyList.length === 0) {
            notification['error']({ message: '保存失败', description: '请至少配置一个缓存主键', duration: 5, key: 'error' })
            return
        }
        if (cacheKeyList.every((k) => k?.pushBlank === true)) {
            notification['error']({ message: '保存失败', description: '缓存主键不能全部勾选“为空仍推送”，至少保留一个未勾选', duration: 5, key: 'error' })
            return
        }

        // 构造与接口约定一致的请求体，仅更新时传 id 与 ruleNo
        const payload = {
            epNo: values?.epNo,
            configName: values?.configName,
            priority: values?.priority,
            ttl: values?.ttl,
            executeAsyncEngine: values?.executeAsyncEngine,
            remark: values?.remark,
            cacheKey: (values?.cacheKey || []).map((item) => ({ path: item?.path, pushBlank: item?.pushBlank })),
            cacheCondition: convertExpressionToStr(values?.cacheCondition),
            writeCondition: convertExpressionToStr(values?.writeCondition),
            readCondition: convertExpressionToStr(values?.readCondition),
        }

        if (type === 'edit') {
            payload.id = details?.id
            payload.ruleNo = details?.ruleNo || details?.configNo || ruleNo
            // 变更描述仅编辑场景携带
            if (values?.comment) payload.comment = values.comment
        }

        const res = await saveCacheConfig(payload)
        if (res.code === '0') {
            message.success('保存成功')
            goto('/tool/event-point-cache-config')
        } else {
            notification['error']({ message: '保存失败!!!', description: res.message, duration: 5, key: 'error' })
        }
    })

    return (
        <div>
            <ProForm
                form={form}
                formRef={formRef}
                {...layout}
                layout="horizontal"
                labelAlign="right"
                submitter={false}
                onFinish={submit}
                initialValues={{
                    ...details,
                    cacheCondition: { expr: '', conditions: [] },
                    writeCondition: { expr: '', conditions: [] },
                    readCondition: { expr: '', conditions: [] },
                }}>
                <Card title="基础信息">
                    <Row>
                        <Col span={24}>
                            <ProForm.Item label="接入点:" name="epNo" rules={[{ required: true, message: '请选择接入点' }]}>
                                <Select placeholder="请选择接入点" showSearch style={{ width: '100%' }} allowClear disabled={type === 'edit'}>
                                    {writeList?.map((v) => (
                                        <Select.Option key={v.key} value={v.code}>
                                            {v.desc}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </ProForm.Item>
                        </Col>

                        <Col span={24}>
                            <ProFormText
                                name="configName"
                                label="配置名称"
                                placeholder="仅支持数字、英文小写和下划线_，不超过64位"
                                disabled={type === 'edit'}
                                rules={[
                                    { required: true, message: '请输入配置名称' },
                                    { pattern: /^[a-z0-9_]{1,64}$/, message: '仅支持数字、英文小写和下划线_，不超过64位' },
                                ]}
                            />
                        </Col>

                        <Col span={24}>
                            <ProFormDigit name="priority" label="优先级" placeholder="请输入" rules={[{ required: true, message: '请输入' }]} />
                        </Col>

                        <Col span={24}>
                            <ProFormDigit name="ttl" label="缓存时间(秒)" placeholder="单位：秒" rules={[{ required: true, message: '请输入' }]} />
                        </Col>

                        <Col span={24}>
                            <ProForm.Item
                                label={<span>是否执行观察<Tooltip title="命中缓存是否执行观察规则"><QuestionCircleOutlined style={{ marginLeft: 4 }} /></Tooltip></span>}
                                name="executeAsyncEngine"
                                rules={[{ required: true, message: '请选择' }]}>
                                <Radio.Group>
                                    <Radio value={true}>是</Radio>
                                    <Radio value={false}>否</Radio>
                                </Radio.Group>
                            </ProForm.Item>
                        </Col>

                        <Col span={24}>
                            <ProFormTextArea label="备注信息:" name="remark" placeholder="请输入备注" rows={4} maxLength={256} />
                        </Col>
                    </Row>
                </Card>
                <Card title="缓存条件">
                    <ProForm.Item name="cacheCondition" {...formItemLayout}>
                        <Expression title="" name="cacheCondition" type={type} />
                    </ProForm.Item>
                </Card>

                <Card title="缓存主键">
                    <ProFormList
                        name="cacheKey"
                        label="主键列表"
                        copyIconProps={false}
                        creatorButtonProps={{ creatorButtonText: '添加Key', style: { width: '200px' }, disabled: type == 'view' }}>
                        <ProFormGroup key="group">
                            <ProFormText name="path" label="路径" placeholder="请填写作为缓存键的路径" rules={[{ required: true, message: '请输入' }]} />
                            <ProForm.Item label="为空仍推送" name="pushBlank" valuePropName="checked" style={{ marginRight: '20px' }}>
                                <Checkbox />
                            </ProForm.Item>
                        </ProFormGroup>
                    </ProFormList>
                </Card>

                <Card title="写缓存条件">
                    <ProForm.Item name="writeCondition" {...formItemLayout}>
                        <Expression title="" name="writeCondition" type={type} />
                    </ProForm.Item>
                </Card>
                <Card title="读缓存条件">
                    <ProForm.Item name="readCondition" {...formItemLayout}>
                        <Expression title="" name="readCondition" type={type} />
                    </ProForm.Item>
                </Card>

                {type == 'edit' && (
                    <Card title='变更描述' style={{ marginBottom: '20px' }}>
                        <ProForm.Item
                            name="comment"
                            label="变更描述"
                            rules={[{ required: true, message: '请输入变更描述' }]}
                            {...formItemLayout}
                        >
                            <TextArea placeholder="请输入变更描述" rows={4} maxLength={256} />
                        </ProForm.Item>
                    </Card>
                )}
                <div className="details_footer">
                    <Space size={'large'}>
                        <Button type="primary" htmlType="submit" id="btnSubmit">
                            保存
                        </Button>
                        <Button onClick={() => goto('/tool/event-point-cache-config')}>返回列表页</Button>
                    </Space>
                </div>
            </ProForm>
        </div>
    )
}

export default ViewDetail
