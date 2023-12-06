/*
 * @Author: binbinyu
 * @Date: 2023-10-27
 * @LastEditTime: 2023-10-27
 * @LastEditors: binbinyu
 * @Description: 决策分管理 列表页
 */
import {
  riskLevelSave, // 保存
  riskLevelDel,// 删除
  getRiskLevelList,// 列表
  getRiskLevelDetail // 详情
} from '@/services/strategy-manage'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import React, { useRef, useState } from 'react'
// import { isCanOption } from '@/utils/member'
import { getDecisionCode } from '@/store/stateSlice/commonSlice'
import { connect } from 'react-redux'
import EditModal from '../Modal/EditModal'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'


function TableList(props) {
  const {
    roles,
    dispatch,
    userInfo: { currentDomain },
    eventPoint: { list },
  } = props
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [demandFormValues, setDemandFormValues] = useState({}) // 新建 编辑弹窗的数据
  const [type, setType] = useState('') //  弹窗类型
  const [expandedRowKeys, setExpandedRowKeys] = useState([]) // 表格下拉
  const [isExpanded, setisExpanded] = useState(false) //  表格下拉伸缩
  const actionRef = useRef()
  const formRef = useRef()
  // 接入点枚举值处理
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const riskDomainSelect = useSelector(({ common }) => common?.enumList?.riskDomainSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)

  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      fieldProps: {
        showSearch: true,
      },
      render: (_, record) => {
        const len = record?.epNos?.length
       return   (len && len > 0) ?(
        record?.epNos?.map((item,i) => {
          return <span key={i}>{item + (i!= len-1 ? '-' : '')}</span>
        })
       ) : (
          <span>{'default'}</span>
       )
       
      },
      valueEnum: eventPointSelectEnum,
    },
   
    {
      title: '备注',
      dataIndex: 'remark',
      hideInSearch: true,
    },
   
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      fixed: 'right',
      align: 'center',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['decision_code:edit'])) {
          arr.push(
            <a
             
              key="edit"
             
              onClick={() => {
                onEdit(record)
              }}>
              编辑
            </a>
          )
        }

        if (isCanOption(roles, ['decision_code:delete'])) {
          arr.push(
            <a
              key="delete"
              onClick={() => {
                onDelete(record?.id)
              }}>
              删除
            </a>
          )
        }
        return arr
      },
    },
  ]
  /**
   * 编辑
   * @param {object} record
   */
  const onEdit = async (record) => {
    setType('edit')
    console.log("record编辑000",record)
    setCreateModalVisible(true)
    setDemandFormValues(record)
  }
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await riskLevelDel({
          ids:[id],
        })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current.reload()
          await dispatch(getDecisionCode())
        }
      },
      // centered: true,
    })
  }
  /**
   * 修改保存
   */
  const onSubmit = async (values) => {
    let res
    if (type === 'edit') {
      res = await riskLevelSave(values)
    } else if (type === 'add') {
      res = await riskLevelSave(values)
    }
    if (res.code === '0') {
      setCreateModalVisible(false)
      await actionRef.current.reload()
      await dispatch(getDecisionCode())
      message.success('保存成功')
    }
  }
  const nestedColumns = [
    {
      title: '决策分',
      dataIndex: 'levelRange',
    },
    {
      title: '决策结果名称',
      dataIndex: 'code',
    },
    {
      title: '决策结果描述',
      dataIndex: 'name',
    },
    {
      title: '备注',
      dataIndex: 'remark',
    },
  ];

  // const handleExpand = (expanded, record) => {
  //   console.log("record--",record)
  //   if (expanded) {
  //     setExpandedRowKeys([...expandedRowKeys, record.id]);
  //   } else {
  //     setExpandedRowKeys(expandedRowKeys.filter((key) => key !== record.id));
  //   }
  // };
  const expandedRowRender = (record) => (
   
    <ProTable
      columns={nestedColumns}
      dataSource={record.descriptions}
      search={false}
      options={false}
      pagination={false}
      headerTitle={false}
      rowKey="levelRange"
      style={{marginTop:15}}
    />
  );
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const body = await getRiskLevelList(relParams)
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
            <Button
              id="addDesionCode"
              icon={<PlusOutlined />}
              key="submit"
              type="primary"
              disabled={!isCanOption(roles, ['decision_code:edit'])}
              onClick={() => {
                setDemandFormValues({})
                setType('add')
                setCreateModalVisible(true)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}// 	是否需要手动触发首次请求, 配置为true不能隐藏搜索表单
        expandable={{
          expandedRowRender,
         
          expandedRowKeys,
         // onExpand: handleExpand,
          onExpandedRowsChange: (expandedRows) => {
            setExpandedRowKeys(expandedRows)
          },
        }}
        
        
        // postData={(data) => { // 对通过 request 获取的数据进行处理
        //   console.log("postData",data)
        // }}

           // request={async (params) => {
        //   const relParams = {
        //     ...params,
        //     pageNo: params.current,
        //   }
        //   delete relParams.current
        //     const body = await getRiskLevelList(relParams)
        //     console.log("body--",body)
        //   return {
        //     data: body?.data || [],
        //     success: true,
        //     total: body?.totalCount || 0,
        //   }
        //  // return getRiskLevelList(relParams)
        // }}
        // scroll={{
        //   x: 1300,
        // }}
        // expandable={{
        //   rowExpandable: (record) => record.descriptions?.length > 0,
        //   childrenColumnName: 'descriptions',
        //   defaultExpandAllRows: true,
        //   expandedRowKeys,
        //   onExpandedRowsChange: (expandedRows) => {
        //     setExpandedRowKeys(expandedRows)
        //   },
        // }}
        // postData={(data) => {
        //   if (isExpanded) {
        //     setExpandedRowKeys(() => {
        //       let arr = []
        //       data.forEach((item) => {
        //         arr.push(item.id)
        //         if (item?.descriptions?.length > 0) {
        //           item.descriptions.forEach((item) => {
        //             arr.push(item.id)
        //           })
        //         }
        //       })
        //       return arr
        //     })
        //   }
        //   setisExpanded(true)
        //   return deleteChildren(data)
        // }}
        ></ProTable>


        
      <EditModal
        createModalVisible={createModalVisible}
        demandFormValues={demandFormValues}
        setCreateModalVisible={setCreateModalVisible}
        list = {list}
        onSubmit={onSubmit}
        type={type}
        onCancel={() => {
          setDemandFormValues({})
          setCreateModalVisible(false)
        }}></EditModal>
    </>
  )
}
function mapStateToProps(state) {
  const {
   
    userInfo,
  } = state.common
  return {  userInfo }
}
export default connect(mapStateToProps)(TableList)
