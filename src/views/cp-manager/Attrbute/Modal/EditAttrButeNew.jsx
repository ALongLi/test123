import React, { useState, useEffect, useRef } from 'react'
import {
  Form,
  Button,
  Modal,
  Input,
  Select,
  Tooltip,
  Space,
  Spin,
  Tag,
  TreeSelect,
  Popover,
  message,
} from 'antd'
import { ExclamationCircleOutlined, RedoOutlined } from '@ant-design/icons'
import { connect } from 'react-redux'
// import { ModalCodeEditor } from '@/components/CodeEditor'
import styles from './EditAttrBute.module.scss'
import {
  getHistoryAttributeRecommend,
  getDifyClassify,
  getAttributeByCode,
  saveDiffLog,
  remarkEnhance,
} from '@/services/cp-manager'
import ProFormBeforeText from '@/components/ProFormBeforeText'
import { ProFormDependency } from '@ant-design/pro-form'
import AttrFeatTreeSelect from '@/components/AttrFeatTreeSelect'

const FormItem = Form.Item
const { Option } = Select
const formLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 18 },
}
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
    attributeSourceEnum,
  } = props
  const [demandForm] = Form.useForm()
  const [recommendLoading, setRecommendLoading] = useState(false)
  const [recommendResult, setRecommendResult] = useState(null)
  const [classificationRecommendLoading, setClassificationRecommendLoading] = useState(false)
  const [confidenceReason, setConfidenceReason] = useState(null)
  const [classificationRecommendations, setClassificationRecommendations] = useState(null)
  const [showWarningModal, setShowWarningModal] = useState(false)
  const [pendingSubmitValues, setPendingSubmitValues] = useState(null)
  const [popoverData, setPopoverData] = useState({})
  const attributeAbortControllerRef = useRef()
  const classificationAbortControllerRef = useRef()
  const classificationRecommendPathRef = useRef('')
  const [enhanceLoading, setEnhanceLoading] = useState(false)
  const [hasEnhancedThisModal, setHasEnhancedThisModal] = useState(false)

  const convertPathToObject = (path) => {
    const levels = (path || '').split('/')
    return {
      firstLevel: levels[0] || '',
      secondLevel: levels[1] || '',
      thirdLevel: levels[2] || '',
    }
  }

  useEffect(() => {
    if (createModalVisible && (type === 'edit' || type === 'view')) {
      demandForm.setFieldsValue({
        configMark: 'Normal',
        ...demandFormValues,
        replaceConfigNo: 'attr-' + demandFormValues.replaceConfigNo,
      })
    }
    if (createModalVisible) {
      setHasEnhancedThisModal(false)
    }
  }, [demandFormValues, createModalVisible, type])

  const handleRecommend = async () => {
    try {
      // 两个方法同时调用validateFields,
      // 当第一个验证完成后，第二个验证可能检测到表单状态已变化，导致第一个请求的验证结果被标记为过期(outOfDate)
      setPopoverData({})
      const values = await demandForm.validateFields()
      if (type === 'add') {
        // 并行发送请求
        await Promise.all([handleAttributeRecommend(values), handleClassificationRecommend(values)])
      } else {
        // 如果是编辑或查看状态，只进行分类推荐
        await handleClassificationRecommend(values)
      }
    } catch (error) {
      console.log('handleRecommend ~ error:', error)
    }
  }

  const handleAttributeRecommend = async (preValidatedValues = null) => {
    try {
      // 终止前序请求
      attributeAbortControllerRef.current?.abort()
      const attributeController = new AbortController()
      attributeAbortControllerRef.current = attributeController
      setRecommendLoading(true)
      setRecommendResult(null)
      const values = preValidatedValues ?? (await demandForm.validateFields())
      const res = await getHistoryAttributeRecommend({
        name: values.name?.trim(),
        code: values.code?.trim(),
        signal: attributeController.signal,
      })
      // 检查请求是否已被中止
      if (!attributeController.signal.aborted) {
        setRecommendResult(res?.body?.recommendResult ?? [])
      }
    } catch (error) {
      if (error.isCanceled) {
        console.log('请求被主动取消')
      } else {
        console.log('handleAttributeRecommend ~ error:', error)
      }
    } finally {
      setRecommendLoading(false)
    }
  }

  const handleClassificationRecommend = async (preValidatedValues = null) => {
    try {
      // 终止前序请求
      classificationAbortControllerRef.current?.abort()
      const classificationController = new AbortController()
      classificationAbortControllerRef.current = classificationController
      setClassificationRecommendLoading(true)
      setClassificationRecommendations(null)
      setConfidenceReason(null)
      const values = preValidatedValues ?? (await demandForm.validateFields())
      const { name, code, remark, source, manualInputMultiLevel } = values
      const res = await getDifyClassify({
        name: name?.trim(),
        code: code?.trim(),
        remark,
        source: convertPathToObject(source),
        signal: classificationController.signal,
        manualInputMultiLevel: convertPathToObject(manualInputMultiLevel),
      })
      if (res?.success) {
        if (!classificationController.signal.aborted) {
          const standardResult = res?.body?.standardResult || {}
          const {
            firstClass = '',
            secondClass = '',
            thirdClass = '',
            confidenceReason = '',
          } = standardResult

          const englishPath = [firstClass, secondClass, thirdClass]
            .filter((c) => c?.trim())
            .join('/')

          const chinesePath = findChinesePath(englishPath, attributeCategoryEnumTree) || ''
          setClassificationRecommendations({ englishPath, chinesePath })
          classificationRecommendPathRef.current = englishPath
          setConfidenceReason(confidenceReason)
        }
      } else {
        message.error(`获取模型分类失败，${res?.message}`)
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('分类推荐请求被取消')
      } else {
        console.log('handleClassificationRecommend ~ error:', error)
      }
    } finally {
      setClassificationRecommendLoading(false)
    }
  }
  const findChinesePath = (targetPath, treeData) => {
    let result = ''
    const traverse = (nodes) => {
      for (const node of nodes) {
        if (node.value === targetPath) {
          result = node.title
          return true
        }
        // 递归搜索子节点
        if (node.children && node.children.length > 0) {
          if (traverse(node.children)) {
            return true
          }
        }
      }
    }
    traverse(treeData || [])
    return result
  }
  /**
   * 提交
   */
  const submit = async () => {
    try {
      const fieldsValue = await demandForm.validateFields()

      // 在保存前进行备注增强（遇到分歧则处理，可能直接提交）
      const stopHere = await enhanceRemarkIfNeeded(fieldsValue)
      if (stopHere) return
      const latestValues = demandForm.getFieldsValue()

      const latestManualPath = latestValues.manualInputMultiLevel || ''
      const latestModelPath =
        classificationRecommendPathRef.current || classificationRecommendations?.englishPath || ''
      const latestIsDifferent = latestManualPath !== latestModelPath

      if (latestValues.configMark == 'Deprecated') {
        latestValues.replaceConfigNo = latestValues.replaceConfigNo.split('-')[1]
        latestValues.replaceConfigType = 'ATTRIBUTE'
      }
      if (latestIsDifferent) {
        setPendingSubmitValues(latestValues)
        setShowWarningModal(true)
      } else {
        await performSubmit(latestValues)
      }
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const performSubmit = async (fieldsValue) => {
    const formatValue = {
      code: fieldsValue.code?.trim(),
      manualInputMultiLevel: convertPathToObject(fieldsValue.manualInputMultiLevel),
      modelOutputMultiLevel: convertPathToObject(classificationRecommendations?.englishPath),
      source: convertPathToObject(fieldsValue.source),
      chinesePath: convertPathToObject(classificationRecommendations?.chinesePath),
      confidenceReason: confidenceReason,
      attributeType: 'Single',
    }
    const res = await onSubmit({
      ...demandFormValues,
      ...fieldsValue,
      ...formatValue,
    })
    res?.success === true && handleCancel()
    setRecommendResult(null)
    setClassificationRecommendations(null)
  }

  // 在保存前：如果出现分歧，则调用备注增强；若返回需要审核则直接提交，否则仅刷新推荐并等待用户再次提交
  const enhanceRemarkIfNeeded = async (fieldsValue) => {
    try {
      setEnhanceLoading(true)
      const currentManualPath = fieldsValue.manualInputMultiLevel || ''
      const modelRecommendPath =
        classificationRecommendPathRef.current || classificationRecommendations?.englishPath || ''
      const isDifferent = currentManualPath !== modelRecommendPath
      if (isDifferent && !hasEnhancedThisModal) {
        // 计算中文分类
        const manualCN = findChinesePath(currentManualPath, attributeCategoryEnumTree) || ''
        const modelCN =
          classificationRecommendations?.chinesePath ||
          findChinesePath(modelRecommendPath, attributeCategoryEnumTree) ||
          ''
        // 组装 source 为字符串并转换中文
        let sourcePath = ''
        if (typeof fieldsValue.source === 'object' && fieldsValue.source !== null) {
          sourcePath = [
            fieldsValue.source.firstLevel,
            fieldsValue.source.secondLevel,
            fieldsValue.source.thirdLevel,
          ]
            .filter(Boolean)
            .join('/')
        } else {
          sourcePath = fieldsValue.source || ''
        }
        const sourceCN = findChinesePath(sourcePath, attributeSourceEnum) || ''
        const res = await remarkEnhance({
          code: fieldsValue.code?.trim() || '',
          desc: fieldsValue.name || '',
          manualResult: manualCN,
          modelResult: modelCN,
          remark: fieldsValue.remark || '',
          source: sourceCN,
        })
        if (res?.success) {
          const phrase = '分类差异，请发起审核'
          const enhancedRemarkRaw = res?.body?.remark || ''
          const containsPhrase = enhancedRemarkRaw.includes(phrase)
          const filteredEnhancedRemark = containsPhrase
            ? enhancedRemarkRaw
                .split('\n')
                .filter((line) => !line.includes(phrase))
                .join('\n')
                .trim()
            : enhancedRemarkRaw
          const prevRemark = demandForm.getFieldValue('remark') || fieldsValue.remark || ''
          const nextRemark = filteredEnhancedRemark
            ? prevRemark
              ? `${prevRemark}\n${filteredEnhancedRemark}`
              : filteredEnhancedRemark
            : prevRemark
          demandForm.setFieldsValue({ remark: nextRemark })
          if (!containsPhrase) {
            message.success('属性备注填充已对齐')
          }
          setHasEnhancedThisModal(true)
          const needSave = containsPhrase
          if (needSave) {
            // 需要发起审核：直接记录差异日志(logType=2)并提交
            const latestValues = demandForm.getFieldsValue()
            await saveWithDiffIfNeeded(latestValues)
            return true // 本次流程结束（已提交）
          }
          // 不需要审核：仅刷新推荐，让用户再次点提交，本次不继续保存
          await handleClassificationRecommend({ ...fieldsValue, remark: nextRemark })
          return true
        } else {
          message.error(`备注增强失败，${res?.message || ''}`)
          return true
        }
      }
      return false
    } catch (error) {
      console.log('enhanceRemarkIfNeeded error:', error)
      return true
    } finally {
      setEnhanceLoading(false)
    }
  }

  // 保存时：如分类仍不一致，则记录差异日志 logType=2，保留人工分类并直接保存
  const saveWithDiffIfNeeded = async (fieldsValue, skipWarningModal = false) => {
    const currentManualPath = fieldsValue.manualInputMultiLevel || ''
    const modelRecommendPath = classificationRecommendations?.englishPath || ''
    const isDifferent = currentManualPath !== modelRecommendPath
    let nextFieldsValue = { ...fieldsValue }

    // 若需要提示且非由弹窗二次确认触发，则先弹出提示框
    if (isDifferent && !skipWarningModal) {
      setPendingSubmitValues(nextFieldsValue)
      setShowWarningModal(true)
      return
    }

    if (isDifferent) {
      const diffParams = {
        code: fieldsValue.code?.trim() || '',
        confidenceReason: confidenceReason || '',
        difyMultiLevel: convertPathToObject(modelRecommendPath),
        manualInputMultiLevel: convertPathToObject(currentManualPath),
        name: fieldsValue.name || '',
        remark: fieldsValue.remark || '',
        source: convertPathToObject(fieldsValue.source),
        logType: '2',
      }
      await saveDiff(diffParams)
      // 不再替换人工分类，按人工选择继续保存
    }
    await performSubmit(nextFieldsValue)
  }

  const handleFormValuesChange = (changedValues, allValues) => {
    // 判断是否有非分类字段被修改
    const changedFields = Object.keys(changedValues)
    const isNonCategoryChange = changedFields.some((field) => field !== 'manualInputMultiLevel')
    if (isNonCategoryChange) {
      // 清空推荐结果
      setRecommendResult(null)
      setClassificationRecommendations(null)
      setConfidenceReason(null)
      setRecommendLoading(false)
      setClassificationRecommendLoading(false)
      // 取消进行中的请求
      attributeAbortControllerRef.current?.abort()
      classificationAbortControllerRef.current?.abort()
      // 重置本弹窗备注增强一次性的标记
      setHasEnhancedThisModal(false)
    }
  }

  const fetchAttributeDetail = async (code) => {
    try {
      setPopoverData((prev) => ({
        ...prev,
        [code]: { loading: true, data: null },
      }))
      const res = await getAttributeByCode({ code })
      let sourceValue = res?.body.source
      if (sourceValue && typeof sourceValue === 'object') {
        sourceValue = [sourceValue.firstLevel, sourceValue.secondLevel, sourceValue.thirdLevel]
          .filter((level) => level)
          .join('/')
      }
      let multiLevelCategoryValue = res?.body.multiLevelCategory
      if (multiLevelCategoryValue && typeof multiLevelCategoryValue === 'object') {
        multiLevelCategoryValue = [
          multiLevelCategoryValue.firstLevel,
          multiLevelCategoryValue.secondLevel,
          multiLevelCategoryValue.thirdLevel,
        ]
          .filter((level) => level)
          .join('/')
      }
      setPopoverData((prev) => ({
        ...prev,
        [code]: {
          loading: false,
          data: {
            属性名称: res?.body.code || '-',
            属性描述: res?.body.name || '-',
            数据类型: res?.body.dataType || '-',
            数据来源: findChinesePath(sourceValue, attributeSourceEnum) || '-',
            属性分类: findChinesePath(multiLevelCategoryValue, attributeCategoryEnumTree) || '-',
            属性备注: res?.body.remark || '-',
          },
        },
      }))
    } catch (error) {
      setPopoverData((prev) => ({
        ...prev,
        [code]: { loading: false, data: null },
      }))
    }
  }

  // 保存差异日志
  const saveDiff = async (params) => {
    try {
      // 这里调用实际的API服务
      await saveDiffLog(params)
      console.log('差异日志保存成功')
    } catch (error) {
      console.error('保存差异日志失败:', error)
    }
  }
  // 应用模型推荐分类
  // 如果当前手动输入的分类与模型推荐的分类不一致，则保存差异日志并应用模型推荐分类
  const applyRecommendation = () => {
    if (classificationRecommendations.englishPath && type !== 'view') {
      const formValues = demandForm.getFieldsValue()
      const currentManualPath = formValues.manualInputMultiLevel || ''
      const modelRecommendPath = classificationRecommendations.englishPath || ''
      // 比较分类是否相同
      const isSameClassification = currentManualPath === modelRecommendPath
      // 只有在分类不同时才保存差异日志
      if (!isSameClassification) {
        const diffParams = {
          code: formValues.code?.trim() || '',
          confidenceReason: confidenceReason || '',
          difyMultiLevel: convertPathToObject(modelRecommendPath),
          manualInputMultiLevel: convertPathToObject(currentManualPath),
          name: formValues.name || '',
          remark: formValues.remark || '',
          source: convertPathToObject(formValues.source),
          logType: '1',
        }
        saveDiff(diffParams)
      }
      demandForm.setFieldsValue({
        manualInputMultiLevel: modelRecommendPath,
      })
    }
  }

  const renderContent = () => {
    return (
      <>
        <Form
          name="demandForm"
          form={demandForm}
          preserve={false}
          {...formLayout}
          onValuesChange={handleFormValuesChange}>
          <ProFormBeforeText
            name="code"
            label="属性名称"
            rules={[{ required: true, message: '请输入属性名称！' }]}
            disabled={type === 'view' || type === 'edit'}
            placeholder="请输入属性名称"></ProFormBeforeText>
          <FormItem
            name="name"
            label="属性描述"
            rules={[{ required: true, message: '请输入属性描述！' }]}>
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
              treeNodeFilterProp="title"
              showSearch
              allowClear
            />
          </FormItem>
          <FormItem label="属性分类" required>
            <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
              {/* 属性分类 */}
              <div style={{ flex: 2 }}>
                <FormItem
                  name="manualInputMultiLevel"
                  rules={[
                    {
                      required: true,
                      message: '请选择属性分类！',
                    },
                    // 检查是否为空对象
                    () => ({
                      validator(_, value) {
                        if (typeof value === 'object' && value !== null) {
                          if (Object.keys(value).length === 0) {
                            return Promise.reject(new Error('请选择属性分类！'))
                          }
                        }
                        return Promise.resolve()
                      },
                    }),
                  ]}
                  noStyle>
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
                    treeNodeFilterProp="title"
                    showSearch
                    allowClear
                  />
                </FormItem>
              </div>

              {/* 模型推荐分类 */}

              <div style={{ flex: 1, height: '32px', display: 'flex', alignItems: 'center' }}>
                <Space>
                  <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>模型推荐分类:</div>
                  {classificationRecommendLoading ? (
                    <RedoOutlined
                      style={{
                        color: '#1890ff',
                        marginLeft: 8,
                        fontSize: 14,
                      }}
                      spin
                    />
                  ) : (
                    <>
                      {classificationRecommendations?.chinesePath ? (
                        <Tooltip
                          color="#108ee9"
                          title={type !== 'view' && '应用模型推荐分类'}
                          onClick={applyRecommendation}>
                          <span style={{ cursor: 'pointer', fontSize: 14, color: '#1890ff' }}>
                            {classificationRecommendations.chinesePath}
                          </span>
                        </Tooltip>
                      ) : (
                        '无'
                      )}
                      {confidenceReason && (
                        <Popover
                          content={
                            <div
                              style={{
                                maxWidth: 400,
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                              }}>
                              {confidenceReason}
                            </div>
                          }
                          title="置信理由"
                          overlayStyle={{ maxWidth: 500 }}>
                          <ExclamationCircleOutlined
                            style={{
                              cursor: 'pointer',
                              marginLeft: 8,
                              color: 'rgba(0,0,0,0.45)',
                            }}
                          />
                        </Popover>
                      )}
                    </>
                  )}
                </Space>
              </div>
            </div>
          </FormItem>
          <FormItem name="remark" label="属性备注">
            <Input placeholder="请输入属性备注" disabled={type === 'view'}></Input>
          </FormItem>
          {/* {recommendResult && */}
          {type === 'add' && (
            <FormItem label="推荐复用字段">
              <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
                {recommendLoading ? (
                  <RedoOutlined
                    style={{
                      color: '#1890ff',
                      marginLeft: 8,
                      fontSize: 14,
                    }}
                    spin
                  />
                ) : recommendResult?.length > 0 ? (
                  recommendResult.map((item) => (
                    <Tag
                      key={item.code}
                      style={{
                        borderRadius: 8,
                        padding: '6px 12px',
                        border: '1px solid #d9d9d9',
                        backgroundColor: '#fafafa',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={() => {
                        if (!popoverData[item.code]?.data && !popoverData[item.code]?.loading) {
                          fetchAttributeDetail(item.code)
                        }
                      }}>
                      <Popover
                        content={
                          popoverData[item.code]?.loading ? (
                            <Spin size="small" />
                          ) : popoverData[item.code]?.data ? (
                            <div style={{ maxWidth: 500 }}>
                              {Object.entries(popoverData[item.code].data).map(([key, value]) => (
                                <div key={key} style={{ margin: '4px 0' }}>
                                  <span style={{ color: '#666', marginRight: 8 }}>{key}:</span>
                                  {value == null
                                    ? '无'
                                    : typeof value === 'object'
                                    ? JSON.stringify(value)
                                    : value}
                                </div>
                              ))}
                            </div>
                          ) : null
                        }
                        trigger="hover"
                        overlayStyle={{ maxWidth: 400 }}>
                        <div>
                          <div style={{ fontSize: 12, color: '#666' }}>{item.code}</div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                        </div>
                      </Popover>
                    </Tag>
                  ))
                ) : (
                  <div>无</div>
                )}
              </div>
            </FormItem>
          )}
          {/* } */}

          <FormItem
            name="configMark"
            label="属性使用标记"
            placeholder="请选择"
            initialValue={'Normal'}
            rules={[{ required: true, message: '不能为空' }]}>
            <Select
              // disabled={demandFormValues.configMark !== 'Normal' || type === 'add'}
              onChange={() => {
                demandForm.setFieldsValue({ replaceConfigNo: undefined })
              }}
              options={[
                { label: '正常使用', value: 'Normal' },
                { label: '待下线', value: 'Deprecated' },
              ]}></Select>
          </FormItem>

          <ProFormDependency name={['configMark']}>
            {({ configMark }) => {
              if (configMark == 'Deprecated') {
                return (
                  <>
                    <FormItem
                      name="replaceConfigNo"
                      label="替代变量推荐"
                      rules={[{ required: true, message: '不能为空' }]}>
                      <AttrFeatTreeSelect
                        placeholder="请搜索选择"
                        queryDataType={demandFormValues.dataType}
                        onlyQueryAttribute
                        onlyQueryOnline></AttrFeatTreeSelect>
                    </FormItem>
                  </>
                )
              }
            }}
          </ProFormDependency>
        </Form>
      </>
    )
  }
  const renderFooter = () => {
    if (type === 'view') {
      return (
        <Button
          type="primary"
          onClick={() => {
            handleRecommend()
          }}
          loading={recommendLoading || classificationRecommendLoading || enhanceLoading}
          disabled={enhanceLoading}
          style={{ marginLeft: 8 }}>
          分类校验
        </Button>
      )
    }
    if (type === 'add') {
      return (
        <>
          <Button
            type="primary"
            onClick={() => {
              handleRecommend()
            }}
            loading={recommendLoading || classificationRecommendLoading || enhanceLoading}
            disabled={enhanceLoading}
            style={{ marginLeft: 8 }}>
            属性推荐
          </Button>
          {classificationRecommendations && recommendResult && (
            <Button
              type="primary"
              onClick={submit}
              loading={enhanceLoading}
              disabled={
                !classificationRecommendations ||
                !recommendResult ||
                recommendLoading ||
                classificationRecommendLoading ||
                enhanceLoading
              }>
              {recommendResult.length > 0 ? ' 不符合需求，继续新建' : '新建'}
            </Button>
          )}
        </>
      )
    }
    return (
      <>
        <Button
          type="primary"
          onClick={() => {
            handleRecommend()
          }}
          loading={recommendLoading || classificationRecommendLoading || enhanceLoading}
          disabled={enhanceLoading}
          style={{ marginLeft: 8 }}>
          分类校验
        </Button>
        {classificationRecommendations && (
          <Button
            type="primary"
            onClick={submit}
            loading={enhanceLoading}
            disabled={
              !classificationRecommendations ||
              recommendLoading ||
              classificationRecommendLoading ||
              enhanceLoading
            }>
            保存修改
          </Button>
        )}
      </>
    )
  }
  const handleCancel = () => {
    // 取消所有进行中的请求
    attributeAbortControllerRef.current?.abort()
    classificationAbortControllerRef.current?.abort()
    // 重置表单和状态
    demandForm.resetFields()
    setRecommendResult(null)
    setClassificationRecommendations(null)
    setConfidenceReason(null)
    setRecommendLoading(false)
    setClassificationRecommendLoading(false)
    // 警告模态相关状态重置
    setShowWarningModal(false)
    setPendingSubmitValues(null)
    setPopoverData({})
    setHasEnhancedThisModal(false)
    // 关闭弹窗
    onCancel()
  }

  return (
    <>
      <Modal
        // forceRender
        centered={true}
        width={'50%'}
        bodyStyle={{ padding: '32px 20px' }}
        destroyOnHidden={true}
        destroyOnClose={true}
        maskClosable={false}
        open={createModalVisible}
        wrapClassName={styles.createModal}
        title={
          type === 'add'
            ? '属性字典-新增'
            : type === 'edit'
            ? '属性字典-编辑'
            : type === 'view'
            ? '属性字典-查看'
            : '属性字典'
        }
        onCancel={handleCancel}
        footer={renderFooter()}>
        <Spin spinning={enhanceLoading}>{renderContent()}</Spin>
      </Modal>
      {showWarningModal && (
        <Modal
          title="提示"
          centered
          open={showWarningModal}
          width={600}
          onCancel={() => setShowWarningModal(false)}
          footer={[
            <Button
              key="cancel"
              onClick={() => setShowWarningModal(false)}
              disabled={enhanceLoading}>
              取消
            </Button>,
            <Button
              key="submit"
              type="primary"
              onClick={() => {
                // 保存前：如仍不一致则记录差异日志(logType=2)并应用模型推荐分类
                saveWithDiffIfNeeded(pendingSubmitValues, true)
                setShowWarningModal(false)
              }}
              loading={enhanceLoading}
              disabled={enhanceLoading}>
              确认保存
            </Button>,
          ]}>
          <div>
            <p style={{ color: '#ff4d4f' }}>检测到模型识别分类与人工填写分类不一致，将创建审批流</p>
            <p>
              手动选择分类路径:{' '}
              {findChinesePath(
                pendingSubmitValues?.manualInputMultiLevel,
                attributeCategoryEnumTree
              ) || '无'}
            </p>
            <p>模型推荐分类路径: {classificationRecommendations?.chinesePath || '无'}</p>
          </div>
        </Modal>
      )}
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
