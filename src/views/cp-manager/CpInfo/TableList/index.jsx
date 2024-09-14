/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2023-3-28
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'

import { PlusOutlined, ExclamationCircleOutlined, EllipsisOutlined } from '@ant-design/icons'
import { Button, message, Modal, Menu, Dropdown, Space } from 'antd'
import {
  querySceneContractPageList,
  deleteBySceneId,
  batchAddRelease,
  prepareCopyData,
  applyEnable,
} from '@/services/cp-manager'
import { getEnumMap, getNewEnumMap, platformEnum, platform } from '@/utils'
import { isCanOption } from '@/utils/member'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import CommonShoping from '@/components/CommonShoping'
import { runtimeStatus } from '@/utils/enum'
import AuthWrapper from '@/components/AuthWrapper'

function TableList(props) {
  const { goto, eventPointSelect, eventPointRead, riskDomainSelect, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const riskDomainSelectMap = getEnumMap(riskDomainSelect)

  //const ruleGroupSelectSelectList = getEnumList(ruleGroupSelect)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end

  const getMenu = (record) => {
    const menu = (
      <Menu>
        {isCanOption(roles, ['scene_contract:delete','B00000013']) && record?.canDel && (
          <Menu.Item key="del">
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>
          </Menu.Item>
        )}
      </Menu>
    )
    if (isCanOption(roles, ['scene_contract:delete','B00000013']) && record?.canDel) {
      return [
        {
          key: 'delete',
          label: (
            <a
              key="delete"
              onClick={() => {
                onDelete(record.id)
              }}>
              删除
            </a>
          ),
        },
      ]
    } else {
      return []
    }
    return menu
  }

  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      valueType: 'select',
      valueEnum: eventPointSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
        }
      },
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNoCn',
      hideInSearch: true,
      width: 150,
      // ellipsis: true,
    },
    {
      title: '场景中文名',
      dataIndex: 'sceneName',
      hideInSearch: true,
      // ellipsis: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCode',
      // hideInSearch: true,
      //ellipsis: true,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueType: 'select',
      valueEnum: riskDomainSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
          mode: 'multiple',
        }
      },
      hideInTable: true,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomainCn',
      hideInSearch: true,
      width: 200,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '流量比例',
      dataIndex: 'flowRatio',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: 'Trip流量比例',
      dataIndex: 'tripFlowRatio',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
      // ellipsis: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      ellipsis: true,
    },
    {
      title: '修改时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      //  ellipsis: true,
    },
    {
      title: '修改人',
      dataIndex: 'updateUserName',
      ellipsis: true,
    },
    {
      title: '脚本内容',
      dataIndex: 'propertyScript',
      hideInTable: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          <AuthWrapper key="handle" auth={['scene_contract:view','B00000011']}>
            <a
              key="view"
              href={`cp-info/details?sceneCode=${record.sceneCode}&type=view`}
              target="_blank"
              rel="noreferrer"
              // onClick={() => {
              //   goto(
              //     `cp-manager/cp-info/details?sceneCode=${record.sceneCode}&type=view`
              //   )
              // }}
            >
              查看
            </a>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['scene_contract:edit','B00000012']}>
            <Space>
              <a
                key="copy"
                onClick={() => {
                  goto(`/cp-manager/cp-info/details?sceneCode=${record.sceneCode}&type=copy`)
                }}>
                复制
              </a>
             
              <Dropdown
                menu={{
                  items: getMenu(record),
                }}
                // overlay={getMenu(record)}
                key="more">
                <a key="more">
                  <EllipsisOutlined />
                </a>
              </Dropdown>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle3" auth={['B00000074']}>
             <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'SCENE_CONTRACT'}
                reload={reload}
                ruleNo={record?.sceneCode}
              />
          </AuthWrapper>,
        ]

        return arr
      },
    },
  ]
  /**
   * 删除
   * @param {*} id
   */
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deleteBySceneId({
          id,
        })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current.reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'SCENE_CONTRACT',
        ruleNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待验证清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(`批量添加到待验证清单成功${res.body}`)
          actionRef.current.reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      sceneCodes: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    }
    setBatchVisible(false)
  }

  /**
   * 复制到测试环境
   */
  const copyToTest = async ({ epNo, sceneCode }) => {
    Modal.confirm({
      title: '确认复制到测试环境吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await prepareCopyData({
          epNo,
          sceneCode,
        })
        if (res.code === '0') {
          let res2 = await fetch(
            `http://nseconfig.backend.fat78.qa.nt.ctripcorp.com/sceneContract/copyToTestEnv`,
            {
              method: 'POST',
              mode: 'cors',
              body: JSON.stringify(res.body),
              headers: {
                'Content-Type': 'application/json',
              },
            }
          )
          const result = await res2.json()
          if (result.code === '0') {
            message.success('复制成功')
          } else {
            message.error(result.message)
          }
        } else {
          message.error(res.message)
        }
      },
      // centered: true,
    })
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="sceneCode"
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            epNos: params?.epNos ? [params.epNos] : [],
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return querySceneContractPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (platform == platformEnum.SC) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit2"
                  type="primary"
                  onClick={() => {
                    goto('/cp-manager/cp-info/details')
                  }}>
                  新建
                </Button>
              )
            }
            return arr
          },
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={({ selectedRowKeys }) => (
          <Space size={24}>
            <span>已选 {selectedRowKeys.length} 项</span>
          </Space>
        )}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        scroll={{
          x: 2000,
        }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['scene_contract:edit','B00000012']}>
            <Space>
              <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
              
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="handle2" auth={['shopping_cart:add','B00000074']}>
            <Button
                key="add"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待验证清单
              </Button>
          </AuthWrapper>,
        ]}></ProTable>

      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, riskDomainSelect },
  } = state.common
  return { eventPointSelect, riskDomainSelect }
}
export default connect(mapStateToProps)(TableList)
