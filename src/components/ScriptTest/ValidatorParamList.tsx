import React, { useState } from 'react'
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
}
const ParamList: React.FC<{
  onChange: (value: any[]) => void
  params: Array<ParamProps>
  inputParams: Array<ParamListProps>
}> = ({ onChange, inputParams, params }) => {
  const [inputValue, setInputValue] = useState<ParamListProps[]>(() => {
    return inputParams.map((param): ParamListProps => {
      const isParamItem = param.paramName === "[Ljava.lang.String;"
      return {
        ...param,
        value: isParamItem ? [] : (param?.value || '')
      }
    })

  })
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>, index: number) => {
    const newValues = inputValue.map((item, i) =>
      i === index ? { ...item, value: e.target.value } : item
    )
    setInputValue(newValues)
    onChange?.(newValues)
  }

  const handleParamChange = (e: React.ChangeEvent<HTMLTextAreaElement>, paramIndex: number) => {
    const newParams = [...(inputValue[1]?.value || [])]
    newParams[paramIndex] = e.target.value
    const newValues = inputValue.map((item, i) =>
      i === 1 ? { ...item, value: newParams } : item
    )
    setInputValue(newValues)
    onChange?.(newValues)
  }
  const handleInputConfirm = () => {
    onChange?.(inputValue)
  }

  return (
    <Row>
      <Col span={24} key={'1'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>校验值:</span>
        <TextArea
          // size="small"
          style={{ width: '50%' }}
          defaultValue={inputValue[0]?.value}
          onChange={(val) => {
            handleInputChange(val, 0)
          }}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
          rows={4}
        />
      </Col>
      <Col span={24} key={'2'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>校验参数:</span>
        <Space style={{ width: '100%' }}>
          {Array.isArray(params) && params.length > 0 ? (
            params.map((param, index) => (
              <div key={index} style={{ display: "flex", flexDirection: 'column', width: "292px" }}>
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
                  key={index}
                  style={{ width: '100%', marginBottom: 8 }}
                  defaultValue={
                    Array.isArray(inputValue[1]?.value)
                      ? inputValue[1].value[index] || []
                      : []
                  }
                  onChange={(e) => handleParamChange(e, index)}
                  onBlur={handleInputConfirm}
                  onPressEnter={handleInputConfirm}
                  rows={4}
                />
              </div>
            ))
          ) : (
            <div>无</div>
          )}
        </Space>
      </Col>
      <Col span={24} key={'3'} style={{ marginBottom: '10px' }}>
        <span style={{ width: '100%', display: 'inline-block' }}>错误描述模板:</span>
        <TextArea
          style={{ width: '50%' }}
          defaultValue={inputValue[2]?.value}
          onChange={(val) => {
            handleInputChange(val, 2)
          }}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
          rows={4}
        />
      </Col>
    </Row>
  )
}


export default ParamList
