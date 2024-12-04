import React, { useState, useEffect, useRef } from 'react'
import { Form, Card, Row, Col, Space, Button, Tag, message, notification, Modal } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'

import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { querystring } from '@ctrip/nfes-util'
import { useSetState } from 'ahooks'

import { convertListToMap } from '@/utils/common'
import { getViewDetail, getViewDetailByVersion, auditAndEnable,ruleCompile } from '@/services/bwlist/rule'

const DetailsView = ({ allEnumObj, ruleNo, goto, id }) => {
  const { listNos, listNoMap, validityUnits, statusList } = allEnumObj
  const validityUnitsEnum = convertListToMap('code', 'name', validityUnits)
  const statusEnum = convertListToMap('code', 'name', statusList)
  const actionRef = useRef()
  const [details, setDetails] = useState({}) //保存基本信息、脚本信息
  const [dataSource, setDataSource] = useState([]) //保存Table的展示数据
  const globalData = useRef() //保存Table的全部数据

  const initColumns = [
    {
      title: 'id',
      dataIndex: 'id',
      hideInTable: true
    },
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
      sorter: (a, b) => a.ruleNo.localeCompare(b.ruleNo, 'zh-CN'),
      render: (_, { ruleNo }) => <Tag color='cyan'>{ruleNo}</Tag>
    },
    {
      title: '版本号',
      dataIndex: 'ruleVersion',
      sorter: (a, b) => a.ruleVersion - b.ruleVersion,
    },
    {
      title: '类别',
      dataIndex: 'status', //?不清楚
      valueType: 'select',
      hideInSearch: true,
      sorter: (a, b) => a.status - b.status,
      valueEnum: statusEnum
    },
    {
      title: '变更',
      dataIndex: 'comment',
      sorter: (a, b) => a?.comment.localeCompare(b?.comment, 'zh-CN'),
    },
    {
      title: '有效期', //确认，好像是个枚举
      dataIndex: 'validity',
      hideInSearch: true,
      render: (_, { validity, validityUnit }) => {
        return <>{validity != 0 ? validity : null}{validityUnitsEnum?.[validityUnit]}</>
      },
      sorter: (a, b) => a?.validity - b?.validity
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 120,
      sorter: (a, b) => a.updateUserName.localeCompare(b.updateUserName, 'zh-CN'),
    },
    {
      title: '上线时间',
      dataIndex: 'releaseTime',
      hideInSearch: true,
      sorter: (a, b) =>
        new Date(a?.releaseTime).getTime() - new Date(b?.releaseTime).getTime(),
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      hideInSearch: true,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      hideInSearch: true,
      fixed: 'right',
      align: 'left',
      render: (_, { ruleNo, ruleVersion, status, id }) => (
        <Space size="middle">
          {/* <AuthWrapper auth={['ist_library:edit', 'B00000194']}> */}
          <a
            key="view"
            onClick={() => {
              goto(`/bwlist/ruleConfig/detail?type=view&id=${id}`)
            }}>
            查看
          </a>
          {/* </AuthWrapper> */}
          {/* <AuthWrapper auth={['B00000193']}> */}
          <a
            key="edit"
            onClick={() => { goto(`/bwlist/ruleConfig/detail?type=edit&id=${id}`) }}>
            编辑
          </a>
          {/* </AuthWrapper> */}
          {status == '1' && <a
            onClick={() => { reviewAndEnable(id) }}>
            审核并启用
          </a>}
        </Space>
      ),
    },
  ]

  useEffect(() => {
    ; (async () => {
      if (id) {
        let { body } = await getViewDetailByVersion({ id })
        setDetails(body?.ruleHistory)
      } else {
        let { body } = await getViewDetail({ ruleNo })
        setDetails(body?.ruleConfig)
        setDataSource(body?.histories)
        globalData.current = body?.histories
      }

    })()
  }, [])

  /**
  *
  * @param {String} editorVal  编辑器输入得内容
  */
  const onTest = async (editorVal) => {
  }
  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    const { code, message: msg } = await ruleCompile({
      listNo: details?.listNo,
      scriptBody: editorVal
    })
    code == '0' ? message.success(msg || '编译成功') : message.info(msg || '编译失败')

  }


  return (
    <>
      <Card title="基本信息" bordered={false}>
        <ProDescriptions
          actionRef={actionRef}
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={details}
          column={1}
          columns={[
            {
              title: '配置编号',
              dataIndex: 'ruleNo',
              copyable: true,
              render: (_, { ruleNo }) => <Tag color='cyan'>{ruleNo}</Tag>
            },
            {
              title: '配置描述',
              dataIndex: 'ruleDesc',
            },
            {
              title: '名单库编号',
              dataIndex: 'listNo',
            },
            {
              title: '有效期',
              dataIndex: 'validity',
              render: (_, { validity, validityUnit }) => {
                return <>{validityUnit != 0 ? validity : null}{validityUnitsEnum[validityUnit]}</>
              }
            },
            {
              title: '版本号',
              dataIndex: 'ruleVersion',
            },
          ]}>
        </ProDescriptions>
      </Card>
      <Card
        title="脚本信息"
        bordered={false}
        style={{
          marginTop: '20px',
        }}>
        <CodeEditor
          side={false}
          value={details?.scriptBody}
          onTest={onTest}
          originalScript={details?.scriptBody}
          historyType="FUNCTION"
          ruleNo={details?.funcName}
          onCompile={onCompile}
        />
      </Card>
      {!id && <Card title='版本信息'>
        <ProTable
          rowKey="id"
          dataSource={dataSource}
          columns={initColumns}
          search={false}
          options={{
            show: false,
            density: false,
            fullScreen: false,
            setting: true,
            reload: false,
            search: {
              onSearch: (value) => {
                console.log('6666', value)
                if (!value) {
                  setDataSource(globalData.current)
                } else {
                  let globalCartQuery = dataSource.filter((item, index) => {
                    let isCheck = false
                    for (let key in item) {
                      if (String(item[key]).indexOf(value) > -1) {
                        isCheck = true
                      }
                    }
                    return isCheck
                  })

                  setDataSource(globalCartQuery)
                }
              },
            },
          }}
        />
      </Card>}
    </>
  )
}
export default DetailsView