import React, { useState, useMemo } from 'react'
import { Input, Col, Row, Space } from 'antd'

const { TextArea } = Input

type ParamListProps = {
  dataType: string
  paramDesc: string
  paramName: string
  paramValue: string
  valueType: string
  value?: string | string[]
}

type ParamProps = {
  desc: string
  example: string
  type: string
}

const ParamList: React.FC<{
  onChange: (value: any[]) => void
  params: Array<ParamProps>
  inputParams: Array<ParamListProps>
}> = ({ onChange, inputParams, params }) => {
  const [inputValue, setInputValue] = useState<ParamListProps[]>(() => {
    return inputParams.map((param): ParamListProps => {
      const isParamItem = param.paramName === "[Ljava.lang.String;" ||
        param.paramName === "[Ljava.lang.Object;"
      return {
        ...param,
        value: isParamItem ? [] : (param?.value || '')
      }
    })

  })

  // 按type分组参数
  const groupedParams = useMemo(() => {
    const constantParams = params.filter(item => item.type === 'constant')
    const expressionParams = params.filter(item => item.type === 'expression')
    return { constantParams, expressionParams }
  }, [params])
  console.log("🚀 ~ params:", params)
  console.log("🚀 ~ groupedParams ~ groupedParams:", groupedParams)

  // 处理校验值/错误模板变化
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    const newValues = inputValue.map((item, i) =>
      i === index ? { ...item, value: e.target.value } : item
    )
    setInputValue(newValues)
    onChange?.(newValues)
  }

  // 处理固定值参数变化
  const handleConstantParamChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    const newValues = [...inputValue]
    const newConstantValues = [...(newValues[1]?.value || [])]
    newConstantValues[index] = e.target.value
    newValues[1] = { ...newValues[1], value: newConstantValues }
    setInputValue(newValues)
    onChange?.(newValues)
  }

  // 处理表达式参数变化
  const handleExpressionParamChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    const newValues = [...inputValue]
    const newExpressionValues = [...(newValues[2]?.value || [])]
    newExpressionValues[index] = e.target.value
    newValues[2] = { ...newValues[2], value: newExpressionValues }
    setInputValue(newValues)
    onChange?.(newValues)
  }

  const handleInputConfirm = () => {
    onChange?.(inputValue)
  }

  return (
    <Row>
      {/* 校验值 */}
      <Col span={24} key={'1'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>校验值:</span>
        <TextArea
          style={{ width: '50%' }}
          value={inputValue[0]?.value || ''}
          onChange={(val) => handleInputChange(val, 0)}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
          rows={4}
        />
      </Col>

      {/* 校验参数 - 分组显示 */}
      <Col span={24} key={'2'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>校验参数:</span>

        {/* 固定值参数组 */}
        {groupedParams.constantParams.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ marginBottom: 8 }}>固定值参数</h4>
            <Space style={{ width: '100%' }}>
              {groupedParams.constantParams.map((param, index) => (
                <div
                  key={`constant-${index}`}
                  style={{ display: "flex", flexDirection: 'column', width: "292px" }}
                >
                  <span
                    style={{
                      width: '100%',
                      display: 'inline-block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={`描述：${param?.desc || '-'} 样例：${param?.example || '-'}`}
                  >
                    描述：{param?.desc || '-'} 样例：{param?.example || '-'}
                  </span>
                  <TextArea
                    style={{ width: '100%', marginBottom: 8 }}
                    defaultValue={
                      Array.isArray(inputValue[1]?.value)
                        ? inputValue[1].value[index] || []
                        : []
                    }
                    onChange={(e) => handleConstantParamChange(e, index)}
                    onBlur={handleInputConfirm}
                    onPressEnter={handleInputConfirm}
                    rows={4}
                  />
                </div>
              ))}
            </Space>
          </div>
        )}

        {/* 表达式参数组 */}
        {groupedParams.expressionParams.length > 0 && (
          <div>
            <h4 style={{ marginBottom: 8 }}>表达式参数</h4>
            <Space style={{ width: '100%' }}>
              {groupedParams.expressionParams.map((param, index) => (
                <div
                  key={`expression-${index}`}
                  style={{ display: "flex", flexDirection: 'column', width: "292px" }}
                >
                  <span
                    style={{
                      width: '100%',
                      display: 'inline-block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={`描述：${param?.desc || '-'} 样例：${param?.example || '-'}`}
                  >
                    描述：{param?.desc || '-'} 样例：{param?.example || '-'}
                  </span>
                  <TextArea
                    style={{ width: '100%', marginBottom: 8 }}
                    defaultValue={
                      Array.isArray(inputValue[2]?.value)
                        ? inputValue[2].value[index] || []
                        : []
                    }
                    onChange={(e) => handleExpressionParamChange(e, index)}
                    onBlur={handleInputConfirm}
                    onPressEnter={handleInputConfirm}
                    rows={4}
                  />
                </div>
              ))}
            </Space>
          </div>
        )}
        {params.length === 0 && <div>无</div>}
      </Col>
      {/* 错误描述模板 */}
      <Col span={24} key={'3'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>错误描述模板:</span>
        <TextArea
          style={{ width: '50%' }}
          value={inputValue[3]?.value || ''}
          onChange={(val) => handleInputChange(val, 3)}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
          rows={4}
        />
      </Col>
    </Row>
  )
}

export default ParamList
