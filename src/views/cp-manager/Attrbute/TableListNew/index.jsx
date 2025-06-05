// 属性字典两套代码 金融租户用新的 其他租户用旧的
import React, { useState, useRef, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Popover } from 'antd'
import { getQConfig } from '@/services/common'
import {
  queryAttributeDictPageListNew,
  saveAttributeDict,
  addCategory,
  deleteById,
  getAttributeCategoryEnumTree,
  getAllCategories,
  getEnum
} from '@/services/cp-manager'
import { getEnumMap } from '@/utils'
import { isCanOption } from '@/utils/member'
// import { getEnumAction } from '@/redux/actions'
import { connect } from 'react-redux'
import EditUser from '../Modal/EditAttrButeNew'
import AddUser from '../Modal/AddAttrBute'

export const convertCategoriesToTreeData = (data, enumData) => {
  const processNode = (obj, level = 0, parentPath = '', parentNames = []) => {
    return Object.entries(obj).map(([key, value]) => {
      const currentPath = parentPath ? `${parentPath}/${key}` : key
      const matchedCategory = enumData.find(item => item.categoryCode === key)
      // 构建当前层级名称数组
      const currentNames = [...parentNames]
      if (matchedCategory) {
        currentNames.push(matchedCategory.categoryName || key)
      } else {
        currentNames.push(key)
      }
      const node = {
        title: currentNames.join(' - '),  // 用 - 连接所有层级名称
        value: currentPath,
      };
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        node.children = processNode(value, level + 1, currentPath, currentNames)
        node.isLeaf = node.children.length === 0;
      } else {
        node.isLeaf = true;
      }
      return node;
    });
  };
  return processNode(data || {}, 0, '', []);
};


const convertToTreeData = (sourceData, parentPath = '') => {
  return sourceData.map(item => {
    // 生成当前节点路径（使用label作为路径标识）
    const currentPath = parentPath ? `${parentPath}/${item.value}` : item.value;

    // 构建基础节点
    const node = {
      title: item.label,
      value: currentPath,
      key: item.value,
    };

    // 递归处理子节点（通过data字段判断）
    if (item.data && Array.isArray(item.data)) {
      node.children = convertToTreeData(item.data, currentPath);
      node.isLeaf = false;
    } else {
      node.isLeaf = true;
    }

    return node;
  });
};

