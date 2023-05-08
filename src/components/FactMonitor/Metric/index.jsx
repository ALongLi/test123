import { Checkbox, Input, Button, Select, Space } from 'antd'
import {
  MinusCircleOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons'
import { useEffect, useRef, useState, useImperativeHandle } from 'react'
//import { Expression } from '@/components/ExpressionNoForm'
import { Expression } from '@/components/Expression'
import { convertExpressionToStr, convertStrToExpression } from '@/utils/expression'
import { getMonitorEnums } from '@/services/fact-monitor/definition'
import { generateUUID, deepClone } from '@/utils'
import './index.ctc.css'
import './index.scss'

const { Option } = Select

const options = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    children: [
      {
        value: 'hangzhou',
        label: 'Hangzhou',
        children: [
          {
            value: 'xihu',
            label: 'West Lake',
          },
        ],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [
      {
        value: 'nanjing',
        label: 'Nanjing',
        children: [
          {
            value: 'zhonghuamen',
            label: 'Zhong Hua Men',
          },
        ],
      },
    ],
  },
]
let tempMetricData = []
export const Metric = (props) => {
  const { value = [], metricRef = {}, enumData } = props
  const [data, setMetricData] = useState(value)
  useEffect(() => {
    tempMetricData = value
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
  //报警设置操作
  const alarmOpt = (type, rowIndex, alarmIndex, key, value) => {
    let tempdata = deepClone(tempMetricData)
    if (!tempdata[rowIndex].alertConfigs) {
      tempdata[rowIndex].alertConfigs = []
    }
    if (type == 'add') {
      tempdata[rowIndex].alertConfigs.push({
        alertConditions: [{ type: 'GTE_10AVERAGE', nparam: '', xparam: '' }],
        emails: [],
        mobiles: [],
        tpGroups: [],
        frequency: 'FIVE_MINUTE',
        timeRange: [],
      })
    } else if (type == 'del') {
      tempdata[rowIndex].alertConfigs.splice(alarmIndex, 1)
    } else if (type == 'change') {
      tempdata[rowIndex].alertConfigs[alarmIndex][key] = value
      tempMetricData = tempdata //修改时仅把值临时保存起来，不更新state(防止页面不停渲染)
      return
    }
    setMetricData(tempdata)
    tempMetricData = tempdata
  }

  /*
  type:操作类型
  rowIndex:行索引
  alarmIndex:报警设置中的行索引
  containerIndex:报警设置中条件的行索引
  key：alertConditions中属性
  value:alertConditions中值
  */
  const containerOpt = (type, rowIndex, alarmIndex, containerIndex, key, value) => {
    let tempdata = deepClone(tempMetricData)
    if (type == 'add') {
      if (containerIndex != undefined) {
        //在指定行后面添加新行
        tempdata[rowIndex].alertConfigs[alarmIndex].alertConditions.splice(containerIndex + 1, 0, {
          type: 'GTE_10AVERAGE',
          nparam: '',
          xparam: '',
        })
      } else {
        //在最末尾处加新行
        tempdata[rowIndex].alertConfigs[alarmIndex].alertConditions.push({
          type: 'GTE_10AVERAGE',
          nparam: '',
          xparam: '',
        })
      }
    } else if (type == 'del') {
      tempdata[rowIndex].alertConfigs[alarmIndex].alertConditions.splice(containerIndex, 1)
    } else if (type == 'change') {
      tempdata[rowIndex].alertConfigs[alarmIndex].alertConditions[containerIndex][key] = value
      tempMetricData = tempdata //修改时仅把值临时保存起来，不更新state(防止页面不停渲染)
      return
    }
    setMetricData(tempdata)
    tempMetricData = tempdata
  }
  //告警内容渲染
  const renderAlarm = (rowIndex, alertConfigs) => {
    const view = alertConfigs?.map((item, alertIndex) => {
      const { alertConditions, emails, frequency, mobiles, timeRange, tpGroups } = item
      const alarmView = (
        <>
          <div className="df mb20 aic">
            <div className="w80">条件：</div>
            <div className="w100b borderD9D9D9 p20 ">
              {alertConditions?.map((containerItem, containerIndex) => {
                return (
                  <div className="df pr mb20" key={`container_${generateUUID()}`}>
                    <Input
                      defaultValue="类型"
                      disabled
                      style={{
                        width: '50px',
                        backgroundColor: '#d2d2d2 !important',
                      }}
                    />
                    <Select
                      style={{ width: '30%', marginRight: '20px' }}
                      defaultValue={containerItem.type}
                      options={enumData.alertConditionType}
                      onChange={(val) =>
                        containerOpt('change', rowIndex, alertIndex, containerIndex, 'type', val)
                      }></Select>
                    <Input
                      addonBefore="N"
                      defaultValue={containerItem.nparam}
                      onChange={(e) =>
                        containerOpt(
                          'change',
                          rowIndex,
                          alertIndex,
                          containerIndex,
                          'nparam',
                          e.target.value
                        )
                      }
                      style={{ width: '20%', marginRight: '20px' }}
                    />
                    <Input
                      addonBefore="X"
                      defaultValue={containerItem.xparam}
                      onChange={(e) =>
                        containerOpt(
                          'change',
                          rowIndex,
                          alertIndex,
                          containerIndex,
                          'xparam',
                          e.target.value
                        )
                      }
                      style={{ width: '20%', marginRight: '20px' }}
                    />
                    <PlusCircleOutlined
                      onClick={() => containerOpt('add', rowIndex, alertIndex, containerIndex)}
                      className="dynamic-add-button"
                    />
                    <MinusCircleOutlined
                      onClick={() => containerOpt('del', rowIndex, alertIndex, containerIndex)}
                      className="dynamic-delete-button"
                    />
                  </div>
                )
              })}

              <Button type="dashed" onClick={() => containerOpt('add', rowIndex, alertIndex)}>
                新增条件
              </Button>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80">邮件通知：</div>
            <div className="w100b">
              <Select
                showSearch
                filterOption={userSearch}
                mode="multiple"
                style={{ width: '100%' }}
                options={enumData.allUser}
                defaultValue={emails || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'emails', value)
                }></Select>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80">短信通知：</div>
            <div className="w100b">
              <Select
                showSearch
                mode="multiple"
                filterOption={userSearch}
                style={{ width: '100%' }}
                options={enumData.allUser}
                defaultValue={mobiles || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'mobiles', value)
                }></Select>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80 tac">TP通知：</div>
            <div className="w100b">
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                options={enumData.allTpGroup}
                defaultValue={tpGroups || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'tpGroups', value)
                }></Select>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80 tac">通知频率：</div>
            <div className="w100b">
              <Select
                style={{ width: '100%' }}
                options={enumData.alertFrequency}
                defaultValue={frequency || 'FIVE_MINUTE'}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'frequency', value)
                }></Select>
            </div>
          </div>
          <div className="df aic">
            <div className="w80 tac">通知时段：</div>
            <div className="w100b">
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                options={enumData.alertTimeRange}
                defaultValue={timeRange || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'timeRange', value)
                }></Select>
            </div>
          </div>
        </>
      )
      return (
        <div className="df mb20 borderD9D9D9" key={`alarm_${generateUUID()}`}>
          <div className="w90b left p20">{alarmView}</div>
          <div className="w10b df aic jcc">
            <Button type="primary" danger onClick={() => alarmOpt('del', rowIndex, alertIndex)}>
              删除
            </Button>
          </div>
        </div>
      )
    })
    return view
  }
  const renderMetric = () => {
    const view = data.map((item, index) => {
      //const title=
      const { name, visible, condition, cacheKey = [], alertConfigs = [] } = item
      //const formatCondit = condition ?convertStrToExpression(condition):{}
      debugger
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
                checked={visible}
                onChange={(e) => baseChange('visible', index, e.target.checked)}>
                默认展示
              </Checkbox>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">指标：</div>
            <div className="w95b p20 borderD9D9D9">
              {/* <Expression
                value={formatCondit}
                conditIndex={index}
                expressChange={expressChange}
              /> */}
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
          <div className="df aic">
            <div className="w70 tac">报警：</div>
            <div className="w95b borderD9D9D9 p20">
              {renderAlarm(index, alertConfigs)}
              <Button type="dashed" onClick={() => alarmOpt('add', index)}>
                新增报警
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
