import { withNavigation } from '@/components/BasePage'
import React, { useState } from 'react'
import { view } from '@/services/event-query'
import { useAsyncEffect } from 'ahooks'
import { Card, Table, Tabs } from 'antd'
import EventPath from './components/EventPath'
import RuleDetail from './components/RuleDetail'
import { isCanOption } from '@/utils/member'
// const { TabPane } = Tabs
import './index.scss'

export default withNavigation(({ query, roles }) => {
  function callback(key) {
    setTabKey(key)
  }
  const oldLink = `http://configs.infosec.ctripcorp.com/event/${query.eventId}`

  const [tabKey, setTabKey] = useState(1)
  const [details, setDetails] = useState({})
  const [evenType, setEvenType] = useState('')

  //   const authViewIn = () => {
  //     // return <EventPath goto={.goto}  oldLink={props.oldLink}/>
  //     if (isCanOption(roles, ['system_tools_d:view'])) {
  //       return (
  //         <TabPane tab="稽核路径（开发版）" key="5">
  //           <EventPath oldLink={oldLink} dataSource={details} sync={0} roles={roles} />
  //         </TabPane>
  //       )
  //     }
  //   }

  useAsyncEffect(async () => {
    const { eventId } = query || {}
    let details = {}
    // const eventId ="b9493e74-d817-4b3f-ade0-7a55fd201db4"
    const { body } = await view(eventId)
    body.riskFact.finalResult = JSON.stringify(body?.riskFact?.finalResult)
    body.riskFact.finalResultGroupByScene = JSON.stringify(body?.riskFact?.finalResultGroupByScene)
    body.riskFact.finalResult4Async = JSON.stringify(body?.riskFact?.finalResult4Async)
    body.riskFact.finalResultGroupByScene4Async = JSON.stringify(
      body?.riskFact?.finalResultGroupByScene4Async
    )
    body.decisionFlowIndicators = body?.decisionFlowIndicators.sort(
      (a, b) => b.indicators.length - a.indicators.length
    )
    details = body
    const { nse_switch_async_request, syncEngineByPass } = details.riskFact.ext
    if (nse_switch_async_request) {
      // 场景迁移
      setEvenType('(场景迁移)')
    } else if (syncEngineByPass) {
      // 旁路
      setEvenType('(旁路)')
    } else {
      // 正式
      setEvenType('(正式)')
    }
    setDetails(details)
  }, [])
  const items = [
    {
      label: '属性列表',
      key: '1',
      children: (
        <Table
          dataSource={details?.propertyList}
          rowKey="name"
          columns={[
            {
              title: '属性名称',
              dataIndex: 'name',
              copyable: true,
              width: '20%',
            },
            {
              title: '属性描述',
              dataIndex: 'desc',
              valueType: 'select',
              width: '15%',
            },
            {
              title: '属性值',
              dataIndex: 'value',
              width: '40%',
              render: (text) => text?.toString(),
            },
            {
              title: '是否为默认值',
              dataIndex: 'isDefaultValue',
              render: (text) => text.toString(),
            },
          ]}
          pagination={false}
        />
      ),
    }, // 务必填写 key
    {
      label: '特征列表',
      key: '2',
      children: (
        <>
          <Card
            title="正式："
            bordered={false}
            style={{
              marginTop: '20px',
            }}>
            <Table
              dataSource={details?.featureMap?.[0]}
              pagination={false}
              rowKey="name"
              columns={[
                {
                  title: '特征名称',
                  dataIndex: 'name',
                  copyable: true,
                  width: '20%',
                },
                {
                  title: '特征描述',
                  dataIndex: 'desc',
                  valueType: 'select',
                  width: '15%',
                },
                {
                  title: '特征值',
                  dataIndex: 'value',
                  width: '35%',
                  render: (text) => text?.toString(),
                },

                {
                  title: '是否为默认值',
                  dataIndex: 'isDefaultValue',
                  render: (text) => text.toString(),
                },
              ]}
            />
          </Card>

          <Card
            title="异步："
            bordered={false}
            style={{
              marginTop: '20px',
            }}>
            <Table
              dataSource={details?.featureMap?.[1]}
              pagination={false}
              rowKey="name"
              columns={[
                {
                  title: '特征名称',
                  dataIndex: 'name',
                  width: '20%',
                },
                {
                  title: '特征描述',
                  dataIndex: 'desc',
                  valueType: 'select',
                  width: '15%',
                },
                {
                  title: '特征值',
                  dataIndex: 'value',
                  width: '40%',
                  render: (text) => text?.toString(),
                },
                {
                  title: '是否为默认值',
                  dataIndex: 'isDefaultValue',
                  render: (text) => text.toString(),
                },
              ]}
            />
          </Card>
        </>
      ),
    },
    {
      label: '指标列表',
      key: '3',
      children: (
        <>
          {(details?.decisionFlowIndicators || []).map((item) => {
            return (
              <Card
                title={item.flowId + '(' + (item.async ? '观察' : '正式') + ')'}
                key={item.flowId}
                bordered={false}
                style={{
                  marginTop: '20px',
                }}>
                <Table
                  dataSource={item.indicators}
                  pagination={false}
                  rowKey="name"
                  columns={[
                    {
                      title: '指标名称',
                      dataIndex: 'name',
                      copyable: true,
                      width: '20%',
                    },
                    {
                      title: '指标描述',
                      dataIndex: 'desc',
                      valueType: 'select',
                      width: '15%',
                    },
                    {
                      title: '指标值',
                      dataIndex: 'value',
                      width: '35%',
                      render: (text) => text.toString(),
                    },
                    {
                      title: '是否为默认值',
                      dataIndex: 'isDefaultValue',
                      render: (text) => text.toString(),
                    },
                  ]}
                />
              </Card>
            )
          })}
        </>
      ),
    },
    {
      label: '稽核路径',
      key: '4',
      children: (
        <>
          {tabKey == 4 && (
            <RuleDetail
              tabKey={tabKey}
              dataSource={details}
              sync={0}
              oldLink={oldLink}
              roles={roles}></RuleDetail>
          )}
        </>
      ),
    },
    isCanOption(roles, ['system_tools_d:view']) && {
      label: '稽核路径（开发版）',
      key: '5',
      children: (
        <>
          <EventPath
            tabKey={tabKey}
            oldLink={oldLink}
            dataSource={details}
            sync={0}
            roles={roles}
          />
        </>
      ),
    },
  ]
  return (
    <>
      <div className="main-con">
        <h3
          className="main-title"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingRight: '24px',
            fontSize: '16px',
          }}>
          <div>
            事件查询详情
            <span
              style={{
                color: 'red',
                display: 'inline-block',
                marginLeft: '5px',
              }}>
              {evenType}
            </span>
          </div>
          {/* <Button
            type="primary"
            onClick={() => {
              //
              if (fatEnv) {
                window.open(`http://configs.infosec.${fatEnv}.qa.nt.ctripcorp.com/event/${eventId}`)
              } else {
                window.open(`http://configs.infosec.ctripcorp.com/event/${eventId}`)
              }
            }}>
            查看旧版
          </Button> */}
        </h3>
        <div className="con-bg event-detail">
          <Tabs defaultActiveKey="1" onChange={callback} items={items}>
            {/* <TabPane tab="属性列表" key="1">
              <Table
                dataSource={details?.propertyList}
                columns={[
                  {
                    title: '属性名称',
                    dataIndex: 'name',
                    copyable: true,
                    width: '20%',
                  },
                  {
                    title: '属性描述',
                    dataIndex: 'desc',
                    valueType: 'select',
                    width: '15%',
                  },
                  {
                    title: '属性值',
                    dataIndex: 'value',
                    width: '40%',
                    render: (text) => text?.toString(),
                  },
                  {
                    title: '是否为默认值',
                    dataIndex: 'isDefaultValue',
                    render: (text) => text.toString(),
                  },
                ]}
                pagination={false}
              />
            </TabPane>
            <TabPane tab="特征列表" key="2">
              <Card
                title="正式："
                bordered={false}
                style={{
                  marginTop: '20px',
                }}>
                <Table
                  dataSource={details?.featureMap?.[0]}
                  pagination={false}
                  columns={[
                    {
                      title: '特征名称',
                      dataIndex: 'name',
                      copyable: true,
                      width: '20%',
                    },
                    {
                      title: '特征描述',
                      dataIndex: 'desc',
                      valueType: 'select',
                      width: '15%',
                    },
                    {
                      title: '特征值',
                      dataIndex: 'value',
                      width: '35%',
                      render: (text) => text?.toString(),
                    },

                    {
                      title: '是否为默认值',
                      dataIndex: 'isDefaultValue',
                      render: (text) => text.toString(),
                    },
                  ]}
                />
              </Card>

              <Card
                title="异步："
                bordered={false}
                style={{
                  marginTop: '20px',
                }}>
                <Table
                  dataSource={details?.featureMap?.[1]}
                  pagination={false}
                  columns={[
                    {
                      title: '特征名称',
                      dataIndex: 'name',
                      width: '20%',
                    },
                    {
                      title: '特征描述',
                      dataIndex: 'desc',
                      valueType: 'select',
                      width: '15%',
                    },
                    {
                      title: '特征值',
                      dataIndex: 'value',
                      width: '40%',
                      render: (text) => text?.toString(),
                    },
                    {
                      title: '是否为默认值',
                      dataIndex: 'isDefaultValue',
                      render: (text) => text.toString(),
                    },
                  ]}
                />
              </Card>
            </TabPane>

            <TabPane tab="指标列表" key="4">
              {(details?.decisionFlowIndicators || []).map((item) => {
                return (
                  <Card
                    title={item.flowId + '(' + (item.async ? '观察' : '正式') + ')'}
                    key={item.flowId}
                    bordered={false}
                    style={{
                      marginTop: '20px',
                    }}>
                    <Table
                      dataSource={item.indicators}
                      pagination={false}
                      columns={[
                        {
                          title: '指标名称',
                          dataIndex: 'name',
                          copyable: true,
                          width: '20%',
                        },
                        {
                          title: '指标描述',
                          dataIndex: 'desc',
                          valueType: 'select',
                          width: '15%',
                        },
                        {
                          title: '指标值',
                          dataIndex: 'value',
                          width: '35%',
                          render: (text) => text.toString(),
                        },
                        {
                          title: '是否为默认值',
                          dataIndex: 'isDefaultValue',
                          render: (text) => text.toString(),
                        },
                      ]}
                    />
                  </Card>
                )
              })}
            </TabPane>
            <TabPane tab="稽核路径" key="3">
              {tabKey == 3 && (
                <RuleDetail
                  dataSource={details}
                  sync={0}
                  oldLink={oldLink}
                  roles={roles}></RuleDetail>
              )}
            </TabPane>

            {authViewIn()} */}
          </Tabs>
        </div>
      </div>
    </>
  )
})
