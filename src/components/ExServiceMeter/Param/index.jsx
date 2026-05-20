import React, { useState, useEffect } from 'react'
import { Input, Select } from 'antd'
import {
  MinusCircleOutlined,
  PlusOutlined,
  PlusCircleOutlined,
  DeleteOutlined,
} from '@ant-design/icons'

import { SelectBox } from '@/components/SelectBox'
import { getRequest } from '@/config/request'
import { isShow, onInputValueChange } from './service'

import './index.scss'
// import './index.ctc.css'
import ProForm, { ProFormList, ProFormSelect, ProFormText } from '@ant-design/pro-form'
import { illegalValuesOptions } from '@/views/cp-manager/AttrbuteComplex/Details'
import { cloneDeep } from 'lodash-es'

/**
 * @author ziqian.wang
 * @since 2021/10/18
 */
export const Param = (props) => {
  let {
    onChange,
    value = {},
    add,
    remove,
    field,
    index,
    localOpt = false,
    showAbnormal = false,
  } = props
  let [show, setShow] = useState(isShow(value.dataType))

  var defaultMeterParamDataTypeOptions = [
    { key: 'STRING', value: 'STRING', desc: 'STRING' },
    { key: 'DOUBLE', value: 'DOUBLE', desc: 'DOUBLE' },
    { key: 'LONG', value: 'LONG', desc: 'LONG' },
    { key: 'BOOLEAN', value: 'BOOLEAN', desc: 'BOOLEAN' },
    { key: 'Map', value: 'MAP', desc: 'MAP' },
    // { key: 'FIX', value: 'FIX', desc: 'FIX' },
  ]
  // let [meterParamDataTypeOptions, setMeterParamDataTypeOptions] = useState(
  //   defaultMeterParamDataTypeOptions
  // )
  let [paramName, setParamName] = useState(value.paramName || '')
  const illegalValues = value?.illegalValues || [
    {
      illegalValueType: 'common',
      value: '',
    },
  ]
  illegalValues?.forEach((element) => {
    element.key = element.key || 'illegalValues' + Date.now()
  })
  // useEffect(() => {
  //   if (!localOpt) {
  //     // nse 用默认值 不请求后台
  //     // let res = getRequest('configs/ex-service-meter/getMeterParamDataTypeOptions')
  //     // res.then((meterParamDataTypeOptions) =>
  //     //   setMeterParamDataTypeOptions(meterParamDataTypeOptions)
  //     // )
  //   }
  // }, [])

  return (
    <span>
      {/* <span style={{ width: '5%', marginRight: '1%' }}>参数名</span> */}
      <Input
        placeholder="小写字母，数字、下划线组合"
        style={{ width: '19%', marginRight: '1%' }}
        value={paramName}
        id={'parame_' + index}
        onChange={(e) =>
          onInputValueChange(e.target.value, 'paramName', value, onChange, setShow, setParamName)
        }
      />
      <span style={{ width: '5%', marginRight: '1%' }}>参数描述</span>
      <Input
        id={'paramDesc_' + index}
        style={{ width: '19%', marginRight: '1%' }}
        defaultValue={value ? value.paramDesc : ''}
        onChange={(e) => onInputValueChange(e.target.value, 'paramDesc', value, onChange)}
      />
      <span style={{ width: '5%', marginRight: '1%' }}>数据类型</span>
      <SelectBox
        style={{ width: '7%', marginRight: '1%' }}
        options={defaultMeterParamDataTypeOptions}
        defaultValue={value && value.dataType ? value.dataType : ''}
        allowClear={false}
        onChange={(val) => onInputValueChange(val, 'dataType', value, onChange, setShow)}
      />

      {showAbnormal && (
        <>
          <span style={{ width: '5%', marginRight: '1%' }}>血缘类型</span>
          <Select
            style={{ width: '7%', marginRight: '1%' }}
            options={[
              {
                label: '决策表名称',
                value: 'DecisionTable',
              },
              {
                label: '模型名称',
                value: 'Model',
              },
            ]}
            defaultValue={value && value.dataBloodLineType ? value.dataBloodLineType : ''}
            allowClear
            onChange={(val) => {
              onInputValueChange(val, 'dataBloodLineType', value, onChange, setShow)
            }}
          />
          {/* <div style={{ width: '5%', marginRight: '1%', display: 'inline-block' }}>异常值</div> */}
          <div
            style={{
              width: '20%',
              marginRight: '1%',
              display: 'inline-flex',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}>
            {illegalValues?.map((item, i, arr) => {
              const count = arr.length
              return (
                <>
                  <div
                    style={{
                      minWidth: '50px',
                    }}>
                    {i == 0 ? '异常值' : ''}
                  </div>
                  <div
                    key={i}
                    style={{
                      width: 'calc(100% - 50px)',
                    }}>
                    <Input.Group compact key={`${item.key}`}>
                      <Select
                        defaultValue={item.illegalValueType || 'common'}
                        onChange={(val) => {
                          illegalValues[i].illegalValueType = val
                          value.illegalValues = illegalValues
                          onChange(cloneDeep(value))
                        }}>
                        <Select.Option value="common">常规</Select.Option>
                        <Select.Option value="regex">正则</Select.Option>
                      </Select>
                      <Input
                        style={{ width: '40%' }}
                        defaultValue={item.value}
                        onChange={(e) => {
                          illegalValues[i].value = e.target.value
                          value.illegalValues = illegalValues
                          onChange(cloneDeep(value))
                        }}
                      />
                      {i == count - 1 ? (
                        <PlusCircleOutlined
                          style={{
                            marginTop: '8px',
                            marginLeft: '10px',
                            color: '#007eff',
                          }}
                          onClick={() => {
                            illegalValues.push({
                              illegalValueType: 'common',
                              value: '',
                              key: 'illegalValues' + Date.now(),
                            })
                            value.illegalValues = illegalValues
                            onChange(cloneDeep(value))
                          }}
                        />
                      ) : (
                        <DeleteOutlined
                          style={{
                            marginTop: '8px',
                            marginLeft: '10px',
                            color: '#007eff',
                          }}
                          onClick={() => {
                            illegalValues.splice(i, 1)
                            value.illegalValues = illegalValues
                            onChange(cloneDeep(value))
                          }}
                        />
                      )}
                    </Input.Group>
                  </div>
                </>
              )
            })}
          </div>
        </>
      )}
      {/* {showAbnormal && (
        <>
          <ProForm.Item label="属性异常值">
            <ProFormList
              className="propError"
              name="illegalValues"
              creatorButtonProps={{
                creatorButtonText: '新建',
                icon: false,
                type: 'link',
                style: { width: 'unset' },
              }}
              min={1}
              copyIconProps={false}
              deleteIconProps={{ tooltipText: '删除' }}
              itemRender={({ listDom, action }) => (
                <div
                  style={{
                    display: 'inline-flex',
                    marginInlineEnd: 25,
                  }}>
                  {listDom}
                  {action}
                </div>
              )}>
              <Input.Group compact>
                <ProFormSelect
                  key="useMode"
                  initialValue="common"
                  options={illegalValuesOptions}
                  width="xs"
                  name={['illegalValueType']}
                  allowClear={false}
                />
                <ProFormText allowClear={false} width="xs" name={['value']} />
              </Input.Group>
            </ProFormList>
          </ProForm.Item>
        </>
      )} */}
      {show && (
        <>
          <Input
            id={'fixValues_' + index}
            style={{ width: '20%' }}
            defaultValue={value ? value.fixValues : ''}
            onChange={(e) => onInputValueChange(e.target.value, 'fixValues', value, onChange)}
          />
          <span className="ml-1px c-#FF0000">（输入多个请用空格分隔）</span>
        </>
      )}
      <div className="dynamic-operate-button ">
        <PlusCircleOutlined onClick={() => add({}, index + 1)} />
        <MinusCircleOutlined onClick={() => remove(field.name)} />
      </div>
    </span>
  )
}
