/*
 * @Author: ziqian.wang
 * @Date: 2021/8/25
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import React from 'react'
import { Input, Form, Button, Typography, Divider } from 'antd'
// import { Condition } from '@/components/Condition'
// import { SelectBox } from '@/components/SelectBox'
import { MinusCircleOutlined, PlusOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { getDefaultLayout, getDefaultLayoutWithOutLabel } from './service'
// import moment from 'moment'

import './index.scss'
import './index.ctc.css'

// const { Option } = Select
const { Title } = Typography

export const Values = (props) => {
  let { title, name, layout } = props
  const formItemLayout = getDefaultLayout(layout)
  const formItemLayoutWithOutLabel = getDefaultLayoutWithOutLabel(formItemLayout)

  return (
    <>
      {title && (
        <>
          <Title level={5}>{title}</Title>
          <Divider />
        </>
      )}

      <Form.List name={name}>
        {(fields, { add, remove }, { errors }) => (
          <>
            {fields.map((field, index) => (
              <Form.Item
                key={field.key}
                label={index === 0 ? '表达式' : ''}
                style={{ marginBottom: '10px' }}
                {...formItemLayoutWithOutLabel}
                {...(index === 0 ? formItemLayout : formItemLayoutWithOutLabel)}>
                <Form.Item
                  {...field}
                  validateTrigger={['onChange', 'onBlur']}
                  rules={[{ required: true, message: '请输入表达式！' }]}>
                  <Input className="w90b"></Input>
                </Form.Item>

                <PlusCircleOutlined
                  onClick={() => add('', index + 1)}
                  className="dynamic-add-button"
                />
                <MinusCircleOutlined
                  onClick={() => remove(field.name)}
                  className="dynamic-delete-button"
                />
              </Form.Item>
            ))}

            <Form.Item {...formItemLayoutWithOutLabel}>
              <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                新增
              </Button>
              <Form.ErrorList errors={errors} />
            </Form.Item>
          </>
        )}
      </Form.List>
    </>
  )
}
