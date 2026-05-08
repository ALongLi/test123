import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Spin } from 'antd'
import { queryList } from '@/services/business-contract/validator-configuration'
import { queryAttributeDictPageList } from '@/services/cp-manager'
import { generateUUID } from '@/utils'
import ValidatorInput from '@/views/contract/component/ValidatorInput'
import './index.scss'

/**
 * 属性校验配置组件 — 封装 ValidatorInput 为受控组件
 *
 * 适配后端契约格式：
 * 后端数据结构为 validatorConfigList: Array<{ configNo, constantParams[], expressionParams[] }>
 * ValidatorInput 需要拆分为:
 *   - value (validate): Array<{ id, configNo }>
 *   - validatorConfigList: Array<{ configNo, constantParams[], expressionParams[] }>
 *
 * 本组件负责在两种格式之间做双向转换。
 *
 * @param {Object} props
 * @param {Array} props.value - 后端格式的 validatorConfigList 数组
 * @param {Function} props.onChange - 值变更回调，返回后端格式的 validatorConfigList 数组
 * @param {boolean} props.readOnly - 是否只读模式
 * @param {string} props.epNo - 当前接入点编码
 * @param {string} props.validateType - 校验类型 REQUEST/RESPONSE
 */
const AttributeValidationConfig = ({ value, onChange, readOnly = false, epNo, validateType }) => {
  const [validatorList, setValidatorList] = useState([])
  const [loading, setLoading] = useState(false)
  // 使用 ref 维护稳定的 validate 列表，避免每次 render 重新生成 UUID 导致失焦
  const validateListRef = useRef([])

  useEffect(() => {
    const fetchValidatorList = async () => {
      setLoading(true)
      try {
        const res = await queryList({ pageNo: 1, pageSize: 1000 })
        if (res.code === '0') {
          setValidatorList(res.body?.data || [])
        }
      } finally {
        setLoading(false)
      }
    }
    fetchValidatorList()
  }, [])

  /**
   * 将后端 validatorConfigList 转换为 ValidatorInput 需要的 validate 数组
   * 保持 id 稳定：只在数量或 configNo 变化时才重新生成
   */
  const getValidateList = () => {
    const items = Array.isArray(value) ? value : []
    const prev = validateListRef.current

    // 如果长度和每项 configNo 都没变，直接复用之前的列表
    if (
      prev.length === items.length &&
      items.every((item, i) => prev[i]?.configNo === item.configNo)
    ) {
      return prev
    }

    // 重新构建，尽量复用已有的 id
    const newList = items.map((item, index) => {
      // 如果同位置的 configNo 一致，复用 id
      if (prev[index] && prev[index].configNo === item.configNo) {
        return prev[index]
      }
      return { id: generateUUID(), configNo: item.configNo }
    })
    validateListRef.current = newList
    return newList
  }

  const validateList = getValidateList()

  /**
   * validatorConfigList 直接透传（结构一致）
   */
  const configList = Array.isArray(value)
    ? value.map((item) => ({
        configNo: item.configNo,
        constantParams: item.constantParams || [],
        expressionParams: item.expressionParams || [],
      }))
    : []

  /**
   * 自定义字段查询函数 — 调用属性字典接口替代 bizContract/queryFieldList
   */
  const fieldQueryFn = useCallback(async (searchVal) => {
    const res = await queryAttributeDictPageList({
      pageNo: 1,
      pageSize: 1000,
      code: searchVal || undefined,
      epNo,
    })
    if (res.success) {
      const body = (res.data || []).map((item) => ({
        name: `${item.code}(${item.name})`,
        path: item.code,
      }))
      return { code: '0', body }
    }
    return { code: '-1', body: [] }
  }, [epNo])

  /**
   * ValidatorInput onChange 回调 → 转换回后端格式
   */
  const handleChange = (newValidate, newConfigList) => {
    // 更新 ref 保持 id 稳定
    validateListRef.current = newValidate
    const backendFormat = newValidate.map((item, index) => ({
      configNo: item.configNo,
      constantParams: newConfigList[index]?.constantParams || [],
      expressionParams: newConfigList[index]?.expressionParams || [],
    }))
    onChange?.(backendFormat)
  }

  if (loading) {
    return (
      <div className="attribute-validation-config-loading">
        <Spin size="small" />
      </div>
    )
  }

  return (
    <div className="attribute-validation-config">
      <ValidatorInput
        value={validateList}
        validatorConfigList={configList}
        validatorList={validatorList}
        readOnly={readOnly}
        epNo={epNo}
        validateType={validateType}
        fieldQueryFn={fieldQueryFn}
        onChange={handleChange}
      />
    </div>
  )
}

export default AttributeValidationConfig
