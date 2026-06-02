import React from 'react'
import { Form, Button, Typography, Divider, Select } from 'antd'
import { SelectBox } from '@/components/SelectBox'
// import { NameSpace } from '@/components/NameSpace'
import { NameSpace } from '../NameSpace'
import { MinusCircleOutlined, PlusOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { getDefaultLayout, getDefaultLayoutWithOutLabel, addField } from './service'

import './index.scss'
// import './index.ctc.css'

const { Title } = Typography

/**
 *
 * @author ziqian.wang
 * @since 2021/8/25
 */
const NameSpaces = (props) => {
  let { title, name, layout, options, map } = props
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
            <Form.Item
              key={`${name}_select`}
              label="分组"
              style={{ marginBottom: '10px' }}
              {...formItemLayout}>
              <Form.Item>
                <SelectBox
                  options={options}
                  onChange={(namespace) => addField(namespace, map, add)}
                />
              </Form.Item>
            </Form.Item>

            {fields.map((field, index) => (
              <Form.Item
                key={field.key}
                label=""
                style={{ marginBottom: '10px' }}
                {...formItemLayoutWithOutLabel}>
                <Form.Item {...field} validateTrigger={['onChange', 'onBlur']}>
                  <NameSpace />
                </Form.Item>

                <PlusCircleOutlined
                  onClick={() => add({}, index + 1)}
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

export default NameSpaces
