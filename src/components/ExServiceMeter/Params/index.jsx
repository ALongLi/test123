import { Param } from '@/components/ExServiceMeter/Param'
import { PlusOutlined } from '@ant-design/icons'
import { Button, Divider, Form, Typography } from 'antd'
import React from 'react'
import './index.ctc.css'
import './index.scss'
import { check, getDefaultLayout, getDefaultLayoutWithOutLabel } from './service'

const { Title } = Typography

/**
 *
 * @author ziqian.wang
 * @since 2021/10/18
 */
const Params = (props) => {
  let {
    title,
    name = 'Params',
    layout,
    options,
    map,
    defaultLayout = true,
    localOpt = false,
    checkEmpty,
    showAbnormal,
  } = props
  const formItemLayout = getDefaultLayout(layout)
  let formItemLayoutWithOutLabel = getDefaultLayoutWithOutLabel(formItemLayout)
  if (!defaultLayout) formItemLayoutWithOutLabel = {}

  const checkList = (rule, val, callback) => {
    if (checkEmpty == false) {
      return Promise.resolve()
    }
    if (!val || val.length === 0) {
      return Promise.reject('参数值为必填！')
    }
    let paramNames = val.filter((val) => val && val.paramName).map((val) => val.paramName)
    let paramDataBloodLineType = val.map((val) => val.dataBloodLineType).filter(Boolean)
    if (paramDataBloodLineType.length > 1) {
      return Promise.reject('参数血缘类型只能选择一个！')
    }
    let paramNameSet = new Set(paramNames)
    if (paramNameSet.size != paramNames.length) {
      return Promise.reject('参数名不可重复！')
    }
    return Promise.resolve()
  }

  return (
    <>
      {title && (
        <div>
          <Title level={5}>{title}</Title>
          <Divider />
        </div>
      )}

      <div className="params_container">
        <Form.List
          name={name}
          validateTrigger={['onChange', 'onBlur']}
          rules={[
            {
              validator: checkList,
            },
          ]}
          // rules={[
          //   {
          //     validator: async (rule, value) => {
          //       debugger
          //     },
          //   },
          // ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map((field, index) => (
                <Form.Item
                  key={field.key}
                  label=""
                  style={{ marginBottom: '10px', marginLeft: '10px' }}
                  {...formItemLayoutWithOutLabel}>
                  <Form.Item
                    {...field}
                    validateTrigger={['onChange', 'onBlur']}
                    label="参数名"
                    rules={[
                      {
                        validator: check,
                      },
                    ]}>
                    {/* <Param /> */}
                    <Param
                      add={add}
                      remove={remove}
                      field={field}
                      index={index}
                      localOpt={localOpt}
                      showAbnormal={showAbnormal}
                    />
                  </Form.Item>

                  {/* <PlusCircleOutlined
                    onClick={() => add({}, index + 1)}
                    className="dynamic-add-button"
                  />
                  <MinusCircleOutlined
                    onClick={() => remove(field.name)}
                    className="dynamic-delete-button"
                  /> */}
                </Form.Item>
              ))}

              <Form.Item>
                <Button id="btnAdd" type="dashed" onClick={() => add({})} icon={<PlusOutlined />}>
                  新增
                </Button>
                <Form.ErrorList errors={errors} />
              </Form.Item>
            </>
          )}
        </Form.List>
      </div>
    </>
  )
}

export default Params
