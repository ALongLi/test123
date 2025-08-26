import React, { useEffect, useState } from 'react'
import { ProForm, ProFormText, ProFormTextArea, ProFormSelect } from '@ant-design/pro-form'
import { Button, Card, Space, message } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'

const Details = ({ goto }) => {
    const internalNavigate = useNavigate()
    const navigate = goto || internalNavigate
    const [searchParams] = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [initialValues, setInitialValues] = useState({})

    const id = searchParams.get('id')
    const isEdit = !!id

    const fetchDetail = async () => {
        if (!id) return
        setLoading(true)
        try {
            setInitialValues({ labelName: '', labelType: '', description: '' })
        } catch (e) {
            message.error('获取详情失败')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setLoading(true)
        try {
            message.success(isEdit ? '更新成功' : '创建成功')
            navigate('/cp-manager/risk-label')
        } catch (e) {
            message.error(isEdit ? '更新失败' : '创建失败')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDetail()
    }, [id])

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
                    initialValues={initialValues}
                    onFinish={handleSave}
                    loading={loading}
                    submitter={{
                        searchConfig: { submitText: isEdit ? '更新' : '保存' },
                        resetButtonProps: false,
                    }}
                >
                    <ProFormText name="labelName" label="标签名称" placeholder="请输入标签名称" rules={[{ required: true, message: '请输入标签名称' }]} />
                    <ProFormSelect name="labelType" label="标签类型" placeholder="请选择标签类型" options={[{ label: '风险类型1', value: 'type1' }, { label: '风险类型2', value: 'type2' }]} rules={[{ required: true, message: '请选择标签类型' }]} />
                    <ProFormTextArea name="description" label="描述" placeholder="请输入描述" fieldProps={{ rows: 4 }} />
                </ProForm>
            </Card>
        </div>
    )
}

export default Details 