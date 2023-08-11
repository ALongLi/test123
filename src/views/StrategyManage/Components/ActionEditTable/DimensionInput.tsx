import { fuzzyQueryAttribute } from '@/services/cp-manager'
import ProForm, { ProFormList } from '@ant-design/pro-form'
import { Col, Row, Select, Tooltip } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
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
}> = ({ value, onChange, dimensions, name, formEngine, setDataSource, dataSourceEngine }) => {
  const [optionsList, setOptionsList] = useState(
    value?.map(({ value }) => {
      if(value){
        return {
          code: value?.slice(1),
          name: value?.slice(1),
        }
      }

    }).filter(Boolean) || []
  )
  const actionRef = useRef()
  const [inputValue, setInputValue] = useState<IDimensionParam[]>(deepClone(value) || [])
  console.log('inputValue', inputValue)
  const handleSearch = async (val) => {
    if (val) {
      const res = await fuzzyQueryAttribute({
        queryText: val,
        queryCategory: false,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }
  const handSelect = (val, index, type) => {
    if (inputValue[index]) {
      inputValue[index][type] = val
    } else {
      inputValue.push({
        [type]: val,
      })
    }
    onChange?.(inputValue)
  }
  useEffect(() => {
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
        creatorButtonProps={{
          creatorButtonText: '添加',
        }}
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
              <Col span={11}>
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
              <Col span={11} offset={1}>
                <ProForm.Item name="value" rules={[{ required: true, message: '此项为必填项' }]}>
                  <Select
                    placeholder="请选择"
                    showSearch
                    style={{ width: '100%' }}
                    onSearch={handleSearch}
                    onChange={(val) => handSelect(val, index, 'value')}
                    // allowClear
                  >
                    {optionsList.map((item) => (
                      <Option
                        key={item.code}
                        value={'$' + item.code}>{`${item.code || ''} | ${item?.name ||''}`}</Option>
                    ))}
                  </Select>
                </ProForm.Item>
              </Col>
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
                      const findItem = dataSourceEngine.find((item) => item.id == name)
                      findItem.dataMap.splice(index, 1)
                      //  debugger
                      onChange(findItem.dataMap)
                      setTimeout(() => {
                        setDataSource({
                          dataSourceEngine,
                        })
                        //  const vals =  formEngine.getFieldValue( name)
                      }, 0)
                      // action.remove?.(index)
                    }}
                  />
                </Tooltip>
              </Col>
              {/* <ProFormSelect
                onChange={(e) => handleInputChange(e, index)}
                placeholder={'请输入属性'}
                name="value"
                onSearch={handleSearch}
                options={optionsList}
                fieldProps={{
                  showSearch: true,
                  onSearch:handleSearch,
                  // allowClear: true,
                  optionItemRender(item) {
                    return item.code + ' | ' + item.name;
                  },
                }}>

              </ProFormSelect> */}
            </Row>
          )
        }}
      </ProFormList>
    </div>
  )
}

export default DimensionInput
