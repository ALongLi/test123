import { fuzzyQueryAttribute } from '@/services/cp-manager'
import ProForm, { ProFormList } from '@ant-design/pro-form'
import { Col, Checkbox, Row, Select, Tooltip } from 'antd'
import { DeleteOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import React, { useRef, useState, useEffect } from 'react'
import './index.scss'
import { deepClone } from '@/utils'
import unionBy from 'lodash-es/unionBy'

const { Option } = Select

interface IDimensionParam {
  key?: string
  value?: string
}

const DimensionInput: React.FC<{
  value?: IDimensionParam[]
  onChange?: (value: IDimensionParam[]) => void
  dimensions: string[]
  name: string
  formEngine: any
  setDataSource: any
  dataSourceEngine: any
  isMutil: boolean
}> = ({
  value,
  onChange,
  dimensions,
  name,
  formEngine,
  setDataSource,
  dataSourceEngine,
  isMutil,
}) => {
  console.log('name---', value, formEngine.getFieldValue(name))
  console.log('isMutil', isMutil)
  const formValue = formEngine.getFieldValue(name)

  const [optionsList, setOptionsList] = useState(
    value
      ?.map(({ value }) => {
        if (value) {
          return {
            code: value?.slice(1),
            name: value?.slice(1),
          }
        }
      })
      .filter(Boolean) || []
  )
  const actionRef = useRef()
  const [inputValue, setInputValue] = useState<IDimensionParam[]>(deepClone(value) || [])
  const handleSearch = async (val: any) => {
    if (val) {
      const res = await fuzzyQueryAttribute({
        queryText: val,
        queryCategory: false,
      })
      const { code, body = [] } = res || {}
      if (code === '0') {
        setOptionsList(body)
      } else {
        setOptionsList([])
      }
    }
  }
  const handSelect = (val: any, index: number, type: string) => {
    if (inputValue[index]) {
      inputValue[index][type] = val
    } else {
      inputValue.push({
        [type]: val,
      })
    }
    // if(type = 'splitKey'){
    //   inputValue[index].splitKey = val
    // }
    onChange?.(inputValue)
  }
  const checkBoxChange = (val: object, index: number) => {
    const { target } = val || {}
    const { checked } = target || {}
    inputValue[index].splitKey = checked
    onChange?.(inputValue)
  }
  useEffect(() => {
    console.log('进入页面的value')
    setInputValue(value)
  }, [value])
  return (
    <div className="dimensions_form">
      <ProFormList
        actionRef={actionRef}
        name={[name, 'dataMap']}
        initialValue={inputValue}
        copyIconProps={false}
        deleteIconProps={false}
        creatorButtonProps={
          formValue?.multi || isMutil
            ? false
            : {
                creatorButtonText: '添加',
              }
        }
        // max={4}
        creatorRecord={{
          key: undefined,
          value: undefined,
        }}

        // itemContainerRender={(doms) => {
        //   return <ProForm.Group>{doms}</ProForm.Group>
        // }}
      >
        {(f, index, action) => {
          // console.log(f, index, action)
          return (
            <Row>
              <Col span={9}>
                <ProForm.Item
                  name="key"
                  rules={[
                    { required: true, message: '此项为必填项' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const dataMaps = formEngine.getFieldValue(name).dataMap
                        const unionDataMaps = unionBy(dataMaps, 'key')
                        if (unionDataMaps?.length == dataMaps?.length) {
                          return Promise.resolve()
                        }
                        return Promise.reject(
                          new Error(`${value.replace('dataMap.', '')}已被选择，请选择其他维度`)
                        )
                      },
                    }),
                  ]}>
                  <Select
                    placeholder="请选择"
                    showSearch
                    style={{ width: '100%' }}
                    onChange={(val) => handSelect(val, index, 'key')}
                    // allowClear
                  >
                    {dimensions?.map((item) => (
                      <Option key={item} value={'dataMap.' + item}>
                        {item}
                      </Option>
                    ))}
                  </Select>
                </ProForm.Item>
              </Col>
              <Col span={10} offset={1}>
                <ProForm.Item name="value" rules={[{ required: true, message: '此项为必填项' }]}>
                  <Select
                    placeholder="请选择"
                    showSearch
                    style={{ width: '100%' }}
                    onSearch={handleSearch}
                    onChange={(val) => handSelect(val, index, 'value')}
                    filterOption={false}

                    // allowClear
                  >
                    {optionsList.map(({ code, name, nodeType, originConfigNo }) => (
                      <Option
                        key={code}
                        value={'$' + code}
                        className={nodeType === 'CATEGORY' ? 'item_class' : ''}>
                        {`${code} | ${name}`}
                        {originConfigNo ? (
                          <span style={{ color: '#ff4d4f', marginLeft: '10px' }}>
                            替代待下线属性:{originConfigNo}
                          </span>
                        ) : null}{' '}
                      </Option>
                    ))}
                  </Select>
                </ProForm.Item>
              </Col>
              {!formValue?.multi && !isMutil && (
                <>
                  <Col span={1}>
                    <ProForm.Item name="splitKey">
                      <Checkbox
                        defaultChecked={value?.[index].splitKey}
                        style={{ marginLeft: '10px', marginTop: '2px', verticalAlign: 'middle' }}
                        onChange={(val) =>
                          handSelect(val?.target?.checked, index, 'splitKey')
                        }></Checkbox>
                    </ProForm.Item>
                  </Col>
                  <Col>
                    <Tooltip title="勾选后将按照list格式拆分为多条">
                      <div
                        style={{
                          marginLeft: '2px',
                          marginTop: '5px',
                          verticalAlign: 'middle',
                          cursor: 'pointer',
                        }}>
                        <span style={{ marginRight: '2px' }}>拆</span>
                        <QuestionCircleOutlined />
                      </div>
                    </Tooltip>
                  </Col>
                </>
              )}
              {!formValue?.multi && !isMutil && (
                <Col span={1}>
                  <Tooltip title="删除维度">
                    <DeleteOutlined
                      style={{
                        marginLeft: '8px',
                        marginTop: '8px',
                      }}
                      onClick={() => {
                        // formEngine.setFieldsValue({
                        //   [name]:{
                        //     dataMap:[{
                        //       key:undefined,value:undefined
                        //     }],
                        //   },
                        //  })
                        const findItem = dataSourceEngine.find(
                          (item: { id: string }) => item.id == name
                        )
                        findItem.dataMap.splice(index, 1)
                        //
                        onChange(findItem.dataMap)
                        setTimeout(() => {
                          setDataSource({
                            dataSourceEngine,
                          })
                          //  const vals =  formEngine.getFieldValue( name)
                        }, 0)
                        // action.remove?.(index)
                      }}
                      rev={undefined}
                    />
                  </Tooltip>
                </Col>
              )}
            </Row>
          )
        }}
      </ProFormList>
    </div>
  )
}

export default DimensionInput
