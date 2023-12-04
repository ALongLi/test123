import { MinusCircleOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Checkbox, Input, Select, Space } from 'antd'
import { useEffect, useImperativeHandle, useState } from 'react'
import { Expression } from '@/components/Expression'
import { deepClone, generateUUID } from '@/utils'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import './index.ctc.css'
import './index.scss'

let tempMetricData = []
// 监控条件与统计指标
export const MonitorCon = (props) => {

  const { value = [], metricRef = {}, enumData } = props
  const [data, setMetricData] = useState(value)
  useEffect(() => {
    if( value && value.length > 0){
      tempMetricData = value
    }else{
      let tempdata = deepClone(tempMetricData)
      tempdata.push({
        alertConfigs: [],
        cacheKey: [],
        code: 'M1',
        condition: '',
        name: '',
        visible: true,
      })
      setMetricData(tempdata)
      setCountIndex(countIndex + 1)
      tempMetricData = tempdata
    }
   
  }, [])

  /*
   初始一个行索引值
   1.修改或复制时，遍历下数组中的所有code，截取出数字，取出最大的，再加1
   2.新增时(数组为空)从1开始
  */
  const genInitIndex = () => {
    let maxVal = 1
    if (value.length > 0) {
      let number = []
      value.forEach((item) => {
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
        alertConfigs: [],
        cacheKey: [],
        code: `M${countIndex}`,
        condition: '',
        name: '',
        visible: true,
      })
      console.log("tempdata---",tempdata)
      setMetricData(tempdata)
      setCountIndex(countIndex + 1)
    } else if (type == 'del') {
      tempdata.splice(index, 1)
      setMetricData(tempdata)
    } else if (type == 'copy') {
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
  //去重操作
  const repetOpt = (type, rowIndex, catchIndex, value) => {
    let tempdata = deepClone(tempMetricData)
    if (!tempdata[rowIndex].cacheKey) {
      //属性null时，先创建一个空的
      tempdata[rowIndex].cacheKey = []
    }
    if (type == 'add') {
      tempdata[rowIndex].cacheKey.push('')
    } else if (type == 'del') {
      tempdata[rowIndex].cacheKey.splice(catchIndex, 1)
    } else if (type == 'change') {
      tempdata[rowIndex].cacheKey[catchIndex] = value
      tempMetricData = tempdata //修改时仅把值临时保存起来，不更新state(防止页面不停渲染)
      return
    }
    setMetricData(tempdata)
    tempMetricData = tempdata
  }


  
  const renderMetric = () => {
    const view = data.map((item, index) => {
      //const title=
      const { name, visible, condition, cacheKey = [], alertConfigs = [] } = item
      const formatCondit = convertStrToExpression(condition)
      const listView = (
        <>
          <div className="df mb20 aic">
            <div className="w70 tac">名称：</div>
            <div className={`w95b`}>
              <Input
                defaultValue={name}
                onChange={(e) => baseChange('name', index, e.target.value)}
              />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">设置：</div>
            <div className="w95b">
              <Checkbox
                defaultChecked={visible}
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
                type={'add'}
              />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">去重：</div>
            <div className="w95b borderD9D9D9 p20">
              {cacheKey?.map((repetItem, repetIndex) => {
                return (
                  <div key={`cacheKey_${generateUUID()}`} className="df mb10 aic">
                    <div className="">值表达式：</div>
                    <div className="w50b mr20">
                      <Input
                        defaultValue={repetItem}
                        onChange={(e) => repetOpt('change', index, repetIndex, e.target.value)}
                      />
                    </div>
                    <div>
                      <Button
                        type="primary"
                        danger
                        onClick={() => repetOpt('del', index, repetIndex)}>
                        删除
                      </Button>
                    </div>
                  </div>
                )
              })}
              <Button type="dashed" onClick={() => repetOpt('add', index)} icon={<PlusOutlined />}>
                新增值表达式
              </Button>
            </div>
          </div>
         
        </>
      )
      return (
        <div
          className="df mb20 borderD9D9D9"
          style={{ borderColor: '#565656' }}
          key={`${item.code}`}>
          <div className="w90b left p20" style={{ borderRightColor: '#565656' }}>
            {listView}
          </div>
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
        </div>
      )
    })
    return view
  }
  return (
    <div>
      {renderMetric()}
      <Button className="" type="primary" onClick={() => metricOpt('add')}>
        新增指标
      </Button>
    </div>
  )
}
