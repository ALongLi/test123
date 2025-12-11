/*
 * 决策分管理 - 编辑/新建视图 占位
 */
import React, { useRef, useState, useMemo, useEffect } from 'react'
import { Button, Card, Form, Input, Select, message, Tooltip, Space } from 'antd'
import { EditableProTable } from '@ant-design/pro-table'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { riskLevelSave } from '@/services/strategy-manage'
import { useSelector } from 'react-redux'
import { getNewEnumMap } from '@/utils'
import AuthWrapper from '@/components/AuthWrapper'

const { TextArea } = Input
const { Option } = Select

export default function Details(props) {
    const { details = {}, goto, type } = props
    const [form] = Form.useForm()
    const [formTable] = Form.useForm()
    const editorFormRefTP = useRef()
    const [editableKeys, setEditableKeys] = useState([])
    const [dataSourceDes, setDataSourceDes] = useState(
        (details?.descriptions || []).map((d, i) => ({ ...d, id: `00${i + 1}` }))
    )
    const [saving, setSaving] = useState(false)
    const eventPointSelect = useSelector(({ common }) => common?.eventPointRead)
    const eventPointSelectEnum = getNewEnumMap(eventPointSelect?.readList)
    // 当父组件传入的 details 更新时，同步更新表单与表格数据
    useEffect(() => {
        const mapped = (details?.descriptions || []).map((d, i) => ({ ...d, id: `00${i + 1}` }))
        setDataSourceDes(mapped)
        form.setFieldsValue({ ...details, descriptions: mapped })
    }, [details])

    const columnsDesicion = [
        {
            title: '优先级(拖动编辑)',
            dataIndex: 'priority',
            width: 80,
            editable: false,
            render: (dom, entity, index) => index + 1,
        },
        {
            title: '决策分',
            dataIndex: 'levelRange',
            formItemProps: {
                rules: [
                    { required: true, message: '此项为必填项;请输入决策分，例如90、[0,100)、[100,200)' }
                ]
            },
            fieldProps: { placeholder: '[200,+)、100' },
        },
        {
            title: '决策结果名称',
            dataIndex: 'code',
            formItemProps: {
                rules: [
                    {
                        required: true,
                        message: '此项为必填项;请输入决策结果名称,例如：pass、reject、valid',
                    },
                ],
            },
            fieldProps: { placeholder: 'pass、reject、valid' },
        },
        {
            title: '决策结果描述',
            dataIndex: 'name',
            formItemProps: { rules: [{ required: true, message: '此项为必填项;请输入决策结果描述，例如通过、拒绝' }] },
            fieldProps: { placeholder: '通过、拒绝' },
        },
        {
            title: '操作',
            valueType: 'option',
            render: (text, record, _, action) => {
                const disabled = !!record?.using && type === 'edit'
                const disabledStyle = disabled ? { color: '#999', cursor: 'not-allowed' } : {}
                const tip = disabled ? '该分值区间已在使用，无法修改' : ''
                return [
                    <Tooltip key="editable-tip" title={tip}>
                        <a
                            key="editable"
                            style={disabledStyle}
                            onClick={
                                disabled
                                    ? undefined
                                    : () => action?.startEditable?.(record.id)
                            }
                        >
                            编辑
                        </a>
                    </Tooltip>,
                    <Tooltip key="delete-tip" title={tip}>
                        <a
                            key="delete"
                            style={disabledStyle}
                            onClick={
                                disabled
                                    ? undefined
                                    : () => {
                                        const newData = dataSourceDes.filter((item) => item.id !== record.id)
                                        setDataSourceDes(newData)
                                        form.setFieldsValue({ descriptions: newData })
                                    }
                            }
                        >
                            删除
                        </a>
                    </Tooltip>,
                ]
            },
        },
    ]

    const handleSubmit = async () => {
        try {
            const fieldsValue = await form.validateFields()
            await formTable.validateFields()
            const normalizedDescriptions = (dataSourceDes || []).map((item, index) => {
                const itemCopy = { ...item }
                delete itemCopy.id
                const sanitizedLevelRange =
                    typeof itemCopy.levelRange === 'string'
                        ? itemCopy.levelRange.replace(/\s+/g, '')
                        : itemCopy.levelRange
                return { ...itemCopy, levelRange: sanitizedLevelRange, priority: index + 1 }
            })
            const payload = {
                ...fieldsValue,
                descriptions: normalizedDescriptions,
            }
            if (type === 'edit') {
                if (details?.id) {
                    payload.id = details.id
                }
                if (details?.ruleNo) {
                    payload.ruleNo = details?.ruleNo
                }
                // 附带变更描述
                if (fieldsValue?.comment) {
                    payload.comment = fieldsValue.comment
                }
            }
            setSaving(true)
            const res = await riskLevelSave(payload)
            if (res?.code === '0') {
                message.success('保存成功')
                goto && goto('/strategy-manage/decision-point')
            } else {
                message.error(res?.message || '保存失败')
            }
        } catch (e) {
            if (e?.errorFields) return
            message.error('保存异常')
        } finally {
            setSaving(false)
        }
    }

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 1 },
        })
    )

    const Row = useMemo(() => {
        return (props) => {
            const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
                id: props['data-row-key'],
            })
            const style = {
                ...props.style,
                transform: CSS.Transform.toString(transform),
                transition,
                cursor: 'move',
                ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
            }
            return <tr {...props} ref={setNodeRef} style={style} {...attributes} {...listeners} />
        }
    }, [])

    const onDragEnd = ({ active, over }) => {
        if (active.id !== over?.id) {
            setDataSourceDes((prev) => {
                const activeIndex = prev.findIndex((i) => i.id === active.id)
                const overIndex = prev.findIndex((i) => i.id === over?.id)
                const newData = arrayMove(prev, activeIndex, overIndex)
                form.setFieldsValue({ descriptions: newData })
                return newData
            })
        }
    }

    return (
        <div className="con-bg">
            <Form form={form} initialValues={{ ...details, descriptions: dataSourceDes }} layout="vertical">
                <Card variant="borderless" title="基础信息" style={{ marginBottom: 16 }}>
                    <Form.Item name="epNos" label="接入点">
                        <Select mode="multiple" allowClear showSearch placeholder="请选择接入点，不选择则为所有接入点默认配置" disabled={type === 'edit'}>
                            {Object.keys(eventPointSelectEnum || {}).map((v) => (
                                <Option key={v} value={v}>
                                    {eventPointSelectEnum[v]?.text || v}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="remark" label="备注">
                        <TextArea placeholder="请输入备注" rows={4} maxLength={256} />
                    </Form.Item>
                </Card>
                <Card variant="borderless" title="分数说明">
                    <Form.Item name="descriptions" label={false}>
                        <DndContext sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
                            <SortableContext items={dataSourceDes.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                                <EditableProTable
                                    rowKey="id"
                                    editableFormRef={editorFormRefTP}
                                    value={dataSourceDes}
                                    onChange={(val) => {
                                        setDataSourceDes(val)
                                    }}
                                    recordCreatorProps={{
                                        position: 'bottom',
                                        newRecordType: 'dataSource',
                                        record: () => ({ id: `0${Date.now()}` }),
                                        creatorButtonText: '新增分数说明项',
                                    }}
                                    columns={columnsDesicion}
                                    editable={{
                                        type: 'multiple',
                                        form: formTable,
                                        editableKeys,
                                        onChange: setEditableKeys,
                                        actionRender: (row, config, defaultDom) => [defaultDom.delete || defaultDom.cancel],
                                    }}
                                    controlled
                                    bordered
                                    components={{
                                        body: { row: Row },
                                    }}
                                />
                            </SortableContext>
                        </DndContext>
                    </Form.Item>
                </Card>
                {type === 'edit' && (
                    <Card variant="borderless">
                        <Form.Item
                            name="comment"
                            label="变更描述"
                            rules={[{ required: true, message: '请输入变更描述' }]}
                        >
                            <TextArea placeholder="请输入变更描述" rows={4} maxLength={256} />
                        </Form.Item>
                    </Card>
                )}
                <div className="details_footer">
                    <div className="details_footer_left"></div>
                    <Space size={'large'}>
                        <Button
                            onClick={() => {
                                goto && goto('/strategy-manage/decision-point')
                            }}
                        >
                            返回列表页
                        </Button>
                        <AuthWrapper auth={['risk_level:edit', 'B00000062']}>
                            <Button type="primary" onClick={handleSubmit} loading={saving}>
                                保存
                            </Button>
                        </AuthWrapper>
                    </Space>
                </div>
            </Form>
        </div>

    )
}