import React, { useState, useEffect } from 'react'
import { Form, Button, Modal, Input, Select, Tooltip, Space, Spin, Tag, TreeSelect, Popover } from 'antd'
import { ExclamationCircleOutlined, RedoOutlined } from '@ant-design/icons'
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
  const [showSaveButton, setShowSaveButton] = useState(false)

  const convertPathToObject = (path) => {
    const levels = (path || '').split('/')
    return {
      firstLevel: levels[0] || '',
      secondLevel: levels[1] || '',
      thirdLevel: levels[2] || ''
    }
  }

  useEffect(() => {
    if (createModalVisible && (type === 'edit' || type === 'view')) {
      // 同步设置表单值
      demandForm.setFieldsValue({ ...demandFormValues });

      // 使用setTimeout等待渲染周期
      const timer = setTimeout(() => {
        handleClassificationRecommend();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [demandFormValues, createModalVisible, type]);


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
        // source: convertPathToObject(source)
      })

      const standardResult = res?.body?.standardResult || {}
      const {
        firstClass = '',
        secondClass = '',
        thirdClass = '',
        confidenceReason = ''
      } = standardResult

      const chinesePath = [firstClass, secondClass, thirdClass]
        .filter(c => c?.trim())
        .join('/')

      // 从本地分类树查找英文路径
      const englishPath = findEnglishPath(chinesePath, attributeCategoryEnumTree) || ''
      // 设置状态
      setClassificationRecommendations({
        chinesePath,
        englishPath
      })
      setConfidenceReason(confidenceReason)
      setShowSaveButton(true)
    } finally {
      setClassificationRecommendLoading(false)
    }
  }

  const findEnglishPath = (chinesePath, treeData) => {
    const pathSegments = chinesePath.split('/')
    let currentNodes = treeData
    let englishPath = []

    for (const segment of pathSegments) {
      const foundNode = currentNodes.find(
        node => node.title === segment
      )
      if (!foundNode) break
      englishPath.push(foundNode.value)
      currentNodes = foundNode.children || []
    }

    return englishPath.join('/')
  }

  /**
   * 提交
   */
  const submit = async () => {
    try {
      const fieldsValue = await demandForm.validateFields();

      // 获取手动输入和模型推荐的分类路径
      const manualPath = fieldsValue.manualInputMultiLevel;
      const modelPath = classificationRecommendations?.englishPath;

      // 比较分类路径是否一致
      if (manualPath !== modelPath) {
        Modal.confirm({
          title: '提示',
          centered: true,
          width: 600,
          content: (
            <div>
              <p style={{ color: '#ff4d4f' }}>检测到模型识别分类与人工填写分类不一致，将创建审批流</p>
              <p>手动选择分类路径: {manualPath || '未选择'}</p>
              <p>模型推荐分类路径: {modelPath || '无推荐'}</p>

            </div>
          ),
          okText: '确认保存',
          cancelText: '取消',
          onOk: async () => {
            await performSubmit(fieldsValue);
          }
        });
      } else {
        await performSubmit(fieldsValue);
      }
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 新增独立提交方法
  const performSubmit = async (fieldsValue) => {
    const formatValue = {
      code: fieldsValue.code?.trim(),
      manualInputMultiLevel: convertPathToObject(fieldsValue.manualInputMultiLevel),
      modelOutputMultiLevel: convertPathToObject(classificationRecommendations?.englishPath),
      source: convertPathToObject(fieldsValue.source)
    };

    await onSubmit({
      ...demandFormValues,
      ...fieldsValue,
      ...formatValue,
    });
  };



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
            name="manualInputMultiLevel"

          >
            <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
              {/* 属性分类 */}
              <div style={{ flex: 2 }}>
                <FormItem
                  name="manualInputMultiLevel"
                  rules={[{ required: true, message: '请选择属性分类！' }]}
                  noStyle
                >
                  <TreeSelect
                    style={{ width: '100%' }}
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
              </div>

              {/* 模型推荐分类 */}

              <div style={{ flex: 1, height: '32px', display: 'flex', alignItems: 'center' }}>
                <Space>
                  <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>模型推荐分类:</div>
                  {classificationRecommendations && (
                    <>
                      {classificationRecommendations.chinesePath ? <span
                        style={{ cursor: 'pointer', fontSize: 14 }}
                        onClick={() => {
                          if (classificationRecommendations.englishPath) {
                            demandForm.setFieldsValue({
                              manualInputMultiLevel: classificationRecommendations.englishPath
                            })
                          }
                        }}
                      >
                        {classificationRecommendations.chinesePath}
                      </span> : '无'
                      }
                      {confidenceReason && (
                        <Popover
                          content={
                            <div style={{
                              maxWidth: 400,
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word'
                            }}>
                              {confidenceReason}
                            </div>
                          }
                          title="置信理由"
                          overlayStyle={{ maxWidth: 500 }}
                        >
                          <ExclamationCircleOutlined
                            style={{
                              cursor: 'pointer',
                              marginLeft: 8,
                              color: 'rgba(0,0,0,0.45)'
                            }}
                          />
                        </Popover>
                      )}
                    </>
                  )}
                  {/* 新增刷新按钮 */}
                  <Tooltip title={classificationRecommendLoading && '模型思考中'}>
                    <RedoOutlined
                      onClick={() => {
                        if (!classificationRecommendLoading) {
                          handleClassificationRecommend()
                        }
                      }}
                      style={{
                        cursor: 'pointer',
                        color: classificationRecommendLoading ? '#ccc' : '#1890ff',
                        marginLeft: 8
                      }}
                      spin={classificationRecommendLoading}
                    />
                  </Tooltip>
                </Space>
              </div>
            </div>
          </FormItem>
          <FormItem name="remark" label="属性备注">
            <Input placeholder="请输入属性备注" disabled={type === 'view'}></Input>
          </FormItem>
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
        {recommendResult && !showSaveButton && <Button
          type="primary"
          onClick={handleClassificationRecommend}
          loading={classificationRecommendLoading}
          style={{ marginLeft: 8 }}
        >
          不符合需求,继续新建
        </Button>}
        <Button
          type="primary"
          onClick={submit}
          disabled={!classificationRecommendations || classificationRecommendLoading}>
          保存
        </Button>
        {/* <Button
          onClick={() => {
            onCancel()
          }}>
          关闭
        </Button> */}
      </>
    )
  }
  const handleCancel = () => {
    // 重置表单
    demandForm.resetFields();
    // 清空所有推荐相关状态
    setRecommendResult(null);
    setClassificationRecommendations(null);
    setConfidenceReason(null);
    // 重置加载状态
    setRecommendLoading(false);
    setClassificationRecommendLoading(false);
    // 隐藏保存按钮
    setShowSaveButton(false);
    // 关闭弹窗
    onCancel();
  };

  return (
    <>
      <Modal
        // forceRender
        centered={true}
        width={1600}
        bodyStyle={{ padding: '32px 20px' }}
        destroyOnClose={true}
        maskClosable={false}
        open={createModalVisible}
        wrapClassName={styles.createModal}
        title={
          type === 'add' ? '属性字典-新增' :
            type === 'edit' ? '属性字典-编辑' :
              type === 'view' ? '属性字典-查看' :
                '属性字典'
        }
        onCancel={handleCancel}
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
