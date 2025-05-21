import React, { useState, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, Tooltip, Space, Spin, Tag, TreeSelect } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
// import { ModalCodeEditor } from '@/components/CodeEditor'
import { useAsyncEffect } from 'ahooks'
import styles from './EditAttrBute.module.scss'
import { ProFormDependency } from '@ant-design/pro-form'
import { queryAllAttributes, getHistoryAttributeRecommend, getDifyClassify } from '@/services/cp-manager'
import { isTeant, platform, platformEnum } from '@/utils'
import ProFormBeforeText from '@/components/ProFormBeforeText'
const FormItem = Form.Item
const { Option } = Select
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
const { TextArea } = Input
function CreateForm(props) {
  const {
    createModalVisible,
    setAttrVisible,
    demandFormValues,
    onSubmit,
    onCancel,
    attributeCategorySelect,
    attributeDataTypeSelect,
    attributeCategoryEnumTree,
    type,
    roles,
    attributeSourceEnum
  } = props
  const [demandForm] = Form.useForm()
  const [attributList, setAttributList] = useState([])
  const [attribuMap, setAttribuMap] = useState([])
  const [recommendLoading, setRecommendLoading] = useState(false)
  const [recommendResult, setRecommendResult] = useState(null)
  const [classificationRecommendLoading, setClassificationRecommendLoading] = useState(false)
  const [confidenceReason, setConfidenceReason] = useState(null)
  const [classificationRecommendations, setClassificationRecommendations] = useState(null)

  useEffect(() => {
    demandForm.setFieldsValue({
      ...demandFormValues
    })
  }, [demandFormValues, demandForm])

  const handleAttributeRecommend = async () => {
    try {
      setRecommendLoading(true)
      setRecommendResult(null)
      const values = await demandForm.validateFields();
      const { name, code } = values
      const res = await getHistoryAttributeRecommend({
        name: name?.trim(),
        code: code?.trim(),
      })
      setRecommendResult(res?.body?.recommendResult || [])
    } finally {
      setRecommendLoading(false)
    }
  }

  const handleClassificationRecommend = async () => {
    try {
      setClassificationRecommendLoading(true)
      setClassificationRecommendations(null)
      setConfidenceReason(null)

      const values = await demandForm.validateFields()
      const { name, code, remark, source } = values

      const res = await getDifyClassify({
        name: name?.trim(),
        code: code?.trim(),
        remark,
        source
      })

      const standardResult = res?.body?.standardResult || {}
      const {
        firstClass = '',
        secondClass = '',
        thirdClass = '',
        confidenceReason = ''
      } = standardResult

      const classificationPath = [firstClass, secondClass, thirdClass]
        .filter(c => c?.trim()) // 过滤空分类
        .join('/')

      // 设置状态
      setClassificationRecommendations(classificationPath)
      setConfidenceReason(confidenceReason)

    } finally {
      setClassificationRecommendLoading(false)
    }
  }

  /**
   * 提交
   */
  const submit = async () => {
    const fieldsValue = await demandForm.validateFields()
    const { code } = fieldsValue
    let formatValue = {}
    formatValue.code = code?.trim()
    await onSubmit({
      ...demandFormValues,
      ...fieldsValue,
      ...formatValue,
    })
  }


  useAsyncEffect(async () => {
    if (createModalVisible) {
      const { body } = await queryAllAttributes({})
      setAttribuMap(
        (body || []).reduce((pre, item) => {
          pre[item.key] = `${item.key} 丨 ${item.value}`
          return pre
        }, {})
      )
      setAttributList(
        (body || []).map((d) => ({
          value: d.key,
          label: `${d.key} 丨 ${d.value}`,
          // label: d.name,
          disabled: d?.extra?.attributeType !== 'Single',
        }))
      )
    }
  }, [createModalVisible])

  const renderContent = () => {
    return (
      <>
        <Form
          name="demandForm"
          form={demandForm}
          preserve={false}
          {...formLayout}
        >
          <ProFormBeforeText
            name="code"
            label="属性名称"
            rules={[{ required: true, message: '请输入属性名称！' }]}
            disabled={type === 'view' || type === 'edit'}
            placeholder="请输入属性名称"
          >
          </ProFormBeforeText>
          <FormItem name="name" label="属性描述" rules={[{ required: true, message: '请输入属性描述！' }]}>
            <Input placeholder="请输入属性描述" disabled={type === 'view'}></Input>
          </FormItem>

          <FormItem
            name="dataType"
            label="数据类型"
            rules={[{ required: true, message: '请选择数据类型！' }]}>
            <Select
              allowClear
              placeholder="请选择数据类型"
              disabled={type === 'view' || type === 'edit'}>
              {attributeDataTypeSelect?.map((item) => (
                <Option value={item.key} key={item.key}>
                  {item.value}
                </Option>
              ))}
            </Select>
          </FormItem>
          <FormItem
            label="数据来源"
            name="source"
            rules={[{ required: true, message: '请选择数据来源！' }]}>
            <TreeSelect
              placeholder="请选择数据来源"
              disabled={type === 'view'}
              treeData={attributeSourceEnum}
              treeDefaultExpandAll
              fieldNames={{
                label: 'title',
                value: 'value',
                children: 'children',
              }}
              treeNodeFilterProp='title'
              showSearch
              allowClear
            />
          </FormItem>
          <FormItem
            label="属性分类"
            name="categoryCode"
            rules={[{ required: true, message: '请选择属性分类！' }]}>
            <TreeSelect
              placeholder="请选择属性分类"
              disabled={type === 'view'}
              treeData={attributeCategoryEnumTree}
              treeDefaultExpandAll
              fieldNames={{
                label: 'title',
                value: 'value',
                children: 'children',
              }}
              treeNodeFilterProp='title'
              showSearch
              allowClear
            />
          </FormItem>
          <FormItem
            label="模型推荐分类"
          >
          </FormItem>
          <FormItem
            name="defaultValue"
            label="缺省默认"
            rules={[{ required: false, message: '请输入缺省默认！' }]}>
            <Input placeholder="请输入缺省默认" disabled={type === 'view'}></Input>
          </FormItem>
          <FormItem name="remark" label="属性备注">
            <Input placeholder="请输入属性备注" disabled={type === 'view'}></Input>
          </FormItem>
          {/* <FormItem label="深度思考">
            <div >
              {loading ? (
                <div style={{ textAlign: 'center' }}>
                  <Spin tip="正在深度思考中..." />
                </div>
              ) : thinkString ? (
                <div>
                  {thinkString}
                </div>
              ) : (
                <div style={{ color: '#999' }}>点击属性推荐获取复用字段</div>
              )}
            </div>
          </FormItem> */}
          {recommendResult &&
            <FormItem label="推荐复用字段">
              {recommendResult?.length > 0 ? (
                recommendResult.map(item => (
                  <Tag
                    key={item.code}
                    style={{
                      borderRadius: 8,
                      padding: '6px 12px',
                      border: '1px solid #d9d9d9',
                      backgroundColor: '#fafafa'
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#666' }}>{item.code}</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                  </Tag>
                ))
              ) : (
                <div>无</div>
              )}
            </FormItem>
          }
        </Form >
      </>
    )
  }
  const renderFooter = () => {
    if (type === 'view') {
      return null
    }
    return (
      <>
        <Button
          type="primary"
          onClick={handleAttributeRecommend}
          loading={recommendLoading}
          style={{ marginLeft: 8 }}
        >
          属性推荐
        </Button>
        {recommendResult && <Button
          type="primary"
          onClick={handleClassificationRecommend}
          loading={classificationRecommendLoading}
          style={{ marginLeft: 8 }}
        >
          不符合需求,继续新建
        </Button>}
        <Button type="primary" onClick={submit}>
          保存
        </Button>
        <Button
          onClick={() => {
            onCancel()
          }}>
          关闭
        </Button>
      </>
    )
  }
  return (
    <>
      <Modal
        // forceRender
        centered={true}
        width={1200}
        bodyStyle={{ padding: '32px 20px' }}
        destroyOnClose={true}
        maskClosable={false}
        open={createModalVisible}
        wrapClassName={styles.createModal}
        title={'属性字典'}
        onCancel={() => {
          onCancel()
        }}
        footer={renderFooter()}>
        {renderContent()}
      </Modal>
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeCategorySelect, attributeDataTypeSelect },
  } = state.common
  return {
    attributeCategorySelect,
    attributeDataTypeSelect,
  }
}
export default connect(mapStateToProps)(CreateForm)
