import { Button, Card, Table, message, Space } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import { withNavigation } from '@/components/BasePage'
import { getDetail } from '@/services/fulllink-cloud'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'
import { thresholdTypeEnum, circuitBreakerStatusEnum } from '@/config/circuitBreaker'
import { getMonitorEnum } from '@/services/fact-monitor/dashboard'

function Details({ goto, query, roles }) {
  const actionRef = useRef()
  const { ruleNo, ruleVersion } = query
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [details, setDetails] = useState({})
  const [allUser, setAllUser] = useState([])
  const [circuitBreakerColumns, setCircuitBreakerColumns] = useState([])
  const basicColumns = [
    {
      title: '编号',
      dataIndex: 'configNo',
      copyable: true,
    },
    {
      title: '开量描述',
      dataIndex: 'configDesc',
      ellipsis: true,
    },
    {
      title: '开量key值',
      dataIndex: 'keyDesc'
    },
    {
      title: '每天开量数量',
      dataIndex: 'maxRunTimes',
    },
    {
      title: '接入点',
      dataIndex: 'eventPointConfigs',
      render: (item) => {
        const columns = [
          {
            title: '接入点',
            dataIndex: 'eventPoint',
            valueType: 'select',
            valueEnum: eventPointSelectEnum,
            render: (_, { eventPoint }) => {
              return <>{eventPointSelectEnum[eventPoint]?.text}</>
            }
          },
          {
            title: '是否起始接入点',
            dataIndex: 'startEventPoint',
            render: (_, { startEventPoint }) => {
              return startEventPoint ? <>
                {startEventPoint == true ? '是' : '否'}
              </> : <>-</>
            }
          },
          {
            title: 'key值取值路径',
            dataIndex: 'keyPaths',
            render: (_, { keyPaths }) => {
              return <>{keyPaths.map((item, index) => {
                return <div key={index}>{item}</div>
              })}</>
            }
          },
        ]
        return (
          <Table
            dataSource={item}
            columns={columns}
            style={{
              width: '50%',
            }}></Table>
        )
      },
    }]
  useAsyncEffect(async () => {
    if (query?.ruleNo) {
      let { code, body, message: msg } = await getDetail(ruleNo, ruleVersion)
      if (code == '0') {
        const { circuitBreakerConfig, ...resBody } = body
        const newBody = { ...resBody, ...circuitBreakerConfig }
        setDetails({ ...newBody })
      } else {
        message.info(msg)
      }
    }
  }, [ruleNo])

  useEffect(() => {
    (async () => {
      const monitorEnum = await getMonitorEnum();
      const newObject = {};
      if (monitorEnum.body && monitorEnum.body.allUser) {
        monitorEnum.body.allUser.forEach(obj => {
          newObject[obj.key] = {
            text: obj.label
          };
        });
      }
      setAllUser(newObject)
    })()
  }, [])

  useEffect(() => {
    if (details?.circuitBreaker === false) {
      console.log('close')
      setCircuitBreakerColumns(
        [{
          title: '开启熔断',
          dataIndex: 'circuitBreaker',
          valueType: 'switch'
        },
        {
          title: '熔断状态',
          dataIndex: 'circuitBreakerStatus',
          valueEnum: circuitBreakerStatusEnum
        },
        {
          title: '备注信息',
          dataIndex: 'remark',
        }]
      )
    } else if (details?.circuitBreaker === true) {
      if (details?.thresholdType === 'percentage') {
        console.log('percentage')
        setCircuitBreakerColumns(
          [{
            title: '开启熔断',
            dataIndex: 'circuitBreaker',
            valueType: 'switch'
          },
          {
            title: '熔断状态',
            dataIndex: 'circuitBreakerStatus',
            valueEnum: circuitBreakerStatusEnum
          },
          {
            title: '阈值类型',
            dataIndex: 'thresholdType',
            valueEnum: thresholdTypeEnum
          },
          {
            title: '熔断阈值(百分比)',
            dataIndex: 'threshold',
            render: (text) => `${text}%`
          },
          {
            title: '请求量',
            dataIndex: 'requestVolume',
            render: (text) => `${text}笔`
          },
          {
            title: '统计窗口',
            dataIndex: 'timeRange',
            render: (text) => `${text}分钟`
          },
          {
            title: '告警接收人',
            dataIndex: 'receivers',
            valueType: 'checkbox',
            valueEnum: allUser,
          },
          {
            title: '备注信息',
            dataIndex: 'remark',
          }])
      } else if (details?.thresholdType === 'absolute') {
        console.log('absolute')
        setCircuitBreakerColumns(
          [{
            title: '开启熔断',
            dataIndex: 'circuitBreaker',
            valueType: 'switch'
          },
          {
            title: '熔断状态',
            dataIndex: 'circuitBreakerStatus',
            valueEnum: circuitBreakerStatusEnum
          },
          {
            title: '阈值类型',
            dataIndex: 'thresholdType',
            valueEnum: thresholdTypeEnum
          },
          {
            title: '熔断阈值(笔数)',
            dataIndex: 'absoluteThreshold',
            render: (text) => `${text}笔`
          },
          {
            title: '统计窗口',
            dataIndex: 'timeRange',
            render: (text) => `${text}分钟`
          },
          {
            title: '告警接收人',
            dataIndex: 'receivers',
            valueType: 'checkbox',
            valueEnum: allUser,
          },
          {
            title: '备注信息',
            dataIndex: 'remark',
          }])
      }
    }
  }, [details])

  return (
    <div>
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={details}
          columns={[...basicColumns, ...circuitBreakerColumns]}>
        </ProDescriptions>
      </Card>

      <CommonHistoryList
        historyType="TRIP_FULL_LINK"
        ruleNo={ruleNo}
        editAuth={isCanOption(roles, ['nse_feature:edit'])}
      />

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/tool/fulllink-cloud')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default withNavigation(Details)