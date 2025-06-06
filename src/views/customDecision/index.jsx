import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import { getAllScenesForCPS } from '@/services/common'
import Apply from '../FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import { useSelector } from 'react-redux'
import { getEnumMap, getNewEnumMap } from '@/utils'

import { useLocalStorageState } from 'ahooks'

import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'

import { getPageList, enableDecision, deleteDecision } from '@/services/custom-decision'
import { runtimeStatus } from '@/utils/enum'
export default function Index(props) {
  const { goto, roles, eventPointRead } = props

  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)

  const eventPointSelectEnum = getNewEnumMap(eventPointRead?.readList)
  const riskDomainSelectEnum = getEnumMap(riskDomainSelect)
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [scenes, setScenes] = useState({ list: [], map: {} })

  const [columnsStateMap, setColumnsStateMap] = useLocalStorageState('customDecisionColumnsState', {
    name: {
      show: false,
    },
  })
  // 批量上下线 --end
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      render(text, { epNo, epName }) {
        return epNo + '-' + epName
      },
      valueEnum: eventPointSelectEnum,
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCode',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options: scenes.list,
        onSearch: async (val) => {
          const { list, map } = await getAllScenesForCPS({
            epNos: [],
            ruleNo: '',
            ruleType: '',
            queryText: val,
          })
          setScenes({ list, map })
        },
      },
      hideInTable: true,
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCodes',
      width: 200,
      hideInSearch: true,
      render: (_, record) => {
        return record.sceneCodes?.map((item) => {
          return <div key={item}>{item}</div>
        })
      },
    },
    {
      title: '自定义决策结果编号',
      dataIndex: 'code',
      width: 100,
    },
    {
      title: '自定义决策结果名称',
      dataIndex: 'name',
      width: 100,
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
      width: 100,

      valueEnum: riskDomainSelectEnum,
      hideInSearch: true,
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
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      width: 100,
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      width: 100,
      // hideInTable: true,
    },
    {
      title: '脚本内容',
      dataIndex: 'scriptBody',
      hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 100,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      width: 100,
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => [
        <AuthWrapper key="view" auth={['custom_decision:view', 'B00000053']}>
          <a
            className="view"
            target="_blank"
            rel="noreferrer"
            href={`/strategy-manage/custom-decision/detailsView?ruleNo=${record.code}`}>
            查看
          </a>
        </AuthWrapper>,
        <AuthWrapper key="edit" auth={['custom_decision:edit', 'B00000054']}>
          <LinkButton
            className="copy"
            onClick={()=>{window.open(`/strategy-manage/custom-decision/details?type=copy&ruleNo=${record.code}`)}}
          >
            复制
          </LinkButton>
        </AuthWrapper>,
        <AuthWrapper key="CommonShoping" auth={['B00000074']}>
          <CommonShoping
            record={record}
            key="shopping"
            ruleCartType={'CUSTOM_DECISION'}
            reload={reload}
            ruleNo={record?.code}
          />
        </AuthWrapper>,
      ],
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'CUSTOM_DECISION',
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
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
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
    let res = await enableDecision({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message || '操作成功')
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    }
  }
  /**
   * 删除
   * @param {string} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteDecision({
          codes: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            epNos: params?.epNos ? [params.epNos] : [],
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current

          const { body } = await getPageList(relParams)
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
          // labelWidth: '110',
          labelWidth: 'auto',

          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              id="add"
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['custom_decision:edit', 'B00000054'])}
              onClick={() => {
                window.open(`/strategy-manage/custom-decision/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        columnsState={{
          value: columnsStateMap,
          onChange: setColumnsStateMap,
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1500,
        // }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => [
          <AuthWrapper key="edit" auth={['custom_decision:edit', 'B00000054']}>
            <Button
              id="batchShow"
              style={{ marginRight: '8px' }}
              disabled={selectedRowKeys.length === 0}
              onClick={handleOnline}>
              批量申请上线
            </Button>
            <Button
              id="batchOut"
              style={{ marginRight: '8px' }}
              disabled={selectedRowKeys.length === 0}
              onClick={handleOffline}>
              批量申请下线
            </Button>
            
          </AuthWrapper>,
          <AuthWrapper key="add" auth={['shopping_cart:add','B00000074']}>
            <Button
              id="addPublish"
              disabled={selectedRowKeys.length === 0}
              onClick={handleBatchAddRelease}>
              批量添加到待验证清单
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="del" auth={['custom_decision:delete', 'B00000055']}>
            <Button id="batchDelete" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
        ]}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
      {/* 批量申请上线/下线 */}
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
