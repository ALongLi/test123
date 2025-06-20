import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Tag, Tooltip } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import { getNewEnumMap} from '@/utils'
import {getAllScenesForCPS} from '@/services/common'
import { getSelectorList, enable, del } from '@/services/flow'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import { connect } from 'react-redux'
import Apply from '../../FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { runtimeStatus } from '@/utils/enum'
function Index(props) {
  const { goto, roles, userInfo, eventPoint,eventPointRead } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [list, setList] = useState([])
  const [scenes,setScenes]=useState({list:[],map:{}})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: eventPointSelectMap,
      render: (_, record) => {
        return record.epNos.map((item) => {
          return <div key={item}>{item}</div>
        })
      },
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCode',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
        options:scenes.list,
        onSearch:async(val)=>{
          const { list,map} = await getAllScenesForCPS({epNos:[],ruleNo:'',ruleType:'',queryText:val})
          setScenes({list,map})
        }
      },
      hideInTable:true
    },
    {
      title: '场景英文名',
      dataIndex: 'sceneCodes',
      hideInSearch:true,
      render: (_, record) => {
        return record.sceneCodes?.map((item) => {
          return <div key={item}>{item}</div>
        })
      },

    },
    {
      title: '选择器名称',
      dataIndex: 'selectorNo',
      width: 260,
      render: (_, record) => {
        return (
          <Tooltip title={record.selectorNo}>
            {record.temporaryTag && <Tag color="purple">暂存</Tag>}
            <span>
              {record.selectorNo}
              {/* {record.selectorNo.length > 20
                ? `${record.selectorNo.substr(0, 20)}...`
                : record.selectorNo} */}
            </span>
          </Tooltip>
        )
      },
    },
    {
      title: '描述',
      dataIndex: 'selectorDesc',
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '执行方式',
      dataIndex: 'executeType',
      valueType: 'select',
      valueEnum: { SYNC: '正式', ASYNC: '观察' },
    },
    {
      title: '状态',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAtFrom',
      valueType: 'date',
      hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAtFrom',
      valueType: 'date',
      hideInTable: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <>
            <AuthWrapper auth={['nse_flow_selector:view','B00000185']}>
              <a
                key="edit"
                onClick={()=>{
                  window.open(`/flow/selector/detailsView?ruleNo=${record.selectorNo}`)
                }}>
                查看
              </a>
            </AuthWrapper>
            {/* <AuthWrapper auth={['nse_data_view:edit']}>
              <a
                key="copy"
                onClick={() => {
                  goto(`/flow/selector/details?type=copy&ruleNo=${record.selectorNo}`)
                }}>
                复制
              </a>
            </AuthWrapper> */}
            <AuthWrapper auth={['B00000074']}>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'FLOW_SELECTOR'}
                reload={reload}
                ruleNo={record?.selectorNo}
              />
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  // /**
  //  * 编辑
  //  * @param {object} record
  //  */
  // const onEdit = async (record) => {
  //   console.log(record)
  //   goto(`/feature-manage/data-view/detail?type=edit`)
  // }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])

  const getData = async (values = {}) => {
    const relParams = {
      ...values,
      epNos: values.epNos ? [values.epNos] : [],
      pageNo: 1,
      pageSize: 1000,
    }
    const { body = [] } = await getSelectorList(relParams)

    setList(body)
  }

  /**
   * 删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await del({
          selectorNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      // message.success(res.body || `批量${ batchType === 'online'  ? '上线' : '下线'}成功`)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else {
      message.success(res.message || `批量${batchType === 'online' ? '上线' : '下线'}失败，请重试`)
    }
  }

  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'FLOW_SELECTOR',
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
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="selectorNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          console.log(params)
         
          await getData(params)
        }}
        dataSource={list}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            arr.push(
              ...[
                ...dom.reverse(),
                <Button
                  icon={<PlusOutlined />}
                  key="submit"
                  type="primary"
                  disabled={!isCanOption(roles, ['nse_flow_selector:edit','B00000184'])}
                  onClick={() => {
                    window.open(`/flow/selector/details`)
                  }}>
                  新建
                </Button>,
              ]
            )
          
            return arr
          },
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_flow_selector:edit','B00000184'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
               
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add','B00000074'])) {
            arr.push(
              ...[
                
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_flow_selector:delete','B00000186'])) {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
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
function mapStateToProps(state) {
  const {
    featureList: { treeData },
    userInfo,
    eventPoint,
  } = state.common
  return { treeData, userInfo, eventPoint }
}
export default connect(mapStateToProps)(Index)
