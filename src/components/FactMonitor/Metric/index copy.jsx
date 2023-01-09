import { Checkbox, Input, Button, Select } from 'antd'
import {
  MinusCircleOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons'
import { useEffect, useRef, useState } from 'react'
import { generateUUID } from '@/util'
import { deepClone } from '@/util'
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

export const Metric = (props) => {
  //const { data = [] } = props
  const [data, setMetricData] = useState([
    {
      name: 'test',
      isshow: true,
      repet: ['v1,aaaaa&bbbb', 'v1,cccc&ddd&eee'],
      callPolice: [
        {
          container: [
            { type: 0, n: 0, x: 100 },
            { type: 0, n: 11, x: 111 },
          ],
          email: 'hhwu',
          phone: '18721775993',
          trip: 'hhwu',
          frequency: 1,
          time: 1,
        },
      ],
    },
    {
      name: 'test123',
      isshow: false,
      repet: ['v2,aaaaa&bbbb', 'v2,cccc&ddd&eee'],
      callPolice: [
        {
          container: [
            { type: 0, n: 0, x: 100 },
            { type: 0, n: 22, x: 222 },
          ],
          email: 'hhwu',
          phone: '18721775993',
          trip: 'hhwu',
          frequency: 1,
          time: 1,
        },
      ],
    },
    {
      name: 'aaa',
      isshow: true,
      repet: ['v3,aaaaa&bbbb', 'v3,cccc&ddd&eee'],
      callPolice: [
        {
          container: [{ type: 0, n: 0, x: 100 }],
          email: 'hhwu',
          phone: '18721775993',
          trip: 'hhwu',
          frequency: 1,
          time: 1,
        },
      ],
    },
  ])
  //   const data = [
  //     { name: 'test', isshow: true },
  //     { name: 'test123', isshow: false },
  //     { name: 'aaa', isshow: true },
  //   ]
  //去重操作
  const repetOpt = (type, rowIndex, repetIndex) => {
    let tempdata = deepClone(data)
    if (type == 'add') {
      tempdata[rowIndex].repet.push('00000')
    } else if (type == 'del') {
      tempdata[rowIndex].repet.splice(repetIndex, 1)
    }
    setMetricData(tempdata)
  }
  //报警操作
  const alarmOpt = (type, rowIndex, alarmIndex) => {
    let tempdata = deepClone(data)
    if (type == 'add') {
      tempdata[rowIndex].callPolice.push({
        container: [{ type: 1, n: 1, x: 101 }],
        email: 'hhwu',
        phone: '18721775993',
        trip: 'hhwu',
        frequency: 1,
        time: 1,
      })
    } else if (type == 'del') {
      tempdata[rowIndex].callPolice.splice(alarmIndex, 1)
    }
    setMetricData(tempdata)
  }
  const containerOpt = (type, rowIndex, alarmIndex, containerIndex) => {
    let tempdata = deepClone(data)
    if (type == 'add') {
      if (containerIndex != undefined) {
        //在指定行后面添加新行
        tempdata[rowIndex].callPolice[alarmIndex].container.splice(containerIndex + 1, 0, {
          type: 111,
          n: 222,
          x: 222,
        })
      } else {
        //在最末尾处加新行
        tempdata[rowIndex].callPolice[alarmIndex].container.push({ type: 888, n: 888, x: 100 })
      }
    } else if (type == 'del') {
      tempdata[rowIndex].callPolice[alarmIndex].container.splice(containerIndex, 1)
    }
    setMetricData(tempdata)
  }
  //告警内容渲染
  const renderAlarm = (rowIndex, callPolice) => {
    const view = callPolice.map((item, callIndex) => {
      const { container } = item
      const alarmView = (
        <>
          <div className="df mb20 aic">
            <div className="w80">条件：</div>
            <div className="w100b borderD9D9D9 p20 ">
              {container.map((containerItem, containerIndex) => {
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
                    <Select style={{ width: '22%', marginRight: '20px' }} defaultValue="Home">
                      <Option value="Home">N分钟命中量大于总量的X倍</Option>
                      <Option value="Company">N分钟命中量小于等于总量的X倍</Option>
                      <Option value="Company">N分钟命中量大于等于十日平均值X倍</Option>
                      <Option value="Company">N分钟命中量小于等于十日平均值X倍</Option>
                      <Option value="Company">N分钟命中量大于等于X值</Option>
                      <Option value="Company">N分钟命中量小于等于X值</Option>
                    </Select>
                    <Input
                      addonBefore="N"
                      defaultValue={containerItem.x}
                      style={{ width: '30%', marginRight: '20px' }}
                    />
                    <Input
                      addonBefore="X"
                      defaultValue={containerItem.n}
                      style={{ width: '30%', marginRight: '20px' }}
                    />
                    <PlusCircleOutlined
                      onClick={() => containerOpt('add', rowIndex, callIndex, containerIndex)}
                      className="dynamic-add-button"
                    />
                    <MinusCircleOutlined
                      onClick={() => containerOpt('del', rowIndex, callIndex, containerIndex)}
                      className="dynamic-delete-button"
                    />
                  </div>
                )
              })}

              <Button type="dashed" onClick={() => containerOpt('add', rowIndex, callIndex)}>
                新增条件
              </Button>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80">邮件通知：</div>
            <div className="w100b">
              <Input />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80">短信通知：</div>
            <div className="w100b">
              <Input />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80 tac">TP通知：</div>
            <div className="w100b">
              <Input />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w80 tac">通知频率：</div>
            <div className="w100b">
              <Input />
            </div>
          </div>
          <div className="df aic">
            <div className="w80 tac">通知时段：</div>
            <div className="w100b">
              <Input />
            </div>
          </div>
        </>
      )
      return (
        <div className="df mb20 borderD9D9D9" key={`alarm_${callIndex}`}>
          <div className="w90b left p20">{alarmView}</div>
          <div className="w10b df aic jcc">
            <Button type="primary" danger onClick={() => alarmOpt('del', rowIndex, callIndex)}>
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
      const { name, isshow, repet, callPolice } = item
      const listView = (
        <>
          <div className="df mb20 aic">
            <div className="w70 tac">名称：</div>
            <div className="w95b">
              <Input defaultValue={name} />
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">设置：</div>
            <div className="w95b">
              <Checkbox checked={isshow}>默认展示</Checkbox>
            </div>
          </div>
          <div className="df mb20 aic">
            <div className="w70 tac">去重：</div>
            <div className="w95b borderD9D9D9 p20">
              {repet.map((repetItem, repetIndex) => {
                return (
                  <div key={`repet_${index}_${repetIndex}`} className="df mb10 aic">
                    <div className="">值表达式：</div>
                    <div className="w50b mr20">
                      <Input defaultValue={repetItem} />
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
              {renderAlarm(index, callPolice)}
              <Button type="dashed" onClick={() => alarmOpt('add', index)}>
                新增报警
              </Button>
            </div>
          </div>
        </>
      )
      return (
        <div className="df mb20 borderD9D9D9" key={`metric_${index}`}>
          <div className="w90b left p20">{listView}</div>
          <div className="w10b df aic jcc">
            <Button type="primary" danger>
              删除
            </Button>
          </div>
        </div>
      )
    })
    return view
  }
  return (
    <div>
      {renderMetric()}
      <Button className="mt20" type="primary">
        新增指标
      </Button>
    </div>
  )
}
