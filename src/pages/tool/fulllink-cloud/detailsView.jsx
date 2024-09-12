import { Button, Card, Checkbox, Col, Table, Form, message, Row, Space } from 'antd'
import { CloseCircleOutlined, SmileOutlined } from '@ant-design/icons';
import React, { useRef, useState, useEffect } from 'react'
import { withNavigation } from '@/components/BasePage'
import { saveFullLinkConfig, getDetail } from '@/services/fulllink-cloud'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'
import CommonHistoryList from '@/components/CommonHistoryList'
import { isCanOption } from '@/utils/member'
import ProDescriptions from '@ant-design/pro-descriptions'

function Details({ goto, query, roles }) {
  const actionRef = useRef()
  const { ruleNo, type ,ruleVersion } = query
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)
  const [details, setDetails] = useState({})
  console.log('eventPointSelectEnum', eventPointSelectEnum, eventPointSelect)
  // useAsyncEffect(async () => {
  //   if (configNo) {
  //     let { code, body } = await getDetail(configNo)
  //     if (code === '0') {
  //       // form.resetFields()
  //       const { eventPointConfigs } = body
  //       const newEventPointConfigs = eventPointConfigs.map(item => {
  //         return {
  //           ...item,
  //           startEventPoint: item?.startEventPoint || false,
  //           keyPaths: item?.keyPaths ? item?.keyPaths?.join('\n') : null
  //         }
  //       })
  //       if (type == 'copy') {
  //         delete body.configNo
  //       }
  //       form.setFieldsValue({
  //         ...body,
  //         eventPointConfigs: newEventPointConfigs
  //       })
  //     }
  //   }
  // }, [configNo])

  useEffect(() => {
    ; (async () => {
      let { code, body, message: msg } = await getDetail(ruleNo,ruleVersion)
      code == '0' ? setDetails({ ...body }) : message.info(msg)
    })()
  }, [])

  return (
    <div>
      <Card title="基础信息">
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={details}
          columns={[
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
                      return <>{keyPaths.map(item => {
                        return <div>{item}</div>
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
            },
            {
              title: '备注信息',
              dataIndex: 'remark',
            },
            // {
            //   title: '变更描述',
            //   dataIndex: 'comment',
            // },
          ]}></ProDescriptions>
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