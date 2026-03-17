import React, { useEffect, useState } from 'react'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Form, Input, Select,Modal } from 'antd'
import { generateUUID, generateNoPrefix } from '@/utils'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'
import { createFeiShuGroup, queryFeiShuGroupList } from '@/services/fact-monitor/definition'
import styles from './index.module.scss'

const FormItem = Form.Item

/** 单条告警默认值 */
const defaultAlertItem = () => ({
    alertConditions: [{ id: generateNoPrefix(), type: 'GTE_VALUE', nparam: "", xparam: "" }],
    emails: null,
    mobiles: null,
    chatGroups: [],
    tpGroups: null,
    level: "4",
    accounts: [],
    owner: '',
    frequency: 'ONE_HOUR',
    timeRange: [],
})

function Alert(props) {
    const { name } = props
    const [enumData, setEnumData] = useState({})
    const [fsModalOpen, setFsModalOpen] = useState(false)
    const [fsForm] = Form.useForm()

    useEffect(() => {
        ; (async () => {
            const monitorEnum = await getMonitorEnum()
            const enums = monitorEnum?.body || {}
            const groupRes = await queryFeiShuGroupList()
            const feishuGroups = (groupRes?.body || []).map((g) => ({
                value: g.groupId,
                label: g.groupName,
            }))
            setEnumData({ ...enums, allFSGroup: feishuGroups })
        })()
    }, [])

    const userSearch = (inputValue, option) => {
        const val = option?.value ?? ''
        const label = option?.label ?? ''
        return String(val).indexOf(inputValue) > -1 || String(label).indexOf(inputValue) > -1
    }

    return (
        <>
            <Form.List name={name}>
                {(fields, { add, remove }) => (
                    <div className={styles.alertWrap}>
                        {fields.map((field) => (
                            <div key={field.key} className={styles.alertBlock}>
                                {/* 条件 */}
                                <div className={styles.sectionRow}>
                                    <div className={styles.sectionLabel}>条件：</div>
                                    <div className={styles.sectionContent}>
                                        <Form.List name={[field.name, 'alertConditions']}>
                                            {(condFields, { add: addCond, remove: removeCond }) => (
                                                <>
                                                    {condFields.map((condField, containerIndex) => (
                                                        <div key={condField.key} className={styles.conditionRow}>
                                                            <Input disabled className={styles.typeLabel} value="类型" />
                                                            <FormItem name={[condField.name, 'type']} className={styles.conditionFormItem}>
                                                                <Select placeholder="类型" options={enumData.alertConditionType} className={styles.conditionSelect} />
                                                            </FormItem>
                                                            <FormItem name={[condField.name, 'nparam']} className={styles.conditionFormItem}>
                                                                <Input addonBefore="N" placeholder="N" className={styles.conditionInput} />
                                                            </FormItem>
                                                            <FormItem name={[condField.name, 'xparam']} className={styles.conditionFormItem}>
                                                                <Input addonBefore="X" placeholder="X" className={styles.conditionInput} />
                                                            </FormItem>
                                                            <div className={styles.conditionActions}>
                                                                <Button type="text" size="small" className={styles.btnCircle} icon={<PlusOutlined />} onClick={() => addCond({ id: generateNoPrefix(), type: 'GTE_VALUE', nparam: "", xparam: "" }, containerIndex + 1)} />
                                                                <Button type="text" danger size="small" className={styles.btnCircle} icon={<MinusCircleOutlined />} onClick={() => removeCond(containerIndex)} />
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <Button type="dashed" size="small" onClick={() => addCond({ id: generateNoPrefix(), type: 'GTE_VALUE', nparam: "", xparam: "" })} icon={<PlusOutlined />} className={styles.addConditionBtn}>
                                                        新增条件
                                                    </Button>
                                                </>
                                            )}
                                        </Form.List>
                                    </div>
                                </div>

                                {/* 报警 */}
                                <div className={styles.sectionRow}>
                                    <div className={styles.sectionLabel}>报警：</div>
                                    <div className={styles.sectionContent}>
                                        <FormItem label="Owner：" name={[field.name, 'owner']} className={styles.formRow} labelCol={{ style: { width: 80, textAlign: 'left' } }} wrapperCol={{ style: { flex: 1 } }}>
                                            <Select showSearch filterOption={userSearch} options={enumData.allUser} allowClear placeholder="请选择" />
                                        </FormItem>
                                        <FormItem label="通知：" name={[field.name, 'accounts']} className={styles.formRow} labelCol={{ style: { width: 80, textAlign: 'left' } }} wrapperCol={{ style: { flex: 1 } }}>
                                            <Select showSearch filterOption={userSearch} mode="multiple" options={enumData.allUser} placeholder="请选择" />
                                        </FormItem>
                                        <div className={styles.formRowWithBtn}>
                                            <FormItem label="群通知：" name={[field.name, 'chatGroups']} style={{ marginBottom: 16 }} labelCol={{ style: { width: 80, textAlign: 'left' } }} wrapperCol={{ style: { flex: 1, minWidth: 0 } }}>
                                                <Select mode="multiple" options={enumData.allFSGroup} placeholder="请选择" style={{ width: 200 }} />
                                            </FormItem>
                                            <Button type="primary"    onClick={() => setFsModalOpen(true)}>
                                                新建群聊
                                            </Button>
                                        </div>
                                        <FormItem label="告警等级：" name={[field.name, 'level']} className={styles.formRow} labelCol={{ style: { width: 80 } }} wrapperCol={{ style: { flex: 1 } }}>
                                            <Select options={enumData?.alertLevel} placeholder="请选择" />
                                        </FormItem>
                                        <FormItem label="通知频率：" name={[field.name, 'frequency']} className={styles.formRow} labelCol={{ style: { width: 80 } }} wrapperCol={{ style: { flex: 1 } }}>
                                            <Select options={enumData.alertFrequency} placeholder="请选择" />
                                        </FormItem>
                                        <FormItem label="通知时段：" name={[field.name, 'timeRange']} className={styles.formRow} labelCol={{ style: { width: 80 } }} wrapperCol={{ style: { flex: 1 } }}>
                                            <Select mode="multiple" options={enumData.alertTimeRange} placeholder="请选择" />
                                        </FormItem>
                                        {/* <Button type="link" danger size="small" onClick={() => remove(field.name)} className={styles.removeBlockBtn}>
                    删除本组告警
                  </Button> */}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {/* <Button type="dashed" onClick={() => add(defaultAlertItem())} block icon={<PlusOutlined />} className={styles.addAlertBtn}>
            新增报警
          </Button> */}
                    </div>
                )}
            </Form.List>
            <Modal
                title="新建飞书群聊"
                open={fsModalOpen}
                onCancel={() => setFsModalOpen(false)}
                onOk={async () => {
                    const values = await fsForm.validateFields()
                    const res = await createFeiShuGroup({ groupId: values.groupId, groupName: values.groupName })
                    if (res?.code === '0') {
                        const refresh = await queryFeiShuGroupList()
                        const feishuGroups = (refresh?.body || []).map((g) => ({ value: g.groupId, label: g.groupName }))
                        enumData.allFSGroup = feishuGroups
                        setFsModalOpen(false)
                        fsForm.resetFields()
                    }
                }}
            >
                <Form form={fsForm} layout="vertical">
                    <Form.Item name="groupId" label="群ID" rules={[{ required: true, message: '请输入群ID' }]}>
                        <Input placeholder="请输入群ID" />
                    </Form.Item>
                    <Form.Item name="groupName" label="群名称" rules={[{ required: true, message: '请输入群名称' }]}>
                        <Input placeholder="请输入群名称" />
                    </Form.Item>
                </Form>
            </Modal>
        </>
    )
}

export default Alert