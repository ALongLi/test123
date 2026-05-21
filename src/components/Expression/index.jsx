/*
 * @Author: ziqian.wang
 * @Date: 2021/8/18
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React, { useEffect } from 'react'
import { Input, Form, Button, Typography, Divider, Space } from 'antd'
import { Condition } from '@/components/Condition'
import {
  MinusCircleOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons'
import {
  testModalShow,
  getDefaultLayout,
  getDefaultLayoutWithOutLabel,
  addRow,
  removeRow,
  // initValue,
  onConditionChange,
  onExprChange,
} from './service'
import { checkOneCondition, checkExpr } from './check'

import './index.scss'
// import './index.ctc.css'

// const { Option } = Select
const { Title } = Typography
export const Expression = (props) => {
  let { title, name, layout, value, onChange, type = 'edit', required = false } = props

  const formItemLayout = getDefaultLayout(layout)
  const formItemLayoutWithOutLabel = getDefaultLayoutWithOutLabel(formItemLayout)
  // value = initValue(value, defaultValue)
  return (
    <div className="expression-container">
      {title && (
        <>
          <Title level={5}>{title}</Title>
          <Divider />
        </>
      )}

      <Form.List
        name={`${name}_condition`}
        initialValue={value?.conditions || []}
        rules={[
          {
            validator: async (_, names) => {
              if (required && (!names || names.length < 1)) {
                return Promise.reject(new Error('请至少添加一个自定义转发条件'))
              }
            },
          },
        ]}>
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map((field, index) => (
              <Form.Item
                key={field.key}
                label={index === 0 ? '条件' : ''}
                required={required && index === 0}
                style={{ marginBottom: '10px' }}
                {...formItemLayoutWithOutLabel}
                {...(index === 0 ? formItemLayout : formItemLayoutWithOutLabel)}>
                <div className="condition-row">
                  <Form.Item
                    {...field}
                    validateTrigger={['onChange', 'onBlur']}
                    rules={[
                      {
                        validator: (rule, val, callback) =>
                          checkOneCondition(rule, val, callback, value, index),
                      },
                    ]}>
                    <Condition
                      disabled={type === 'view'}
                      className="flex-wrap"
                      onChange={(val) =>
                        onConditionChange(val, index, value, onChange)
                      }></Condition>
                  </Form.Item>

                  {type !== 'view' && (
                    <Space>
                      <PlusCircleOutlined
                        onClick={() => addRow(onChange, add, value, index)}
                        className="dynamic-add-button"
                      />
                      <MinusCircleOutlined
                        onClick={() => removeRow(onChange, remove, field, value, index)}
                        className="dynamic-delete-button"
                      />
                    </Space>
                  )}
                </div>
              </Form.Item>
            ))}

            <Form.Item {...formItemLayoutWithOutLabel}>
              <Button
                id="addCondition"
                type="dashed"
                onClick={() => addRow(onChange, add, value)}
                disabled={type === 'view'}
                icon={<PlusOutlined />}>
                新增
              </Button>
              <Form.ErrorList errors={errors} />
            </Form.Item>
          </>
        )}
      </Form.List>

      <Form.Item label="运算" required={required} {...formItemLayout}>
        <div className="operation-row">
          <Form.Item
            name={`${name}_expr`}
            validateTrigger={['onChange', 'onBlur']}
            initialValue={value?.expr || ''}
            rules={[
              {
                required: required,
                message: '请输入运算表达式',
              },
              {
                validator: (rule, val, callback) => checkExpr(rule, val, callback, value),
              },
            ]}>
            <Input
              disabled={type === 'view'}
              style={{ width: '90%' }}
              onChange={(e) => onExprChange(e.target.value, value, onChange)}
            />
          </Form.Item>
          <Button
            id="testBtn"
            size="small"
            icon={<SafetyCertificateOutlined />}
            onClick={() => testModalShow(value)}
            disabled={type === 'view'}
            className="operation-test-button">
            测试
          </Button>
        </div>
      </Form.Item>
    </div>
  )
}
