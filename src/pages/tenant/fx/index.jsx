/*
 * @Author: binbinyu
 * @Date: 2025-04-03 17:08:12
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-05-27 19:44:57
 * @FilePath: \cloudweb\src\pages\tenant\fx\index.jsx
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
import AuthWrapper from '@/components/AuthWrapper/index'
import { MyHocPage } from '@/components/BasePage'
import { typeMap } from '@/components/ProFormTree/index'
import { delAccess, getAccessTree } from '@/services/userGroup'
import { getEnvMap } from '@/utils/env'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import { Button, message, Modal, Tag } from 'antd'
import { useCallback, useRef, useState } from 'react'
import {

  saveAsyncAccess,
 
} from '@/services/userGroup'
import EditorForm from './Form'
import * as clogging from '@/utils/clogging'

const { env } = getEnvMap()

const modalLayout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
}
export const getEnumMap = (enumMap = []) => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.value) {
      newEnumMap[item?.value] = {
        text: item?.label,
      }
    }
  })
  return newEnumMap
}
const deleteChildren = (data) => {
  data.map((item) => {
    if (item?.children?.length === 0) {
      item.children = undefined
    } else {
      deleteChildren(item.children)
    }
  })
  return data
}

function TableList(props) {
  const { roles } = props
  const [editModalVisit, setEditModalVisit] = useState(false)
  const [editRowData, setEditRowData] = useState({})
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [isExpanded, setisExpanded] = useState(false)

  // 同步到子环境弹窗
  const [syncModalVisit, setSyncModalVisit] = useState(false)
  const [syncRowData, setSyncRowData] = useState({})

  const actionRef = useRef()
  const formRef = useRef()
 const  modalRef = useRef()
  const initColumns = [
    {
      title: '模块',
      dataIndex: 'moduleName',
      hideInTable: true,
    },
    {
      title: '菜单',
      dataIndex: 'menuName',
      hideInTable: true,
    },
    {
      title: '操作',
      dataIndex: 'buttonName',
      hideInTable: true,
    },
    {
      title: '功能权限名称',
      dataIndex: 'zhName',
      hideInSearch: true,
    },
    {
      title: '权限编码',
      dataIndex: 'code',
      hideInSearch: true,
    },
    {
      title: '功能权限分类',
      dataIndex: 'type',
      valueType: 'select',
      // valueEnum: typeMap,
      hideInSearch: true,
      render: (text, { type }) => {
        return <Tag color="blue">{typeMap[type]}</Tag>
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      hideInSearch: true,
      valueType: 'dateTime',
      // sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      key: 'option',
      width: 180,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (env == 'pro') {
          arr.push(
            <AuthWrapper key="edit" auth="FP29183">
              <a
                onClick={() => {
                  record.modalType = 'edit'
                  setEditRowData(record)
                  setEditModalVisit(true)
                  // onEdit(record)
                }}>
                编辑
              </a>
            </AuthWrapper>
          )
        }

       
        arr.push(
          <AuthWrapper key="delete" auth="FP29184">
            {/* <Popconfirm
            key="delete"
            title={`确认删除吗?`}
            okText="确定"
            cancelText="取消"
            onConfirm={() => {
              onDelete(record)
            }}> */}
            <a key="del" onClick={() => onDelete(record.code)}>
              删除
            </a>
            {/* </Popconfirm> */}
          </AuthWrapper>
        )
        // 只有测试环境才同步到子环境
        if(env != 'pro'){
          arr.push(
            <>
          <a
            onClick={() => {
              record.modalType = 'edit'
              setSyncRowData(record)
              setSyncModalVisit(true)
              // onEdit(record)
            }}>
            同步到子环境
          </a>
          </>
          )
        }
        return arr
      },
    },
  ]

  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await delAccess({
          code: id,
          system:'nse'
        })
        if (res.code === '0') {
          message.success('删除成功')
          actionRef.current.reload()
        }
      },
      // centered: true,
    })
  }

  const onDel = async (record) => {
    // await delTenant(record.code)
    actionRef.current.reload()
  }

  const reload = useCallback(() => {
    actionRef.current?.reload()
  }, [])

  const handleApplyChange = (visible) => {
    if (visible) {
      modalRef?.current?.resetFields()
    }
    setSyncModalVisit(visible)
  }
  const handleApply = async () => {
    // 使用 formRef 获取表单实例，并调用 validateFields 方法进行验证
    const values = await modalRef.current?.validateFields();
    console.log('values提交接口的事', values)
    const {childEnv = '' } = values || {}
    console.log("syncRowData---",syncRowData)
    const { code,type, zhName,parentCode} = syncRowData || {}
    if(!childEnv || childEnv?.indexOf('fat') == -1){
      message.error('请输入fat+子环境号')
      return
    }
    try  { 
      const res =  await saveAsyncAccess({
        code,
        type,
        zhName,
        parentCode,
        system: 'nse',
      },childEnv)
      if (res?.code === '0') {
        message.success('同步成功')
        modalRef?.current?.resetFields()
         setSyncModalVisit(false)
      }else{
        message.error(res?.message || '同步失败,请检查子环境号是否正确')
        modalRef?.current?.resetFields()
        return 
      }
    } catch (error) {
      clogging.custom({
        type: "error",
        title: "同步失败",
        message: error.message
      })
      message.error('同步失败,请检查子环境号是否正确')
      modalRef?.current?.resetFields()
      
      console.log('error', error)
      return
    }
   
    
    
    

}
 const handleConfuse = async () => {
     // 使用 formRef 获取表单实例，并调用 validateFields 方法进行验证
    modalRef?.current?.resetFields()
    setSyncModalVisit(false)
   
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          const { body } = await getAccessTree({
            ...params,
            system:'nse'
          })

          return {
            data: body || [],
            success: true,
            total: body?.length || 0,
          }
        }}
        columns={initColumns}
        pagination={false}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (env == 'pro') {
              arr.push(
                <AuthWrapper key="add" auth="FP29186">
                  <Button
                    id="btnAdd"
                    icon={<PlusOutlined />}
                    key="submit"
                    type="primary"
                    onClick={() => {
                      setEditRowData({
                        modalType: 'add',
                      })
                      setEditModalVisit(true)
                    }}>
                    新建
                  </Button>
                </AuthWrapper>
              )
            }
            return arr
          },
        }}
        manualRequest={false}
        // scroll={{
        //   x: 1300,
        // }}
        expandable={
          {
            // rowExpandable: (record) => record.children?.length > 0,
            // childrenColumnName: 'children',
            // defaultExpandAllRows: true,
            // expandedRowKeys,
            // onExpandedRowsChange: (expandedRows) => {
            //   setExpandedRowKeys(expandedRows)
            // },
          }
        }
        postData={(data) => {
          if (isExpanded) {
            setExpandedRowKeys(() => {
              let arr = []
              data.forEach((item) => {
                arr.push(item.code)
                if (item.children.length > 0) {
                  item.children.forEach((item) => {
                    arr.push(item.code)
                  })
                }
              })
              return arr
            })
          }
          setisExpanded(true)
          return deleteChildren(data)
        }}
        toolBarRender={() => []}></ProTable>
      <EditorForm
        key="EditorFormEdit"
        visible={editModalVisit}
        onVisibleChange={setEditModalVisit}
        tableRowData={editRowData}
        reload={reload}></EditorForm>

        <ModalForm
                 title={'同步到子环境'}
                 formRef={modalRef}
                 width="500px"
                 okText="提交"
                 visible={syncModalVisit}
                 onFinish={handleApply}
                 onVisibleChange={handleApplyChange}
                 {...modalLayout}
                 layout="horizontal"
                 labelAlign="left"
                 submitter={{
                   render: (_, dom) => [
                      // 自定义取消/重置按钮（如果需要）
                      <Button key="cancel" onClick={handleConfuse}>
                      取消
                    </Button>,
                     // 自定义提交按钮
                     <Button type="primary" key="submit"onClick={handleApply}>
                       同步到子环境
                     </Button>,
                    
                   ],
                 }}
                 >
                 <ProFormText
                  name="childEnv"
                  label="目标子环境（fat）"
                  placeholder="请输入目标子环境全称（带上fat）"
                  
                  rules={[{ required: true, message: '请输入' }]}
                  
                  
                 />
               </ModalForm>
        

    </>
  )
}
// function mapStateToProps(state) {
//   const {
//     featureList: { levelOneList },
//     userInfo,
//   } = state.common
//   return { levelOneList, userInfo }
// }
// export default connect(mapStateToProps)(TableList)

export default MyHocPage(TableList)
