import React, { useState, useEffect, useCallback } from 'react'
import { Spin } from 'antd'
import { queryList } from '@/services/business-contract/validator-configuration'
import { queryAttributeDictPageList } from '@/services/cp-manager'
import ValidatorInput from '@/views/contract/component/ValidatorInput'
import './index.scss'

/**
 * 属性校验配置组件 — 封装 ValidatorInput 为受控组件
 *
 * 内部逻辑：
 * 1. useEffect 调用 queryList({ pageNo: 1, pageSize: 1000 }) 获取 validatorList（校验器定义列表）
 * 2. 将 value 拆分为 validate 和 validatorConfigList 传给 ValidatorInput
 * 3. 将 ValidatorInput 的 onChange 回调合并为受控组件的 onChange
 * 4. 通过 fieldQueryFn 覆盖 ValidatorInput 内部的字段查询逻辑，
 *    使用属性字典接口 attribute/queryAttributeDictPageList 替代 bizContract/queryFieldList
 *
 * @param {Object} props
 * @param {Object} props.value - 受控值 { validate: Array<{id, configNo}>, validatorConfigList: Array<{configNo, constantParams, expressionParams}> }
 * @param {Function} props.onChange - 值变更回调
 * @param {boolean} props.readOnly - 是否只读模式（传递给 ValidatorInput）
 * @param {string} props.epNo - 当前接入点编码（传递给 ValidatorInput 用于字段路径查询）
 * @param {string} props.validateType - 校验类型 REQUEST/RESPONSE（传递给 ValidatorInput）
 */
const AttributeValidationConfig = ({ value, onChange, readOnly = false, epNo, validateType }) => {
  const [validatorList, setValidatorList] = useState([])
  const [loading, setLoading] = useState(false)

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
   * 自定义字段查询函数 — 调用属性字典接口替代 bizContract/queryFieldList
   * 将属性字典的平铺数据转换为 ValidatorInput 期望的 { code: '0', body: treeData } 格式
   */
  const fieldQueryFn = useCallback(async (searchVal) => {
    const res = await queryAttributeDictPageList({
      pageNo: 1,
      pageSize: 1000,
      code: searchVal || undefined,
      epNo,
    })
    if (res.success) {
      // 将属性字典平铺数据转换为 ValidatorInput 期望的树形格式
      // 每个属性字典项: { code, name, dataType, ... } → { name, path }
      const body = (res.data || []).map((item) => ({
        name: `${item.code}(${item.name})`,
        path: item.code,
      }))
      return { code: '0', body }
    }
    return { code: '-1', body: [] }
  }, [epNo])

  const handleChange = (newValidate, newConfigList) => {
    onChange?.({
      validate: newValidate,
      validatorConfigList: newConfigList,
    })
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
        value={value?.validate || []}
        validatorConfigList={value?.validatorConfigList || []}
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
