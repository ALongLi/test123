import { MinusCircleOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Checkbox, Input, Select, Space ,Card} from 'antd'
import { useEffect, useImperativeHandle, useState } from 'react'
import { Expression } from '@/components/Expression'
import { deepClone } from '@/utils'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import './index.ctc.css'
import './index.scss'

let tempMetricData = []
   
const { Option } = Select
// 监控条件与统计指标
export const MonitorCon = (props) => {
  console.log('props子组件MonitorCon', props)
  const { value = [], metricRef = {}, enumData,type } = props

  const [data, setMetricData] = useState(value)
 

  useEffect(() => {
    if( value && value.length > 0){
      console.log('value回显-----', value)
      tempMetricData = value
      console.log("deepClone(value)--",deepClone(value))
      setMetricData( deepClone(value))
    }else{
     
      const newPushData =  [
          {
              "code": "M1",
              "name": "",
              "condition": "",
              "visible": true,
              "checkExpType": null
          }
      ]
      let tempdata = deepClone(newPushData)
      console.log("tempdata---",tempdata)
       setMetricData(tempdata)
      setCountIndex(countIndex + 1)
      tempMetricData = tempdata
      console.log('tempMetricData子组件MonitorCon', tempMetricData,data) 
    }  
   
  }, [])

  /*
   初始一个行索引值
   1.修改或复制时，遍历下数组中的所有code，截取出数字，取出最大的，再加1
   2.新增时(数组为空)从1开始
  */
  const genInitIndex = () => {
    let maxVal = 1
    if (value && value?.length > 0) {
      console.log('valueforeach-----', value)
      let number = []
      value?.forEach((item) => {
        const max = /(\d+)$/.exec(item.code)
        if (max) {
          number.push(max[1])
        }
      })
      maxVal = number.length == 0 ? 1 : Math.max(...number) + 1
    } else {
      maxVal = 1
    }

    return maxVal
  }

  const initIndex = genInitIndex() //行索引，设个初始值，后面增加时累加
  const [countIndex, setCountIndex] = useState(initIndex)

  useImperativeHandle(metricRef, () => ({
    //公开的函数
    getData: () => {
      //返回的值
      return tempMetricData
    },
  }))

  //新建一个指标规则
  const metricOpt = (type, index) => {
    console.log("countIndex---",countIndex)
    let tempdata = deepClone(tempMetricData)
    if (type == 'add') {
      tempdata.push({
        code: `M${countIndex}`,
        condition: '',
        name: '',
        visible: true,
        checkExpType:null
      })
      console.log("tempdata---",tempdata)
      setMetricData(tempdata)
      setCountIndex(countIndex + 1)
    } else if (type == 'del') {
      tempdata.splice(index, 1)
      setMetricData(tempdata)
    } else if (type == 'copy') {
      console.log("tempdata",tempdata)
      tempdata.splice(index + 1, 0, {
        ...tempdata[index],
        code: `M${countIndex}`,
      })
      setMetricData(tempdata)
      setCountIndex(countIndex + 1)
    }
    tempMetricData = tempdata
  }
  const expressChange = (data, index) => {
    tempMetricData[index].condition = convertExpressionToStr(data)
  }
  const userSearch = (inputValue, option) => {
    //console.log(inputValue, option)
    if (option.value.indexOf(inputValue) > -1 || option.label.indexOf(inputValue) > -1) {
      return true
    }
    return false
  }
  const baseChange = (key, index, value) => {
    tempMetricData[index][key] = value
    setMetricData(deepClone(tempMetricData))
  }

  
  const renderMetric = () => {
    const view = data.map((item, index) => {
      //const title=
      const { name, visible, condition,checkExpType} = item
      const formatCondit = convertStrToExpression(condition)
      const listView = (
        <>
          <div className="df mb20 aic">
            <div className="w70 tac">名称：</div>
            <div className={`w95b`}>
              <Input
                defaultValue={name}
                onChange={(e) => baseChange('name', index, e.target.value)}
                disabled={type=== "view"}
              />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">设置：</div>
            <div className="w95b">
              <Checkbox
                defaultChecked={visible}
                disabled={type=== "view"}
                onChange={(e) => baseChange('visible', index, e.target.checked)}>
                默认展示
              </Checkbox>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">指标：</div>
            <div className="w95b p20 borderD9D9D9">
              <Expression
                key={`condition_${item.code}`}
                value={formatCondit}
                onChange={(exp_data) => {
                  expressChange(exp_data, index)
                }}
                name={`${item.code}`}
                type={type}
              />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">校验规则：</div>
            <div className={`w95b`}>
              <Select
                  placeholder="请选择校验规则"
                  showSearch
                  style={{ width: '100%' }}
                  allowClear
                  defaultValue={checkExpType}
                  disabled={type=== "view"}
                  onChange={(e) => baseChange('checkExpType', index, e)}
                 >
                  {enumData?.attrExpType?.map((v) => {
                    return (
                      <Option key={v.key} value={v.value}>
                        {v.label}
                      </Option>
                    )
                  })}
                </Select>
            </div>
          </div>
        </>
      )
      return (
        <>
        <div
          className="df mb20 borderD9D9D9"
          style={{ borderColor: '#565656' }}
          key={`${item.code}`}>
          <div className="w90b left p20" style={{ borderRightColor: '#565656' }}>
            
            {listView}
          </div>
            {type != "view" && (
                <div className="w10b df aic jcc">
                <Space>
                  <Button type="primary" danger onClick={() => metricOpt('del', index)}>
                    删除
                  </Button>
                  <Button type="primary" onClick={() => metricOpt('copy', index)}>
                    复制
                  </Button>
                </Space>
              </div>
            )}
          
        </div>
        </>
      )
    })
    return view
  }
  return (
    <div>
     
      {renderMetric()}
      {type != "view" && (
        <Button className="" type="primary" onClick={() => metricOpt('add')}>
          新增指标
        </Button>
      )}
      
    </div>
  )
}