function asyncModal({ title, content }) {
  return new Promise(function (resolve) {
    Modal.confirm({
      title,
      content,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        resolve(true)
      },
      onCancel: () => {
        resolve(false)
      },
    })
  })
}
function TableList(props) {
  const {
    attributeDataTypeSelect,
    ruleNo,
    dispatch,
    roles,
  } = props
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [approver, setApprover] = useState('')
  const [attrVisible, setAttrVisible] = useState(false)
  const [demandFormValues, setDemandFormValues] = useState({})
  const [type, setType] = useState('edit')
  const [attributeCategoryEnumTree, setAttributeCategoryEnumTree] = useState([])
  const [attributeAuditEnum, setAttributeAuditEnum] = useState([])
  const [attributeSourceEnum, setAttributeSourceEnum] = useState([])
  const actionRef = useRef()
  const formRef = useRef()
  const attributeDataTypeEnum = getEnumMap(attributeDataTypeSelect)

  useEffect(() => {
    const fetchAttributeCategoryEnumTree = async () => {
      const res = await getAttributeCategoryEnumTree()
      const res2 = await getAllCategories()
      const res3 = await getEnum()
      const res4 = await getQConfig('attrbuteApprover')
      setApprover(res4?.data?.approver || '-')
      if (res.code === '0' && res2.code === '0') {
        const treeData = convertCategoriesToTreeData(res.body, res2.body); // 传入枚举数据
        setAttributeCategoryEnumTree(treeData)
      }
      if (res3.code === '0') {
        const { attributeAuditEnum = [], attributeSourceEnum = [] } = res3.body || {}
        setAttributeAuditEnum(attributeAuditEnum)
        setAttributeSourceEnum(convertToTreeData(attributeSourceEnum))
      }
    }
    fetchAttributeCategoryEnumTree()
  }, [])

  const initColumns = [
    {
      title: '属性分类',
      dataIndex: 'multiLevelCategory',
      valueType: 'treeSelect',
      fieldProps: {
        treeData: attributeCategoryEnumTree,
        treeNodeFilterProp: 'title',
        treeDefaultExpandAll: true,
        showSearch: true,
        allowClear: true,
        fieldNames: {
          label: 'title',
          value: 'value',
          children: 'children'
        }
      }
    },
    {
      title: '属性类型',
      dataIndex: 'attributeType',
      valueType: 'select',
      hideInSearch: true,
      valueEnum: {
        Single: '单属性',
        Complex: '拼接属性',
        System: '系统属性',
      },
    },
    {
      title: '属性名称',
      dataIndex: 'code',
      initialValue: ruleNo,
    },
    {
      title: '属性描述',
      dataIndex: 'name',
    },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      hideInSearch: true,
      valueEnum: attributeDataTypeEnum,
    },
    {
      title: '属性备注',
      dataIndex: 'remark',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'auditStatus',
      hideInSearch: true,
      valueType: 'select',
      fieldProps: {
        options: attributeAuditEnum,
      },
      render: (_, record) => {
        const status = record?.auditStatus;
        const matchedEnum = attributeAuditEnum?.find(item => item.value === status);
        if (!status || !matchedEnum) return '-';

        const statusColors = {
          PROCESSING: '#faad14',
          INTIAL: '#faad14',
          REFUSE: '#ff4d4f',
          PASS: '#52c41a'
        };

        const statusIndicator = (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: statusColors[status]
              }}
            />
            {matchedEnum.label}
          </div>
        );

        // 显示审批人气泡
        if (status === 'PROCESSING' || status === 'INTIAL') {
          return (
            <Popover
              content={`审批人: ${approver || '未设置'}`}
              title="审批信息"
              trigger="hover"
            >
              {statusIndicator}
            </Popover>
          );
        }

        return statusIndicator;
      },
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        const { attributeType, isGlobal, auditStatus } = record
        let menu = [
          <a
            key="view"
            onClick={() => {
              onView(record)
            }}>
            查看
          </a>,
        ]
        if (auditStatus !== 'PROCESSING' && auditStatus !== 'INTIAL') {
          if (attributeType == 'Single' && isCanOption(roles, ['attribute_dict:edit', 'B00000029'])) {
            // 单属性
            menu = menu.concat([
              <a
                key="edit"
                onClick={() => {
                  onEdit(record)
                }}>
                修改
              </a>,
              <a
                key="delete"
                onClick={() => {
                  onDelete(record.id)
                }}>
                删除
              </a>,
            ])
          } else if (
            attributeType == 'Complex' &&
            isCanOption(roles, ['attribute_dict_complex:edit', 'B00000029'])
          ) {
            // 拼接属性
            menu = menu.concat([
              <a
                key="edit"
                onClick={() => {
                  onEdit(record)
                }}>
                修改
              </a>,
              <a
                key="delete"
                onClick={() => {
                  onDelete(record.id)
                }}>
                删除
              </a>,
            ])
          } else if (
            attributeType == 'System' &&
            !isGlobal &&
            isCanOption(roles, ['attribute_dict_complex:edit', 'B00000029', 'FP30607'])
          ) {
            // 拼接属性
            menu = menu.concat([
              <a
                key="edit"
                onClick={() => {
                  onEdit(record)
                }}>
                修改
              </a>,
              <a
                key="delete"
                onClick={() => {
                  onDelete(record.id)
                }}>
                删除
              </a>,
            ])
          }
        }
        return menu
      },
    },
  ]
  /**
   * 编辑
   * @param {*} record
   */
  const onEdit = async (record) => {
    setCreateModalVisible(true)
    setType('edit')
    setDemandFormValues({
      ...record,
      manualInputMultiLevel: record?.multiLevelCategory || {},
    })
  }
  /**
   * 查看
   * @param {} record
   */
  const onView = async (record) => {
    setCreateModalVisible(true)
    setType('view')
    setDemandFormValues({
      ...record,
      manualInputMultiLevel: record?.multiLevelCategory || {},
    })
  }
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deleteById({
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
   * 修改保存
   */
  const onSubmit = async (values) => {
    const { code, body, message: msg } = await saveAttributeDict(values)
    if (code === '0') {
      // 保存失败，有依赖属性
      const { tableResults, headMessage } = body

      if (tableResults.length > 0) {
        const { tableName, columnNames, rows } = tableResults[0] || {}
        const columns =
          columnNames?.map((name, index) => {
            return {
              title: name,
              dataIndex: name,
              key: index,
              render: (text, record) => {
                return record?.[index]
              },
            }
          }) || []
        Modal.info({
          closable: true,
          title: headMessage,
          width: '60%',
          content: (
            <div>
              <ProTable
                columns={columns}
                dataSource={rows}
                search={false}
                options={false}
                rowKey="id"
                pagination={{
                  hideOnSinglePage: false,
                }}
              />
            </div>
          ),
        })
      }

      if (body.success) {
        setCreateModalVisible(false)
        actionRef.current.reload()
        message.success('保存成功')
        return { success: true }
      } else {
        return { success: false, message: '保存失败' }
      }
    } else {
      message.error(msg)
      return { success: false, message: msg }
    }
  }
  /**
   * 添加属性
   */
  const handleAdd = async (values) => {
    const res = await addCategory(values)
    if (res.code === '0') {
      setAttrVisible(false)
      // await dispatch(getEnumAction())
      dispatch({
        type: 'SET_ATTR',
        attributeCategorySelect: {
          key: values?.categoryCode,
          value: values?.categoryName,
        },
      })
      message.success('添加成功')
    } else {
      message.error(res.message)
    }
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        actionRef={actionRef}
        formRef={formRef}
        request={(params) => {
          const processCategoryCode = (path) => {
            if (!path) return null;
            const levels = path.split('/').filter(Boolean);
            return {
              firstLevel: levels[0] || undefined,
              secondLevel: levels[1] || undefined,
              thirdLevel: levels[2] || undefined
            }
          }
          const relParams = {
            ...params,
            pageNo: params.current,
            multiLevelCategory: processCategoryCode(params?.multiLevelCategory)
          }
          delete relParams.current
          return queryAttributeDictPageListNew(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]
            if (
              isCanOption(roles, ['attribute_dict:edit', 'attribute_dict_complex:edit', 'B00000029', 'FP30607'])
            ) {
              arr.push(
                <Button
                  icon={<PlusOutlined />}
                  key="submit2"
                  type="primary"
                  onClick={() => {
                    setDemandFormValues({})
                    setType('add')
                    setCreateModalVisible(true)
                  }}>
                  新建
                </Button>
              )
            }
            return arr
          },
        }}
        manualRequest={false}
      // scroll={{
      //   x: 1300,
      // }}
      ></ProTable>
      <EditUser
        type={type}
        roles={roles}
        createModalVisible={createModalVisible}
        setAttrVisible={setAttrVisible}
        demandFormValues={demandFormValues}
        setCreateModalVisible={setCreateModalVisible}
        attributeCategoryEnumTree={attributeCategoryEnumTree}
        attributeSourceEnum={attributeSourceEnum}
        onSubmit={onSubmit}
        onCancel={() => {
          setCreateModalVisible(false)
          setDemandFormValues({})
        }}></EditUser>
      <AddUser
        attrVisible={attrVisible}
        setAttrVisible={setAttrVisible}
        onSubmit={handleAdd}
        onCancel={() => {
          setAttrVisible(false)
        }}></AddUser>
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { attributeDataTypeSelect, attributeCategorySelect },
  } = state.common
  return { attributeDataTypeSelect, attributeCategorySelect }
}
export default connect(mapStateToProps)(TableList)
