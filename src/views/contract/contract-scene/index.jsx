import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import CommonShoping from '@/components/CommonShoping'
import { batchDel, enable, queryList } from '@/services/business-contract/bizScene'
import { batchAddRelease } from '@/services/cp-manager'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useRef, useState } from 'react'
const { confirm } = Modal
// import BloodLine from '../Modal/BloodLine'
import Apply from '@/components/Apply'
import CommonStatus from '@/components/CommonStatus'
import ContractTest from '@/components/ContractTest'
import { useSelector } from 'react-redux'
import './index.scss'

function TableList(props) {
  const { goto, roles, query } = props
  //两个path,指向同一个页面，后端请求时区分request,response，两个页面仅此区别
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  const [dataSource, setDataSource] = useState([])
  const [scenes, setScenes] = useState({})
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [testModalOpen, setTestModalOpen] = useState(false)
  const initColumns = [
    {
      title: '契约编码',
      dataIndex: 'configNo',
    },
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: true,
          mode: 'multiple',
          // 多选传数组 限制只能选一个
          onSelect: (value, option) => {
            formRef.current.setFieldValue('epNos', [value])
          },
        }
      },
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNo',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      hideInSearch: true,
    },
    {
      title: '业务契约描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 150,
      valueEnum: {
        DRAFT: '草稿',
        OFFLINE: '已下线',
        ONLINE: '已上线',
      },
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
      title: '操作',
      key: 'option',
      width: 260,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['B00000273'])) {
          const endTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
          const startTime = dayjs().subtract(15, 'minutes').format('YYYY-MM-DD HH:mm:ss')
          const analysisUrl = `/business-contract/scene/analysis?configNo=${encodeURIComponent(
            record.configNo
          )}&startTime=${encodeURIComponent(startTime)}&endTime=${encodeURIComponent(endTime)}`
          arr = [
            <a
              key="view"
              href={`/business-contract/scene/detailsView?ruleNo=${record.configNo}`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>,
            <AuthWrapper auth={['B00000274']} key="edit">
              <a
                key="copy"
                href={`/business-contract/scene/details?ruleNo=${record.configNo}&type=copy`}
                target="_blank"
                rel="noreferrer"
                id="btnFeatureDetail">
                复制
              </a>
            </AuthWrapper>,
            <a key="analysis" href={analysisUrl} target="_blank" rel="noreferrer">
              请求分析
            </a>,
          ]
          if(record.monitorId){
            //有监控，显示查看监控按钮
            arr.push(
              <a
                key="monitor"
                href={`/fact-monitor/dashboard/general/graph?id=${record.monitorId}&bypass=formal&configNo=${encodeURIComponent(record.configNo)}`}
                target="_blank"
                rel="noreferrer"
              >
               查看监控
              </a>
            )
          }
          if (record.hasChild && !record.isExpand) {
            //有子节点，具没有展开过，显示展开按钮
            arr.push(
              <a key="expand" rel="noreferrer" id="btnExpand" onClick={() => expand(record)}>
                展开一层
              </a>
            )
          }
          arr.push(
            <AuthWrapper key="handle2" auth={['B00000274']}>
              <Space>
                <CommonShoping
                  record={record}
                  key="shopping"
                  ruleCartType={'BIZ_SCENE_CONTRACT'}
                  reload={reload}
                  ruleNo={record?.configNo}
                />
              </Space>
            </AuthWrapper>
          )
        }

        return arr
      },
    },
  ]

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enable({
      ...val,
      enable: batchType === 'online' ? true : false,
      configNos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    } else {
      message.warning(res.message)
    }

    setBatchVisible(false)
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
  const onTest = () => {
    setTestModalOpen(true)
  }
  const getParentKeys = (data) => {
    return data.reduce((keys, item) => {
      if (item.children && item.children.length > 0) {
        keys.push(item.configNo)
        keys = keys.concat(getParentKeys(item.children))
      }
      return keys
    }, [])
  }

  const removeEmptyChildren = (data) => {
    return data.map((item) => {
      const newItem = { ...item }
      if (newItem.children && Array.isArray(newItem.children)) {
        if (newItem.children.length === 0) {
          delete newItem.children
        } else {
          newItem.children = removeEmptyChildren(newItem.children)
        }
      }
      return newItem
    })
  }

  const getList = async (param) => {
    const result = await queryList(param)
    if (result.code == '0') {
      //清理下children
      const cleanedData = removeEmptyChildren(result.body.data)
      //设置下expandedRowKeys
      const parentKeys = getParentKeys(cleanedData)
      setExpandedRowKeys(parentKeys)
      setDataSource(cleanedData)
    }
  }

  const expand = async (record) => {
    const { epNo, configNo } = record
    const childNode = await queryList({ rootConfigNo: configNo, epNo, pageNo: 1, pageSize: 1000 })
    if (childNode.body?.data?.length == 0) {
      return
    }
    const mergeData = (data) => {
      return data.map((item) => {
        if (item.id === record.id) {
          return {
            ...item,
            isExpand: true, //这个参数用来标识以经展开过了，展开时要做数据合并，为避免重复操作，通过该标识控制
            children: [...childNode.body.data],
          }
        } else {
          if (item.children) {
            const newChildren = mergeData(item.children)
            return {
              ...item,
              children: newChildren,
            }
          }
          return item
        }
      })
    }
    const newDataSource = mergeData(dataSource)
    setDataSource(newDataSource)
    setExpandedRowKeys([...expandedRowKeys, record?.configNo])
  }
  /**
   * 删除
   * @param {*} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await batchDel({
          // ids: selectedRowKeys,
          configNos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')

          reload()
        } else if (res.code === '1') {
          message.warning(res?.message)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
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
        ruleCartType: 'BIZ_SCENE_CONTRACT',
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
          message.success(`${res.body}` || '操作成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res.body)
          reload()
        } else {
          close()
        }
        setSelectedRowKeys([])
      },
      // centered: true,
    })
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="configNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
     
          const relParams = {
            ...params,
            pageNo: 1,
            pageSize: 10000,
            isDraft: true,
          }
          delete relParams.current
          // setUrlState(params)
          getList(relParams)
        }}
        expandable={{
          defaultExpandAllRows: true,
          indentSize: 10,
          expandedRowKeys,
          onExpand: (expanded, record) => {
            if (expanded) {
              setExpandedRowKeys([...expandedRowKeys, record?.configNo])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.configNo))
            }
          },
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          // defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="create"
              type="primary"
              id="btnFeatureAdd"
              disabled={!isCanOption(roles, ['B00000274'])}
              onClick={() => {
                window.open(`/business-contract/scene/details?type=add`)
              }}>
              新建
            </Button>,
          ],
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
          arr.push(
            ...[
              <AuthWrapper key="handle" auth={['B00000273']}>
                <Button key="test" onClick={onTest}>
                  测试
                </Button>
              </AuthWrapper>,
              <AuthWrapper key="handle" auth={['B00000275']}>
                <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                  批量删除
                </Button>
              </AuthWrapper>,
              <AuthWrapper key="handle" auth={['B00000274']}>
                <Button
                  key="show"
                  id="btnBatchOnline"
                  className="mr10"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>
                <Button
                  key="out"
                  id="btnBatchOffline"
                  className="mr10"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
                </Button>
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>
              </AuthWrapper>,
            ]
          )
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
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
      <ContractTest
        open={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        epNoEnum={eventPointRead.selectMap}
      />
    </>
  )
}

export default TableList
