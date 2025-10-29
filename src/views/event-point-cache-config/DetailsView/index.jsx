import { Expression } from '@/components'
import CommonHistoryList from '@/components/CommonHistoryList'
import { getCacheConfigDetail } from '@/services/event-point-cache-config'
import { convertStrToExpression } from '@/utils/expression'
import ProForm, { ProFormDigit, ProFormGroup, ProFormList, ProFormText, ProFormTextArea } from '@ant-design/pro-form'
import { useAsyncEffect } from 'ahooks'
import { Button, Card, Checkbox, Col, Radio, Row, Space, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { isCanOption } from '@/components/AuthWrapper'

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

const ViewDetails = ({ query }) => {
    const navigate = useNavigate()
    const formRef = useRef()

    const { ruleNo, ruleVersion } = query
    const [details, setDetails] = useState({})
    const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite || {})
    const { writeList = [] } = eventPointWrite
    const roles = useSelector(({ common }) => common?.userInfo?.roles || [])

    useAsyncEffect(async () => {
        const { body } = await getCacheConfigDetail({
            configNo: ruleNo,
            ruleVersion,
        })

        setDetails(body)
        const cacheCondition = convertStrToExpression(body?.cacheCondition)
        const writeCondition = convertStrToExpression(body?.writeCondition)
        const readCondition = convertStrToExpression(body?.readCondition)
        formRef.current?.setFieldsValue({
            ...body,
            cacheCondition,
            cacheCondition_expr: cacheCondition?.expr,
            cacheCondition_condition: cacheCondition?.conditions,
            writeCondition,
            writeCondition_expr: writeCondition?.expr,
            writeCondition_condition: writeCondition?.conditions,
            readCondition,
            readCondition_expr: readCondition?.expr,
            readCondition_condition: readCondition?.conditions,
            cacheKey: body?.cacheKey?.map((v) => ({ ...v })) || [],
        })
    }, [])

    return (
        <div className="con-bg">
            <ProForm formRef={formRef} {...layout} layout="horizontal" labelAlign="right" submitter={false} initialValues={{ ...details }} readonly>
                <Card title="基础信息">
                    <Row>
                        <Col span={24}>
                            <ProForm.Item label="接入点:" name="epNo">
                                <span>
                                    {(writeList || []).find((v) => v.code === details?.epNo)?.desc || details?.epNo}
                                </span>
                            </ProForm.Item>
                        </Col>

                        <Col span={24}>
                            <ProFormText
                                name="configName"
                                label="配置名称"
                                placeholder="仅支持数字、英文小写和下划线_，不超过64位"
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
                            <ProForm.Item label={<span>是否执行观察<Tooltip title="命中缓存是否执行观察规则"><QuestionCircleOutlined style={{ marginLeft: 4 }} /></Tooltip></span>} name="executeAsyncEngine" rules={[{ required: true, message: '请选择' }]}>
                                <Radio.Group disabled>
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
                        <Expression title="" name="cacheCondition" type={'view'} layout={formItemLayout} />
                    </ProForm.Item>
                </Card>

                <Card title="缓存主键">
                    <ProFormList
                        name="cacheKey"
                        label="主键列表"
                        copyIconProps={false}
                        deleteIconProps={false}
                        creatorButtonProps={{ creatorButtonText: '添加Key', style: { width: '200px' }, disabled: true }}>
                        <ProFormGroup key="group">
                            <ProFormText name="path" label="路径" placeholder="请填写作为缓存键的路径" rules={[{ required: true, message: '请输入' }]} />
                            <ProForm.Item label="为空仍推送" name="pushBlank" valuePropName="checked" style={{ marginRight: '20px' }}>
                                <Checkbox disabled />
                            </ProForm.Item>
                        </ProFormGroup>
                    </ProFormList>
                </Card>

                <Card title="写缓存条件">
                    <ProForm.Item name="writeCondition" {...formItemLayout}>
                        <Expression title="" name="writeCondition" type={'view'} layout={formItemLayout} />
                    </ProForm.Item>
                </Card>
                <Card title="读缓存条件">
                    <ProForm.Item name="readCondition" {...formItemLayout}>
                        <Expression title="" name="readCondition" type={'view'} layout={formItemLayout} />
                    </ProForm.Item>
                </Card>
            </ProForm>
            <CommonHistoryList
                historyType="EVENT_POINT_CACHE_CONFIG"
                ruleNo={details?.ruleNo}
                editAuth={isCanOption(roles, ['cache_config: edit', 'B00000335'])}
                title="版本信息"
            />
            <div className="details_footer">
                <Space size={'large'}>
                    <Button type="primary" onClick={() => navigate('/tool/event-point-cache-config')}>
                        返回列表页
                    </Button>
                </Space>
            </div>
        </div>
    )
}

export default ViewDetails
