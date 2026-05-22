import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { Button, Input, Select, Space, Modal, Form } from 'antd'
import { useEffect, useImperativeHandle, useState } from 'react'
import { deepClone, generateUUID } from '@/utils'
// import './index.ctc.css'
import './index.scss'
const { Option } = Select
import { createFeiShuGroup, queryFeiShuGroupList } from '@/services/fact-monitor/definition'
let tempMetricData = []
export const AlertCon = (props) => {
  const { value = [], metricRef = {}, enumData, type, attrList = [] } = props
  console.log('🚀 ~ AlertCon ~ enumData:', enumData)
  const [data, setMetricData] = useState(value)
  const [fsModalOpen, setFsModalOpen] = useState(false)
  const [fsForm] = Form.useForm()
  useEffect(() => {
    if (value && value.length > 0) {
      tempMetricData = value
      setMetricData(deepClone(value))
    } else {
      const newPushData = [
        {
          alertConfigs: [
            {
              alertConditions: [{ type: 'GTE_10AVERAGE', nparam: '', xparam: '' }],
              owner: '',
              accounts: [],
              level: '',
              chatGroups: [],
              frequency: 'FIVE_MINUTE',
              timeRange: [],
              attrExpType: '',
            },
          ],
        },
      ]
      // tempdata.push({
      //   alertConfigs: [{
      //     alertConditions: [{ type: 'GTE_10AVERAGE', nparam: '', xparam: '' }],
      //     emails: [],
      //     mobiles: [],
      //     tpGroups: [],
      //     frequency: 'FIVE_MINUTE',
      //     timeRange: [],
      //     attrExpType:''
      //   }],
      // })
      let tempdata = deepClone(newPushData)
      setMetricData(newPushData)
      setCountIndex(countIndex + 1)
      tempMetricData = tempdata
    }
  }, [value])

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

  const userSearch = (inputValue, option) => {
    //console.log(inputValue, option)
    if (option.value.indexOf(inputValue) > -1 || option.label.indexOf(inputValue) > -1) {
      return true
    }
    return false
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
        owner: '',
        accounts: [],
        level: '',
        chatGroups: [],
        frequency: 'FIVE_MINUTE',
        timeRange: [],
        attrExpType: '',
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
      const {
        alertConditions,
        owner,
        accounts,
        level,
        frequency,
        timeRange,
        attrExpType,
        chatGroups,
      } = item
      const alarmView = (
        <>
          <div className="flex mb20 items-center">
            <div className="w80">统计项：</div>
            <div className="w100%">
              <Select
                showSearch
                style={{ width: '100%' }}
                allowClear
                defaultValue={attrExpType}
                disabled={type === 'view'}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'attrExpType', value)
                }>
                {attrList?.map((v) => {
                  return (
                    <Option key={v.key} value={v.value}>
                      {v.label}
                    </Option>
                  )
                })}
              </Select>
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80">条件：</div>
            <div className="w100% border-#D9D9D9 p20 ">
              {alertConditions?.map((containerItem, containerIndex) => {
                return (
                  <div
                    className="condition-row flex relative mb20"
                    key={`container_${generateUUID()}`}
                    style={{ width: '100%' }}>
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
                      disabled={type === 'view'}
                      onChange={(val) =>
                        containerOpt('change', rowIndex, alertIndex, containerIndex, 'type', val)
                      }></Select>
                    <Input
                      addonBefore="N"
                      defaultValue={containerItem.nparam}
                      disabled={type === 'view'}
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
                      disabled={type === 'view'}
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
                    {/* {type != "view" && ()} */}
                    {type != 'view' && (
                      <Space>
                        <PlusCircleOutlined
                          onClick={() => containerOpt('add', rowIndex, alertIndex, containerIndex)}
                          className="dynamic-add-button"
                        />
                        <MinusCircleOutlined
                          onClick={() => containerOpt('del', rowIndex, alertIndex, containerIndex)}
                          className="dynamic-delete-button"
                        />
                      </Space>
                    )}
                  </div>
                )
              })}
              {type != 'view' && (
                <Button type="dashed" onClick={() => containerOpt('add', rowIndex, alertIndex)}>
                  新增条件
                </Button>
              )}
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80 text-center">Owner：</div>
            <div className="w100%">
              <Select
                showSearch
                filterOption={userSearch}
                style={{ width: '100%' }}
                options={enumData.allUser}
                defaultValue={owner || []}
                disabled={type === 'view'}
                allowClear
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'owner', value)
                }></Select>
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80 text-center">通知：</div>
            <div className="w100%">
              <Select
                showSearch
                mode="multiple"
                filterOption={userSearch}
                style={{ width: '100%' }}
                options={enumData.allUser}
                defaultValue={accounts || []}
                disabled={type === 'view'}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'accounts', value)
                }></Select>
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80 text-center">群通知：</div>
            <div className="w100%">
              <div className="flex items-center">
                <Select
                  mode="multiple"
                  style={{ flex: 1, minWidth: 0, marginRight: 8 }}
                  options={enumData.allFSGroup}
                  defaultValue={chatGroups || []}
                  disabled={type === 'view'}
                  onChange={(value) =>
                    alarmOpt('change', rowIndex, alertIndex, 'chatGroups', value)
                  }></Select>
                <Button
                  type="primary"
                  style={{ whiteSpace: 'nowrap' }}
                  onClick={() => setFsModalOpen(true)}>
                  新建群聊
                </Button>
              </div>
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80 text-center">告警等级：</div>
            <div className="w100%">
              <Select
                style={{ width: '100%' }}
                options={enumData?.alertLevel}
                defaultValue={level + '' || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'level', value)
                }></Select>
            </div>
          </div>
          <div className="flex mb20 items-center">
            <div className="w80 text-center">通知频率：</div>
            <div className="w100%">
              <Select
                style={{ width: '100%' }}
                options={enumData.alertFrequency}
                defaultValue={frequency || 'FIVE_MINUTE'}
                disabled={type === 'view'}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'frequency', value)
                }></Select>
            </div>
          </div>
          <div className="flex items-center">
            <div className="w80 text-center">通知时段：</div>
            <div className="w100%">
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                options={enumData.alertTimeRange}
                disabled={type === 'view'}
                defaultValue={timeRange || []}
                onChange={(value) =>
                  alarmOpt('change', rowIndex, alertIndex, 'timeRange', value)
                }></Select>
            </div>
          </div>
        </>
      )
      return (
        <div className="flex mb20 border-#D9D9D9" key={`alarm_${generateUUID()}`}>
          <div className="w90% left p20">{alarmView}</div>
          {type != 'view' && (
            <div className="w10% flex items-center justify-center">
              <Button type="primary" danger onClick={() => alarmOpt('del', rowIndex, alertIndex)}>
                删除
              </Button>
            </div>
          )}
        </div>
      )
    })
    return view
  }
  const renderMetric = () => {
    const view = data.map((item, index) => {
      //const title=
      const { alertConfigs = [] } = item
      const listView = (
        <>
          <div className="flex items-center">
            <div className="w70 text-center">报警：</div>
            <div className="w95% border-#D9D9D9 p20">
              {renderAlarm(index, alertConfigs)}
              {type != 'view' && (
                <Button type="dashed" onClick={() => alarmOpt('add', index)}>
                  新增报警
                </Button>
              )}
            </div>
          </div>
        </>
      )
      return (
        <div
          className="flex mb20 border-#D9D9D9"
          style={{ borderColor: '#565656' }}
          key={`${item.code}`}>
          <div className="w90% left p20" style={{ borderRightColor: '#565656' }}>
            {listView}
          </div>
        </div>
      )
    })
    return view
  }
  return (
    <div className="metric-container">
      {renderMetric()}
      <Modal
        title="新建飞书群聊"
        open={fsModalOpen}
        onCancel={() => setFsModalOpen(false)}
        onOk={async () => {
          const values = await fsForm.validateFields()
          const res = await createFeiShuGroup({
            groupId: values.groupId,
            groupName: values.groupName,
          })
          if (res?.code === '0') {
            const refresh = await queryFeiShuGroupList()
            const feishuGroups = (refresh?.body || []).map((g) => ({
              value: g.groupId,
              label: g.groupName,
            }))
            enumData.allFSGroup = feishuGroups
            setFsModalOpen(false)
            fsForm.resetFields()
          }
        }}>
        <Form form={fsForm} layout="vertical">
          <Form.Item
            name="groupId"
            label="群ID"
            rules={[{ required: true, message: '请输入群ID' }]}>
            <Input placeholder="请输入群ID" />
          </Form.Item>
          <Form.Item
            name="groupName"
            label="群名称"
            rules={[{ required: true, message: '请输入群名称' }]}>
            <Input placeholder="请输入群名称" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
