import AuthWrapper from '@/components/AuthWrapper/index'
import { MyHocPage } from '@/components/BasePage'
import { typeMap } from '@/components/ProFormTree/index'
import { delAccess, getAccessTree } from '@/services/userGroup'
import { getEnvMap } from '@/utils/env'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Tag } from 'antd'
import { useCallback, useRef, useState } from 'react'
import EditorForm from './Form'
const { env } = getEnvMap()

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
        // if (env == 'pro') {
        //   arr.push(
        //     <AuthWrapper key="edit" auth="FP29183">
        //       <a
        //         onClick={() => {
        //           record.modalType = 'edit'
        //           setEditRowData(record)
        //           setEditModalVisit(true)
        //           // onEdit(record)
        //         }}>
        //         编辑
        //       </a>
        //     </AuthWrapper>
        //   )
        // }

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
            // if (env == 'pro') {
            //   arr.push(
            //     <AuthWrapper key="add" auth="FP29186">
            //       <Button
            //         id="btnAdd"
            //         icon={<PlusOutlined />}
            //         key="submit"
            //         type="primary"
            //         onClick={() => {
            //           setEditRowData({
            //             modalType: 'add',
            //           })
            //           setEditModalVisit(true)
            //         }}>
            //         新建
            //       </Button>
            //     </AuthWrapper>
            //   )
            // }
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
