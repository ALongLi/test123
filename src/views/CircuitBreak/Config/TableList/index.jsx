import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { TreeSelect, Button, Modal, Tag, message, Tooltip } from 'antd'
const { confirm } = Modal
import { PlusOutlined } from '@ant-design/icons'
import { isCanOption } from '@/utils/member'
import { getAllScenes } from '@/services/scenes'
import { getAllScenesInCp, queryConfigList, bacthEnable, bacthDelete } from '@/services/circuit-break'
import { computeTypeEnum, thresholdTypeEnum } from '@/config/circiutbreak'
import { useSelector } from 'react-redux'

function TableList(props) {
  const { goto, roles, eventPoint, eventPointRead, authDomains } = props
  const { webSite } = useSelector(({ common }) => {
    return { webSite: common.webSite }
  })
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
      // hideInTable: true,
      valueEnum: eventPointRead?.selectMap,
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        onChange: async (value) => {
          fetchSelect(value)
          formRef?.current?.resetFields(['sceneCode'])
        },
      },
      render: (_, { epNo }) => <Tag color="cyan">{epNo}</Tag>,
    },
    {
      title: '场景',
      dataIndex: 'sceneCode',
      valueEnum: sceneCodeEnum,
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      width: 150,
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
      dataIndex: 'riskDomain',
      valueEnum: newAuthDomains,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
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
    {
      title: '站点',
      dataIndex: 'platform',
      valueEnum: webSite.map,
    },
    // {
    //   title: '接入点',
    //   dataIndex: 'epNo',
    //   hideInSearch: true,

    // },
    // {
    //   title: '场景',
    //   dataIndex: 'scenes',
    //   hideInSearch: true,
    // },
    // {
    //   title: '风险域',
    //   dataIndex: 'riskDomains',
    //   hideInSearch: true,
    //   valueEnum: newAuthDomains,
    //   ellipsis: true,
    // },
    // {
    //   title: '熔断配置编号',
    //   dataIndex: 'configId',
    //   hideInTable: true,
    // },

    {
      title: '熔断配置编号',
      dataIndex: 'configNo',
    },
    {
      title: '熔断配置类型',
      dataIndex: 'computeType',
      hideInSearch: true,
      hideInTable: true, //nse熔断目前全是同步，目前用不到，先隐藏
      valueEnum: computeTypeEnum,
      render: (_, { computeType }) => (
        <Tag color={computeTypeEnum?.[computeType]?.color}>
          {computeTypeEnum?.[computeType]?.text}
        </Tag>
      ),
    },
    {
      title: '熔断描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '最后更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '最后更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '状态', //是否启用
      dataIndex: 'circuitBreakEnabled',
      hideInSearch: true,
      render: (_, { circuitBreakEnabled }) => (
        <Tag color={circuitBreakEnabled == true ? 'cyan' : 'red'}>
          {circuitBreakEnabled == true ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '阈值类型',
      dataIndex: 'thresholdType',
      hideInSearch: true,
      valueEnum: thresholdTypeEnum,
      render: (_, { thresholdType }) => (
        <Tag color={thresholdTypeEnum?.[thresholdType]?.color}>
          {thresholdTypeEnum?.[thresholdType]?.text}
        </Tag>
      ),
    },
    {
      title: '熔断阈值/窗口',
      dataIndex: 'perThreshold',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, { id, epNo, thresholdType, desc, configNo, circuitBreakEnabled }) => {
        let arr = []
        if (isCanOption(roles, ['rule_circuit_break:view', 'B00000170'])) {
          arr.push(
            <a
              key="view"
              href={`/circuit-break/config/details?id=${id}&type=view`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['rule_circuit_break:edit', 'B00000171'])) {
          arr.push(
            <a
              key="edit"
              href={`/circuit-break/config/details?id=${id}&type=edit`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              修改
            </a>
          )
        }
        if (isCanOption(roles, ['rule_circuit_break:view', 'B00000170'])) {
          arr.push(
            <a
              key="sample"
              href={`/circuit-break/config/sample?id=${id}&configNo=${configNo}&eventPoint=${epNo}&thresholdType=${thresholdType}&desc=${desc}`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              抽样
            </a>
          )
        }
        if (isCanOption(roles, ['rule_circuit_break:edit', 'B00000171'])) {
          if (circuitBreakEnabled === false)
            arr.push(
              <a
                key="delete"
                // href={`/circuit-break/config/details?id=${id}&type=edit`}
                onClick={() => {
                  confirm({
                    title: '确认操作？',
                    content: '确认要删除该条熔断配置？',
                    okText: '确认',
                    cancelText: '取消',
                    onOk: async () => {
                      const param = {
                        ids: [id],
                      }
                      console.log("🚀 ~ onOk: ~ param:", param)
                      const { code, message: msg } = await bacthDelete(param)
                      if (code == '0') {
                        message.success('删除成功')
                        reload()
                      } else {
                        message.error(msg)
                      }
                    },
                  })
                }}
                style={{ color: 'red' }}
                target="_blank"
                rel="noreferrer"
                id="btnFeatureDelete">
                删除
              </a>
            )
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    ; (async () => {
      const { code, body, message: msg } = await getAllScenes()
      if (code == '0') {
        let newObj = {}
        body.forEach((item) => {
          newObj[item?.key] = { text: item?.key + '-' + item?.value }
        })
        setAllSceneCodeEnum(newObj)
        setSceneCodeEnum(newObj)
      }
    })()
  }, [])

  //根据cp点切换场景
  async function fetchSelect(value) {
    const res = await getAllScenesInCp({ epNo: value })
    if (res?.code == '0') {
      let newObj = {}
      res?.body.forEach((item) => {
        newObj[item?.key] = { text: item?.key + '-' + item?.value }
      })
      setSceneCodeEnum(newObj)
    }
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  //批量启用/禁用
  const batchHandle = (enable) => {
    confirm({
      title: enable == true ? '批量启用' : '批量禁用',
      content: `确认处理${selectedRowKeys.length}条数据吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const param = {
          ids: selectedRowKeys,
          enableSwitch: enable,
        }
        const { code, message: msg } = await bacthEnable(param)
        if (code == '0') {
          message.success(enable == true ? '启用成功' : '禁用成功')
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(msg)
        }
      },
    })
  }

  const reload = () => {
    actionRef.current.reload()
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        onReset={() => {
          setSceneCodeEnum(allSceneCodeEnum)
        }}
        request={async (params, sorter) => {
          delete params.current
          delete params.pageSize
          const { data, total } = await queryConfigList(params)
          data.map((item) => {
            // item.sceneCodeTable = item.scenes
            item.thresholdType == 'absolute'
              ? (item.perThreshold = item.absoluteThreshold + '笔/' + item.statTimeRange + '分钟')
              : (item.perThreshold = item.threshold + '%/' + item.statTimeRange + '分钟')
          })
          return {
            data,
            total,
            success: true,
          }
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (isCanOption(roles, ['rule_circuit_break:edit', 'B00000171'])) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit2"
                  type="primary"
                  onClick={() => {
                    window.open(`/circuit-break/config/details?type=add`)
                  }}>
                  新建
                </Button>
              )
            }
            return arr
          },
        }}
        columns={initColumns}
        manualRequest={false}
        tableAlertRender={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['rule_circuit_break:edit', 'B00000171'])) {
            arr.push(
              ...[
                <Button
                  key="enable"
                  type="primary"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => batchHandle(true)}>
                  批量启用
                </Button>,
                <Button
                  key="disable"
                  type="danger"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => batchHandle(false)}>
                  批量禁用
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
