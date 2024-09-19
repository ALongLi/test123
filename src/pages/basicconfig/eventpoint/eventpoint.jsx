import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Popover, Space } from 'antd'
import { useCallback, useRef, useState } from 'react'

import AuthWrapper from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { get, post } from '@/services/request'
import { useAsyncEffect } from 'ahooks'
import { Link } from 'react-router-dom'

function Index(props) {
  const { goto, eventPoint } = props
  const actionRef = useRef()
  const formRef = useRef()

  const [bizSelect, setBizSelect] = useState([])
  // 批量上下线 --end
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      width: 100,
      valueEnum: eventPoint.selectMap,
      fieldProps: {
        showSearch: true,
        // fieldNames: {
        //   value: 'bizNo',
        //   desc: 'bizName',
        // },
      },
      // sorter: (a, b) => a.epNo > b.epNo,
    },
    {
      title: '业务线',
      dataIndex: 'bizNo',
      width: 200,
      valueType: 'select',
      fieldProps: {
        options: bizSelect,
        showSearch: true,
        // fieldNames: {
        //   value: 'bizNo',
        //   desc: 'bizName',
        // },
      },
    },
    {
      title: '描述',
      dataIndex: 'funcDesc',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      valueEnum: {
        true: { text: '启用', status: 'success' },
        false: { text: '禁用', status: 'error' },
      },
      // render: (enabled, reocrd) => (
      //   <Tag color={enabled ? 'geekblue' : 'volcano'} key={`${reocrd.epNo}-enabled`}>
      //     {enabled ? '启用' : '禁用'}
      //   </Tag>
      // ),
    },
    {
      title: '所属风险域',
      dataIndex: 'riskDomains',
      hideInSearch: true,
      render: (riskDomains) => {
        if (riskDomains?.length < 3) {
          return (
            <>
              <p>{riskDomains[0]}</p>
              <p>{riskDomains[1]}</p>
            </>
          )
        } else {
          const content = (
            <div>
              {riskDomains.map((item, index) => (
                <p key={`team_${index}`}>{item}</p>
              ))}
            </div>
          )

          return (
            <Popover content={content} title="所属风险域">
              <p>{riskDomains[0]}</p>
              <p>{riskDomains[1]}</p>
            </Popover>
          )
        }

        // (
        //   <span className='wbba maw400'>TODO</span>
        // )
      },
    },

    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      align: 'left',
      hideInSearch: true,
      render: (record) => (
        <Space>
          <AuthWrapper key="more" auth={['B00000142','administrator']}>
            <Link to={`/basicconfig/detail?type=edit&epNo=${record.epNo}`}>
              <Button
                type="primary"
                className="bgcF1C40F bdcF1C40F mr0"
                size="small"
                // href={`/basicconfig/eventpoint/detail?type=edit&epNo=${record.epNo}`}
              >
                修改
              </Button>
            </Link>
          </AuthWrapper>
          {/* <AuthWrapper key="more" auth={['B00000141','administrator']}>
            <Link to={`/basicconfig/eventpoint/more?epNo=${record.epNo}`}>
              <Button
                type="primary"
                className="bgcF1C40F bdcF1C40F mr0"
                size="small"
                // href={`/basicconfig/eventpoint/more?epNo=${record.epNo}`}
              >
                更多
              </Button>
            </Link>
          </AuthWrapper> */}
          {record.enabled == true && (
            <AuthWrapper key="more" auth={['B00000250','administrator']}>
              <Button type="danger" size="small" onClick={() => disabledByEpNo(record.epNo)}>
                <a className="lookrow" name="delete">
                  禁用
                </a>
              </Button>
            </AuthWrapper>
          )}
        </Space>
      ),
    },
  ]

  const getBizSelect = async () => {
    let { body } = await get({ url: 'ep/getBizList', method: 'GET' })
    let bizSelect = []
    body.forEach((item) => {
      bizSelect.push({
        key: `Biz_${item.bizNo}`,
        value: item.bizNo,
        label: `${item.bizNo}-${item.bizName}`,
      })
    })
    setBizSelect(bizSelect)
    return bizSelect
  }

  /**
   * 禁用
   * @param {string} id
   */
  const disabledByEpNo = (epNo) => {
    Modal.confirm({
      title: '确认禁用当前记录？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await get({
          url: `ep/deleteEventPoint/${epNo}`,
          params: { epNo },
        })
        if (res.code === '0') {
          message.success(res.message || '操作成功')
          actionRef.current.reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }

  useAsyncEffect(async () => {
    getBizSelect()
  }, [])
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="funcName"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const relParams = {
            epNo: '',
            engineRoute: '',
            enabled: true,
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          const { body } = await post({
            url: 'ep/getEventPointList',
            data: relParams,
          })
          // setUrlState(params)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['base_configs:edit', 'B00000007','administrator']}>
              <Button
                id="btnAdd"
                icon={<PlusOutlined />}
                key="add"
                type="primary"
                onClick={() => {
                  goto('/basicconfig/detail?type=add')
                }}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1500,
        // }}

        tableAlertRender={false}
        // tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => (
        //   <Space size={24}>
        //     <span>
        //       已选 {selectedRowKeys.length} 项
        //       <a style={{ marginLeft: 8 }} onClick={onCleanSelected}>
        //         取消选择
        //       </a>
        //     </span>
        //   </Space>
        // )}
        toolBarRender={() => {
          let arr = [
            <Button
              id="btnAdd"
              key="add"
              type="primary"
              onClick={() => {
                goto('/basicconfig/actionlog')
              }}>
              查询日志
            </Button>,
          ]

          return arr
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    </>
  )
}

export default withNavigation(Index)
