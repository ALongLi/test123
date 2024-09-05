import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { Button, Modal, message, Tag, List, Tooltip } from 'antd'
import { isCanOption } from '@/utils/member'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp, queryFusedConfigList, bacthRefuse } from '@/services/circuit-break'
import { ruleTypeEnum } from '@/config/circiutbreak'

const { confirm } = Modal
function TableList(props) {
  const { goto, roles, eventPoint, eventPointRead, authDomains } = props
  const newAuthDomains = {}
  authDomains?.map((item) => {
    newAuthDomains[item?.key] = item?.key + '-' + item?.value
  })
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [sceneCodeEnum, setSceneCodeEnum] = useState([])
  const [allSceneCodeEnum, setAllSceneCodeEnum] = useState([])
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'eventPoint',
      valueEnum: eventPointRead?.selectMap,
      ellipsis: true,
      hideInTable: true,
      fieldProps: {
        showSearch: true,
        allowClear: false,
        onChange: async (value) => {
          fetchSelect(value)
          formRef?.current?.resetFields(['sceneCode'])
        },
      },
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      hideInSearch: true,
      render: (_, { epNo }) => <Tag color="cyan">{epNo}</Tag>,
    },
    {
      title: '场景',
      dataIndex: 'sceneCode',
      valueEnum: sceneCodeEnum,
      hideInTable: true,
      ellipsis: true,
    },
    // {
    //   title: '场景',
    //   dataIndex: 'sceneCodeIntable',
    //   hideInSearch: true,
    // },

    {
      title: '风险域',
      dataIndex: 'riskDomain',
      valueEnum: newAuthDomains,
      hideInTable: true,
      ellipsis: true,
    },
    {
      title: '场景',
      dataIndex: 'scenes',
      hideInSearch: true,
      width: 150,
      ellipsis: true,
      render: (_, { scenes }) => {
        const len = scenes?.length
        return len && len > 0 ? (
          scenes?.map((item, i) => {
            return (
              <Tooltip title={item} key={i}>
                {item}
                <br />
              </Tooltip>
            )
          })
        ) : (
          <span>{'全部'}</span>
        )
      },
    },
    {
      title: '风险域',
      dataIndex: 'riskDomains',
      hideInSearch: true,
      valueEnum: newAuthDomains,
      ellipsis: true,
      render: (_, { riskDomains }) => {
        return riskDomains && riskDomains?.length > 0 ? (
          riskDomains?.map((item, i) => {
            // return <span key={i}>{newAuthDomains?.[item]}<br/></span>
            return (
              <Tooltip title={newAuthDomains?.[item]} key={i}>
                {newAuthDomains?.[item]}
                <br />
              </Tooltip>
            )
          })
        ) : (
          <span>{'全部'}</span>
        )
      },
    },
    // {
    //   title: '熔断配置编号',
    //   dataIndex: 'configNo',
    //   hideInTable: true,
    //   render: (_, { configId }) => <Tag color={'cyan'}>{configId}</Tag>,
    // },
    {
      title: '熔断配置编号',
      dataIndex: 'configNo',
      // hideInSearch: true,
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
      hideInSearch: true,
    },
    {
      title: '规则类型',
      dataIndex: 'ruleType',
      hideInSearch: true,
      valueEnum: ruleTypeEnum,
      render: (_, { ruleType }) => (
        <Tag color={ruleTypeEnum?.[ruleType]?.color}>{ruleTypeEnum?.[ruleType]?.text}</Tag>
      ),
    },
    {
      title: '规则编号_类型', //用于熔断，熔断必须这样配置，但是又不能显示
      dataIndex: 'ruleNoType',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '规则最后更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '规则最后操作时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['rule_circuit_break:release', 'B00000172'])) {
          arr.push(
            <Button
              type="primary"
              style={{ backgroundColor: '#108ee9', border: 'none' }}
              onClick={() => {
                confirm({
                  title: '解除熔断',
                  content: `确认解除熔断吗？`,
                  okText: '确认',
                  cancelText: '取消',
                  onOk: async () => {
                    let ruleNoParams = record?.ruleNoType
                    const startIndex = record?.ruleNoType?.indexOf('#')
                    if (startIndex !== -1) {
                      ruleNoParams = record?.ruleNoType?.substring(0, startIndex)
                    }
                    const param = {
                      ruleNos: [ruleNoParams],
                    }
                    console.log('paramr--', param, ruleNoParams, record?.ruleNoType)
                    const { code, message: msg } = await bacthRefuse(param)
                    if (code == '0') {
                      message.success('成功解除熔断')
                      reload()
                    } else {
                      message.error(msg)
                    }
                  },
                })
              }}>
              解除熔断
            </Button>
          )
        }
        return arr
      },
    },
  ]

  const reload = () => {
    actionRef.current.reload()
  }

  useEffect(() => {
    ;(async () => {
      const { code, body, message: msg } = await getAllScenes()
      if (code == '0') {
        let newObj = {}
        body.forEach((item) => {
          newObj[item?.key] = { text: item?.key + '-' + item?.value }
        })
        setSceneCodeEnum(newObj)
        setAllSceneCodeEnum(newObj)
      }
    })()
  }, [])

  //根据cp点切换场景
  async function fetchSelect(value) {
    const res = await getAllScenesInCp({ epNo: value })
    if (res?.code == '0') {
      let newObj = {}
      res?.body?.forEach((item) => {
        newObj[item?.key] = { text: item?.key + '-' + item?.value }
      })
      setSceneCodeEnum(newObj)
    }
  }

  const onSelectChange = (selectedRowKeys) => {
    console.log('selectedRowKeys---', selectedRowKeys)
    setSelectedRowKeys(selectedRowKeys)
  }

  // 批量解除熔断
  const onEnable = () => {
    console.log(selectedRowKeys)
    confirm({
      title: '批量解除熔断',
      content: `确认处理${selectedRowKeys.length}条数据吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const modifiedArr = selectedRowKeys
          ?.map((item) => {
            // 使用正则表达式匹配字符串中的部分
            const match = item.match(/(.*?)(?:#|$)/)
            if (match && match[1]) {
              return match[1]
            }
          })
          .filter((item) => item !== undefined)
        const param = {
          ruleNos: modifiedArr,
        }
        console.log('modifiedArr---', selectedRowKeys, modifiedArr)
        const { code, message: msg, data } = await bacthRefuse(param)
        if (code == '0') {
          message.success('批量熔断成功')
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(msg)
          Modal.info({
            title: '部分解除熔断失败',
            okText: '返回',
            width: 800,
            content: (
              <>
                <List
                  size="small"
                  bordered
                  dataSource={data}
                  renderItem={(item) => <List.Item>{item}</List.Item>}
                />
              </>
            ),
          })
        }
      },
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="ruleNoType"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          delete params.current
          delete params.pageSize
          const { data, total } = await queryFusedConfigList(params)
          console.log('bodydata---', data)
          const newdata = data?.map((item) => {
            return {
              ...item,
              ...item.nseCircuitBreakConfig,
              scenes: item.nseCircuitBreakConfig.scenes,
              ruleNoType: item.ruleNo + '_' + item.ruleType + '#' + item.nseCircuitBreakConfig.id,
            }
          })
          return {
            data: newdata,
            total,
            success: true,
          }
        }}
        onReset={() => {
          setSceneCodeEnum(allSceneCodeEnum)
        }}
        columns={initColumns}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['rule_circuit_break:release', 'B00000172'])) {
            arr.push(
              ...[
                <Button
                  key="enable"
                  type="danger"
                  disabled={selectedRowKeys.length === 0}
                  onClick={onEnable}>
                  批量解除熔断
                </Button>,
              ]
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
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
export default TableList
