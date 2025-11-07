import React, { useState, useEffect, useRef } from 'react'
import { Card, Space, Button, Tag, message, Modal } from 'antd'
import { CodeEditor } from '@/components/CodeEditor'
import AuthWrapper from '@/components/AuthWrapper'
import ProDescriptions from '@ant-design/pro-descriptions'
import ProTable from '@ant-design/pro-table'
import { convertListToMap } from '@/utils/common'
import {
  getViewDetail,
  getViewDetailByVersion,
  auditAndEnable,
  ruleCompile,
} from '@/services/bwlist/rule'
import { ExclamationCircleOutlined } from '@ant-design/icons'

const DetailsView = ({ allEnumObj, ruleNo, goto, id }) => {
  const { validityUnits, statusList } = allEnumObj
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
      hideInTable: true,
    },
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
      sorter: (a, b) => a.ruleNo.localeCompare(b.ruleNo, 'zh-CN'),
      render: (_, { ruleNo }) => <Tag color="cyan">{ruleNo}</Tag>,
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
      valueEnum: statusEnum,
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
        return (
          <>
            {validity != 0 ? validity : null}
            {validityUnitsEnum?.[validityUnit]}
          </>
        )
      },
      sorter: (a, b) => a?.validity - b?.validity,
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
      sorter: (a, b) => new Date(a?.releaseTime).getTime() - new Date(b?.releaseTime).getTime(),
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
          <AuthWrapper auth={['list_rule:view', 'B00000190']}>
            <a
              key="view"
              onClick={() => {
                goto(`/bwlist/ruleConfig/detail?type=view&id=${id}`)
              }}>
              查看
            </a>
          </AuthWrapper>
          <AuthWrapper auth={['list_rule:edit', 'B00000203']}>
            <a
              key="edit"
              onClick={() => {
                goto(`/bwlist/ruleConfig/detail?type=edit&id=${id}`)
              }}>
              编辑
            </a>
          </AuthWrapper>
          {status == '1' && (
            <AuthWrapper auth={['list_rule:edit', 'B00000203']}>
              <a
                onClick={() => {
                  reviewAndEnable(id)
                }}>
                审核并启用
              </a>
            </AuthWrapper>
          )}
        </Space>
      ),
    },
  ]

  useEffect(() => {
    ;(async () => {
      let res
      if (id) {
        //从历史版本点进来
        res = await getViewDetailByVersion({ id })
      } else {
        //从列表页点进来
        res = await getViewDetail({ ruleNo })
      }

      const { code, body, message: msg } = res
      if (code == '0') {
        const newHistories = body?.histories?.map((item) => {
          return {
            comment: item?.comment || '',
            scriptBody: item?.ruleContent || '',
            updateAt: item?.datachangeLasttime || '',
            updateUserName: item?.updateUserName || '',
            version: item?.ruleVersion || '',
          }
        })
        setDetails({
          //不同接口的字段名不一样,兼容一下
          ...(id ? body?.ruleHistory : body?.ruleConfig),
          historyList: newHistories,
          scriptBody: id ? body?.ruleHistory?.ruleContent : body?.ruleConfig?.scriptBody,
        })
        setDataSource(body?.histories)
        !id ? (globalData.current = body?.histories) : null
      } else {
        message.info(msg || '请求出错')
      }
    })()
  }, [])

  /**
   * 审核并启用
   * @param {*} id 版本信息列表中的id
   */
  const reviewAndEnable = (id) => {
    Modal.confirm({
      title: '确认启用',
      icon: <ExclamationCircleOutlined />,
      content: <>确认要启用此版本？</>,
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await auditAndEnable({ id })
        if (res.code === '0') {
          message.success('启用成功')
          // 当前页面刷新
          let { body } = await getViewDetail({ ruleNo })
          setDetails(body?.ruleConfig)
          setDataSource(body?.histories)
          globalData.current = body?.histories
        } else {
          close()
        }
      },
    })
  }

  /**
   *编译
   * @param {String} editorVal  编辑器输入得内容
   */
  const onCompile = async (editorVal) => {
    const { code, message: msg } = await ruleCompile({
      listNo: details?.listNo,
      scriptBody: editorVal,
    })
    code == '0' ? message.success(msg || '编译成功') : message.info(msg || '编译失败')
  }

  return (
    <>
      <Card title="基本信息" variant="borderless">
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
              render: (_, { ruleNo }) => <Tag color="cyan">{ruleNo}</Tag>,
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
                return (
                  <>
                    {validityUnit != 0 ? validity : null}
                    {validityUnitsEnum[validityUnit]}
                  </>
                )
              },
            },
            {
              title: '版本号',
              dataIndex: 'ruleVersion',
            },
            id
              ? {
                  title: '变更描述',
                  dataIndex: 'comment',
                }
              : null,
          ]}></ProDescriptions>
      </Card>
      <Card
        title="脚本信息"
        variant="borderless"
        style={{
          marginTop: '20px',
        }}>
        <CodeEditor
          side={false}
          value={details?.scriptBody}
          originalScript={details?.scriptBody}
          // historyType="FUNCTION"
          historyList={details?.historyList}
          onCompile={onCompile}
          isTestBtnShow={false}
        />
      </Card>
      {!id && (
        <Card title="版本信息">
          <ProTable
            rowKey="id"
            dataSource={dataSource}
            columns={initColumns}
            search={false}
            options={{
              show: false,
              density: false,
              fullScreen: false,
              setting: false,
              reload: false,
              search: {
                onSearch: (value) => {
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
        </Card>
      )}

      <div className="details_footer">
        <Space size={'large'}>
          <Button
            onClick={() => {
              goto('/bwlist/ruleConfig')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </>
  )
}
export default DetailsView
