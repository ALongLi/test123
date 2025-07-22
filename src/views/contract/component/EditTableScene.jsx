import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Button, message, TreeSelect, Select, Tooltip } from 'antd'
import { PlusOutlined, MinusOutlined, ExpandOutlined, ShrinkOutlined } from '@ant-design/icons'
import { getDetail } from '@/services/business-contract/bizScene'
import { queryFieldList } from '@/services/business-contract'
import { contractType } from './config'
import { queryList } from '@/services/business-contract/validator-configuration'
import { generateUUID } from '@/utils'
import ParamsInput from './ParamsInput'
import { getFieldTypeEnum } from '@/services/business-contract'
import './EditTableScene.scss'

function Index(props) {
  const {
    type,
    tableRef,
    validateType, //两个值REQUEST、RESPONSE
    value,
    onChange,
    epNo,
  } = props
  const [dataSource, setDataSource] = useState(value)
  const [enumVal, setEnumVal] = useState({ map: {}, list: {} })
  const [paramsEnum, setParamsEnum] = useState({})
  // 只允许单个key进入编辑
  const [editableKey, setEditableKey] = useState(null)
  const [treeData, setTreeData] = useState([])
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [fieldTypeEnum, setFieldTypeEnum] = useState([])
  const [hasUserInteracted, setHasUserInteracted] = useState(false) // 标记用户是否已经交互过
  const actionRef = useRef()
  const formRef = useRef()
  const deletingRef = useRef(false)
  const treeSelectRef = useRef()
  const [tableForm] = Form.useForm()

  useEffect(() => {
    const fetchFieldTypeEnum = async () => {
      const res = await getFieldTypeEnum()
      if (res.code == '0') {
        const { body } = res
        setFieldTypeEnum(body)
      }
    }
    fetchFieldTypeEnum()
  }, [])

  const onAdd = async (action, record) => {
    const isAdd = Number(record?.level) < 3
    if (isAdd) {
      setExpandedRowKeys(prev => [...new Set([...prev, record.id])]) //去重
      await handleAdd(action, record)
    } else {
      message.warning('默认支持最多4层嵌套')
    }
  }
  const handleAdd = async (action, record) => {
    const [list, addId] = loopDataSourceAdd(dataSource, record)
    setDataSource(list)
    // 新建行进入编辑状态
    setEditableKey(addId)
  }
  const recursiveDelete = (data, key, deletedKeys = new Set()) => {
    const result = data
      .map(item => {
        if (item.id === key) {
          deletedKeys.add(key);
          collectChildKeys(item, deletedKeys);
          return null;
        }

        const newItem = JSON.parse(JSON.stringify(item));
        if (newItem.children) {
          newItem.children = recursiveDelete(newItem.children, key, deletedKeys)[0];
          if (newItem.children.length === 0) {
            delete newItem.children;
          }
        }
        return newItem;
      })
      .filter(Boolean);

    return [result, deletedKeys];
  };

  const findRootConfigNo = (data, targetId) => {
    const traverse = (nodes, parent) => {
      for (const node of nodes) {
        if (node.id === targetId) return parent?.configNo
        if (node.children) {
          const found = traverse(node.children, node)
          if (found) return found
        }
      }
      return null
    }
    return traverse(data, null)
  }


  function collectChildKeys(node, keys) {
    if (node.children) {
      node.children.forEach(child => {
        keys.add(child.id);
        collectChildKeys(child, keys);
      });
    }
  }
  const loopDataSourceAdd = (data, record) => {
    const addId = `add_0${Date.now()}`
    const id = record?.id
    const level = record?.level

    const loopDataSource = (nodes) => {
      return nodes.map(item => {
        // 创建新对象避免引用污染
        const newItem = { ...item }

        if (newItem.id === id) {
          return {
            ...newItem,
            children: [
              ...(newItem.children || []),
              {
                id: addId,
                level: level + 1,
              }
            ]
          }
        }
        if (newItem.children) {
          newItem.children = loopDataSource(newItem.children)

          if (newItem.children.length === 0) {
            delete newItem.children
          }
        }

        return newItem
      })
    }

    return [loopDataSource(data), addId]
  }
  /* 
    将多层嵌套的数组转换成平铺的map结像
  */
  const loopConvertDataToMap = (data, parent = {}, map = {}) => {
    for (let i = 0; i < data.length; i++) {
      const item = data[i]
      map[item.path] = {
        desc: item.desc,
        level: item.level,
        name: item.name,
        remark: item.remark,
        required: item.required,
        type: item.type,
        parent: parent,
        path: item.path,
        configNo: item.configNo,
        id: item.id,
        jsonFormatted: item.jsonFormatted,
      }
      if (item.children) {
        //第一个参数要遍历的子集数据，第二个参数父级数据(把children去掉此时不需要了),第三个参数当前map对像
        loopConvertDataToMap(item.children, { ...item, children: null }, map)
      }
    }
    return map
  }

  const treeChange = (value, label, extra, options) => {
    let tmpPathArr = value.split('.')
    console.log(extra, options)
    const isExistParent = () => {
      if (options.record.level == 0) {
        //是一级目录，返回false，直接新增
        return false
      }
      return true
    }


    const addStep = () => {
      let newPath = []
      for (let i = 0; i < tmpPathArr.length; i++) {
        if (i == 0) {
          newPath.push(tmpPathArr[0])
        }
        if (i == 1) {
          newPath.push(`${tmpPathArr[0]}.${tmpPathArr[1]}`)
        }
        if (i == 2) {
          newPath.push(`${tmpPathArr[0]}.${tmpPathArr[1]}.${tmpPathArr[2]}`)
        }
        if (i == 3) {
          newPath.push(`${tmpPathArr[0]}.${tmpPathArr[1]}.${tmpPathArr[2]}.${tmpPathArr[3]}`)
        }
        if (i == 4) {
          newPath.push(
            `${tmpPathArr[0]}.${tmpPathArr[1]}.${tmpPathArr[2]}.${tmpPathArr[3]}..${tmpPathArr[4]}`
          )
        }
      }

      const map = loopConvertDataToMap(treeData)
      let tabledata = []
      let root = [] //根节点
      let newExpandKey = []

      for (let i = 0; i < newPath.length; i++) {
        const mapItem = map[newPath[i]]
        const id = generateUUID()
        const item = {
          configNo: mapItem.configNo,
          required: mapItem.required,
          content: '',
          desc: mapItem.desc,
          name: mapItem.name,
          path: mapItem.path,
          remark: mapItem.remark,
          type: mapItem.type,
          validate: null,
          level: mapItem.level,
          id,
          disabled: true, //这个flag是用于输入关键词后，插入到表格中，name不能再修改了
          jsonFormatted: mapItem.jsonFormatted
        }
        newExpandKey.push(id)
        if (i == 0) {
          root = item
        }
        if (i == 1) {
          root.children = [item]
        }
        if (i == 2) {
          root.children[0].children = [item]
        }
        if (i == 3) {
          root.children[0].children[0].children = [item]
        }
        if (i == 4) {
          root.children[0].children[0].children[0].children = [item]
        }
      }
      tabledata.push(root)
      const dsFilt = dataSource.filter((item) => {
        //dataSource里的当前行去掉，把剩余的行拼接在一起
        return item.id != options.recordKey
      })
      tabledata = tabledata.concat(dsFilt)
      setTimeout(() => {
        // 获取所有新节点的ID用于展开
        const allNewIds = [];
        const traverse = (nodes) => {
          nodes.forEach(node => {
            allNewIds.push(node.id);
            if (node.children) traverse(node.children);
          });
        };
        traverse(tabledata)
        // 保留原有展开状态中仍然存在的ID，并合并新ID
        const preservedExpanded = expandedRowKeys.filter(k =>
          dsFilt.some(item => item.id === k)
        )
        const newExpandedKeys = [...new Set([...preservedExpanded, ...newExpandKey])]
        const lastNewKey = newExpandKey[newExpandKey.length - 1]
        setDataSource(tabledata)
        setExpandedRowKeys(newExpandedKeys)
        setEditableKey(lastNewKey)
        onChange(tabledata)
      }, 100)
    }
    const isExist = isExistParent(dataSource)
    if (!isExist) {
      addStep()
    }
  }
  const treeSelectSearch = async (value, options) => {
    const rootConfigNo = findRootConfigNo(dataSource, options.record?.id)
    const namelist = await queryFieldList({
      epNo,
      name: value,
      isOnline: true,
      validateType,
      rootConfigNo
    })
    const loopTree = (data) => {
      return data.map((item) => {
        if (item.children) {
          const newChildren = loopTree(item.children)
          return {
            ...item,
            label: item.name,
            value: item.path,
            required: item.required ? 'Y' : 'N',
            children: newChildren.length > 0 ? newChildren : undefined,
          }
        } else {
          return {
            ...item,
            label: item.name,
            value: item.path,
            required: item.required ? 'Y' : 'N',
          }
        }
      })
    }
    if (namelist.code == '0') {
      const data = loopTree(namelist.body)
      console.log('data---', data)
      setTreeData(data)
    }
  }

  // 自动展开逻辑 - 仅在初始化时触发，避免编辑时频繁展开
  useEffect(() => {
    // 如果用户已经手动操作过展开/折叠，就不再自动展开
    if (hasUserInteracted) return

    const shouldAutoExpand = () => {
      // 1. 检查是否只有一个节点
      if (dataSource.length !== 1) return false

      // 2. 检查该节点是否是eventBody
      const eventBodyNode = dataSource[0]
      if (eventBodyNode.name !== 'eventBody') return false

      // 3. 检查是否有子节点 - 通过children数组判断
      const hasChildren = eventBodyNode.children && eventBodyNode.children.length > 0
      if (!hasChildren) return false

      // 4. 检查是否未展开 - 使用 expandedRowKeys 判断
      return !expandedRowKeys.includes(eventBodyNode.id)
    };

    // 只在初始化时自动展开
    if (shouldAutoExpand()) {
      setExpandedRowKeys([dataSource[0].id])
    }
  }, [dataSource, hasUserInteracted, expandedRowKeys])
  const columns = [
    {
      title: <span className="item-required">字段名称</span>,
      dataIndex: 'name',
      width: 200,
      ellipsis: true,
      renderFormItem: (_, options) => {
        return (
          <TreeSelect
            showSearch
            className="tree-select"
            value={options.record.name || ''}
            dropdownStyle={{
              maxHeight: 400,
              overflow: 'auto',
            }}
            ref={treeSelectRef}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            disabled={options.record?.disabled ? true : false}
            onFocus={() => treeSelectSearch('', options)}
            onSearch={(value) => treeSelectSearch(value, options)}
            onChange={(value, label, extra) => {
              treeChange(value, label, extra, options)
            }}
            treeData={treeData}
          />
        )
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 120,
      ellipsis: true,
      // valueEnum: contractType,
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
      fieldProps: (form, { entity }) => ({
        showSearch: true,
        allowClear: false,
        // disabled: true,
        options: fieldTypeEnum.map(item => ({ label: item.value, value: item.value })),
        onChange: () => {
          formRef.current?.setRowData?.(entity.id, { jsonFormatted: false })
        }
      })
    },
    {
      title: '是否必填',
      dataIndex: 'required',
      width: 120,
      valueEnum: {
        Y: '是',
        N: '否',
      },
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        }
      },
    },
    {
      title: '字段描述',
      dataIndex: 'desc',
      width: 150,
      render: (text) => {
        if (!text) return null;
        return (
          <Tooltip
            title={text}
            overlayStyle={{ maxWidth: 600 }}
            mouseEnterDelay={0.3}
          >
            <div className="field-description">
              {text}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: '枚举备注',
      dataIndex: 'remark',
      width: 150,
      render: (text) => {
        if (!text) return null;
        return (
          <Tooltip
            title={text}
            overlayStyle={{ maxWidth: 600 }}
            mouseEnterDelay={0.3}
          >
            <div className="field-description">
              {text}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: '是否为json格式',
      dataIndex: 'jsonFormatted',
      width: 120,
      ellipsis: true,
      valueType: 'select',
      fieldProps: (form, { entity }) => {
        // 通过entity获取当前行数据
        const currentType = entity.type
        const fieldType = fieldTypeEnum.find(item => item.value === currentType)
        const isNType = fieldType?.key === 'N'
        return {
          allowClear: true,
          options: [
            {
              label: '是',
              value: true,
              disabled: isNType, // 当类型key为N时禁用"是"选项
            },
            {
              label: '否',
              value: false,
            },
          ],
        }
      }
    },
    {
      title: '校验器',
      dataIndex: 'validate',
      width: 300,
      render: (text) => {
        // 处理新的数据结构：对象数组格式
        const validateValues = Array.isArray(text) ? text : (text ? [text] : []);

        // 过滤出有效的校验器（有configNo的）
        const validValidators = validateValues.filter(item => {
          const configNo = typeof item === 'string' ? item : item.configNo;
          return configNo; // 过滤掉空的configNo
        });

        if (validValidators.length === 0) {
          return <>-</>;
        }

        return (
          <div className="validator-container">
            {validValidators.map((item, index) => {
              // 兼容新旧数据格式
              const configNo = typeof item === 'string' ? item : item.configNo;
              const enumItem = enumVal.list.data?.find(enumItem => enumItem.configNo === configNo);

              // 如果没有找到对应的enumItem，只显示一个简单的"-"
              if (!enumItem) {
                return <span key={index}>-</span>;
              }

              return (
                <Tooltip
                  key={index}
                  title={`${configNo}-${enumItem.desc}`}
                  overlayStyle={{ maxWidth: 600 }}
                  mouseEnterDelay={0.3}
                >
                  <div className="validator-item">
                    <span className="validator-config-no">
                      {configNo}
                    </span>
                    <span className="validator-desc">
                      {enumItem.desc}
                    </span>
                  </div>
                </Tooltip>
              );
            })}
          </div>
        );
      },
      renderFormItem: (_, { record }) => {
        // 确保 validate 是数组格式，并转换为新的对象格式
        let value = Array.isArray(record.validate) ? record.validate : (record.validate ? [record.validate] : []);

        // 转换旧格式数据为新格式（如果需要）
        value = value.map(item => {
          if (typeof item === 'string') {
            return { id: generateUUID(), configNo: item };
          }
          return item.id ? item : { id: generateUUID(), configNo: item.configNo };
        });

        const handleAdd = () => {
          const newValidator = { id: generateUUID(), configNo: '' };
          const newValue = [...value, newValidator];
          // 添加校验器时，同时添加空的校验参数
          const currentValidatorConfigList = record.validatorConfigList || [];
          const newValidatorConfigList = [...currentValidatorConfigList, { configNo: '', constantParams: [], expressionParams: [] }];

          // 直接更新 dataSource 中的对应记录
          const updateDataSource = (data) => {
            return data.map(item => {
              if (item.id === record.id) {
                return {
                  ...item,
                  validate: newValue,
                  validatorConfigList: newValidatorConfigList
                };
              }
              if (item.children) {
                return {
                  ...item,
                  children: updateDataSource(item.children)
                };
              }
              return item;
            });
          };

          const newDataSource = updateDataSource(dataSource);
          setDataSource(newDataSource);
          onChange(newDataSource);

          // 同时更新表单数据
          formRef.current?.setRowData?.(record.id, {
            validate: newValue,
            validatorConfigList: newValidatorConfigList
          });
        };

        const handleRemove = (id) => {
          const newValue = value.filter(item => item.id !== id);
          // 找到被删除项的索引
          const removedIndex = value.findIndex(item => item.id === id);
          // 同步删除对应的校验参数
          const currentValidatorConfigList = record.validatorConfigList || [];
          const newValidatorConfigList = currentValidatorConfigList.filter((_, index) => index !== removedIndex);

          // 直接更新 dataSource 中的对应记录
          const updateDataSource = (data) => {
            return data.map(item => {
              if (item.id === record.id) {
                return {
                  ...item,
                  validate: newValue,
                  validatorConfigList: newValidatorConfigList
                };
              }
              if (item.children) {
                return {
                  ...item,
                  children: updateDataSource(item.children)
                };
              }
              return item;
            });
          };

          const newDataSource = updateDataSource(dataSource);
          setDataSource(newDataSource);
          onChange(newDataSource);

          // 同时更新表单数据
          formRef.current?.setRowData?.(record.id, {
            validate: newValue,
            validatorConfigList: newValidatorConfigList
          });
        };

        const handleChange = (id, selectedConfigNo) => {
          console.log("🚀 ~ handleChange validator:", { id, selectedConfigNo, currentValidate: value });
          const newValue = value.map(item =>
            item.id === id ? { ...item, configNo: selectedConfigNo } : item
          );

          // 找到被修改项的索引
          const changedIndex = value.findIndex(item => item.id === id);
          // 更新对应的校验参数配置
          const currentValidatorConfigList = record.validatorConfigList || [];
          const newValidatorConfigList = [...currentValidatorConfigList];
          if (newValidatorConfigList[changedIndex]) {
            // 重置对应索引的校验参数，因为校验器类型变了
            newValidatorConfigList[changedIndex] = {
              configNo: selectedConfigNo,
              constantParams: [],
              expressionParams: []
            };
          } else {
            // 如果索引位置不存在，创建新的
            newValidatorConfigList[changedIndex] = {
              configNo: selectedConfigNo,
              constantParams: [],
              expressionParams: []
            };
          }
          console.log("🚀 ~ handleChange newValidatorConfigList:", newValidatorConfigList);

          // 直接更新 dataSource 中的对应记录
          const updateDataSource = (data) => {
            return data.map(item => {
              if (item.id === record.id) {
                return {
                  ...item,
                  validate: newValue,
                  validatorConfigList: newValidatorConfigList
                };
              }
              if (item.children) {
                return {
                  ...item,
                  children: updateDataSource(item.children)
                };
              }
              return item;
            });
          };

          const newDataSource = updateDataSource(dataSource);
          setDataSource(newDataSource);
          onChange(newDataSource);

          // 同时更新表单数据
          formRef.current?.setRowData?.(record.id, {
            validate: newValue,
            validatorConfigList: newValidatorConfigList
          });
        };

        return (
          <div className="validator-container">
            {value.map((item, index) => (
              <div key={item.id} className="validator-form-item">
                <Select
                  className="validator-select"
                  placeholder="请选择校验器"
                  allowClear
                  value={item.configNo || undefined}
                  onChange={(selectedConfigNo) => handleChange(item.id, selectedConfigNo)}
                  dropdownStyle={{ minWidth: '300px', maxWidth: '400px' }}
                  options={
                    enumVal.list.data?.map(enumItem => ({
                      label: (
                        <Tooltip
                          title={enumItem.desc}
                          overlayStyle={{ maxWidth: 600 }}
                          placement="left"
                        >
                          <div className="validator-option">
                            <span className="option-config-no">
                              {enumItem.configNo}
                            </span>
                            <span className="option-desc">
                              {enumItem.desc}
                            </span>
                          </div>
                        </Tooltip>
                      ),
                      value: enumItem.configNo
                    }))
                  }
                />
                <Button
                  type="dashed"
                  size="small"
                  icon={<MinusOutlined />}
                  onClick={() => handleRemove(item.id)}
                  className="validator-remove-btn"
                />
              </div>
            ))}
            <Button
              type="dashed"
              size="small"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              className="validator-add-btn"
            >
              添加校验器
            </Button>
          </div>
        );
      },
    },
    {
      title: '校验参数',
      dataIndex: 'validatorConfigList',
      width: 300,
      ellipsis: true,
      renderFormItem: (_, { record }) => {
        console.log("🚀 ~ Index ~ record1:", record)
        // 适配新的校验器数据格式
        const validateList = record.validate || [];
        const result = validateList.map(item => {
          // 兼容新旧数据格式
          const configNo = typeof item === 'string' ? item : item.configNo;
          const params = paramsEnum[configNo] || []
          return {
            configNo: configNo,
            originalConfigNo: configNo, // 保留原始配置号用于显示
            constantParams: params.filter(p => p.type === "constant"),
            expressionParams: params.filter(p => p.type === "expression")
          }
        }).filter(item => item.configNo); // 过滤掉空的配置号

        return <ParamsInput
          params={result}
          value={record.validatorConfigList}
          onChange={(updatedParams) => {
            console.log("🚀 ~ EditTableScene ParamsInput onChange:", { recordId: record.id, updatedParams });
            // 直接更新 dataSource 中的对应记录
            const updateDataSource = (data) => {
              return data.map(item => {
                if (item.id === record.id) {
                  return {
                    ...item,
                    validatorConfigList: updatedParams
                  };
                }
                if (item.children) {
                  return {
                    ...item,
                    children: updateDataSource(item.children)
                  };
                }
                return item;
              });
            };

            const newDataSource = updateDataSource(dataSource);
            console.log("🚀 ~ EditTableScene newDataSource after params update:", newDataSource);
            setDataSource(newDataSource);
            onChange(newDataSource);

            // 同时更新表单数据
            formRef.current?.setRowData?.(record.id, {
              validatorConfigList: updatedParams
            });
          }}
          epNo={epNo}
          validateType={validateType}
        />
      },
      render: (_, record) => {
        // 适配新的校验器数据格式
        const validateList = record.validate || [];
        const result = validateList.map(item => {
          // 兼容新旧数据格式
          const configNo = typeof item === 'string' ? item : item.configNo;
          const params = paramsEnum[configNo] || []
          return {
            configNo: configNo,
            originalConfigNo: configNo, // 保留原始配置号用于显示
            constantParams: params.filter(p => p.type === "constant"),
            expressionParams: params.filter(p => p.type === "expression")
          }
        }).filter(item => item.configNo); // 过滤掉空的配置号

        console.log("🚀 ~ Index ~ result2:", result)
        return <ParamsInput
          params={result}
          value={record.validatorConfigList}
          readOnly={true}
          epNo={epNo}
          validateType={validateType}
        />
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      align: 'center',
      fixed: 'right',
      render: (text, record, _, action) => {
        let arr = []
        if (type !== 'view') {
          arr = [
            <a
              key="addChildrenItem"
              disabled={record?.level > 3 || !/List<Map>|Map/.test(record?.type)} //类型是list或object的，则可以添加子节点
              onClick={(e) => {
                e.stopPropagation() // 阻止冒泡
                onAdd(action, record)
              }}>
              添加子节点
            </a>,
            <a
              key="editable"
              onClick={(e) => {
                e.stopPropagation() // 阻止冒泡
                setEditableKey(record.id)
              }}>
              编辑
            </a>,
          ]
        }
        return arr
      },
    },
  ]

  useEffect(() => {
    const initData = async () => {
      const enumValidate = await queryList({ pageNo: 1, pageSize: 1000 })
      if (enumValidate.code == '0') {
        let configMap = {}
        let paramsMap = {}
        enumValidate.body.data.forEach((item) => {
          configMap[item.configNo] = item.configNo
          paramsMap[item.configNo] = item.params || []
        })
        setEnumVal({ map: configMap, list: enumValidate.body })
        setParamsEnum(paramsMap)
      }
    }
    initData()
  }, [])

  // 向父组件暴露的方法
  useImperativeHandle(tableRef, () => ({
    reset: async () => {
      let details = await getDetail({
        epNo,
        isDraft: true,
      })

      const param = details.body.fields?.filter((item) => {
        return item.validateType == validateType
      })
      setDataSource(param)
    },
    checkForm: async () => {
      await tableForm?.validateFields()
    },
    update: (data, ids, expandIds) => {
      setDataSource(data)
      setExpandedRowKeys(expandIds)
      setEditableKey(ids)
    },
  }))

  const findNodeInTree = (nodes, targetId) => {
    for (const node of nodes) {
      if (node.id === targetId) return true
      if (node.children && findNodeInTree(node.children, targetId)) return true
    }
    return false
  }

  // 获取所有有子节点的节点ID（用于一键展开）
  const getAllExpandableNodeIds = (nodes) => {
    const ids = []
    const traverse = (nodeList) => {
      nodeList.forEach(node => {
        if (node.children && node.children.length > 0) {
          ids.push(node.id)
          traverse(node.children)
        }
      })
    }
    traverse(nodes)
    return ids
  }

  // 一键展开所有节点
  const handleExpandAll = () => {
    const allExpandableIds = getAllExpandableNodeIds(dataSource)
    setExpandedRowKeys(allExpandableIds)
    setHasUserInteracted(true) // 标记用户已交互
  }

  // 一键折叠所有节点
  const handleCollapseAll = () => {
    setExpandedRowKeys([])
    setHasUserInteracted(true) // 标记用户已交互
  }

  return (
    <div className="edit-table-scene">
      <EditableProTable
        scroll={{ x: 1200 }}
        tableLayout="fixed"
        expandable={{
          indentSize: 10,
          expandedRowKeys,
          onExpand: (expanded, record) => {
            if (expanded) {
              setExpandedRowKeys([...expandedRowKeys, record?.id])
            } else {
              setExpandedRowKeys(expandedRowKeys.filter((item) => item !== record?.id))
            }
            setHasUserInteracted(true) // 标记用户已交互
          },
        }}
        onRow={(record) => {
          return {
            onClick: () => {
              if (type !== 'view') {
                setEditableKey(record.id)
              }
            },
            className: type !== 'view' ? 'editable-row' : 'view-row'
          };
        }}
        bordered
        actionRef={actionRef}
        editableFormRef={formRef}
        rowKey="id"
        headerTitle=""
        maxLength={5}
        recordCreatorProps={false}
        columns={columns}
        value={dataSource}
        onChange={setDataSource}
        toolBarRender={() => [
          <Button.Group key="expand-buttons">
            <Button
              type="default"
              onClick={handleExpandAll}
              icon={<ExpandOutlined />}
              size="middle">
              展开全部
            </Button>
            <Button
              type="default"
              onClick={handleCollapseAll}
              icon={<ShrinkOutlined />}
              size="middle">
              折叠全部
            </Button>
          </Button.Group>,
          type !== 'view' && (
            <Button
              key="add-button"
              type="primary"
              onClick={() => {
                const id = `add_0${Date.now()}`
                const newRecord = {
                  id,
                  level: 0,
                }
                const newDataSource = [newRecord, ...dataSource]
                setDataSource(newDataSource)
                setEditableKey(id)
                onChange(newDataSource)
              }}
              icon={<PlusOutlined />}>
              新增字段
            </Button>
          ),
        ]}
        editable={{
          type: 'multiple',
          editableKeys: editableKey ? [editableKey] : [],
          form: tableForm,
          onChange: keys => setEditableKey(keys[0] || null),
          onDelete: async (key) => {
            deletingRef.current = true;
            const [newData, deletedKeys] = recursiveDelete(dataSource, key);
            setExpandedRowKeys(prev =>
              prev.filter(k => !deletedKeys.has(k))
            );
            if (editableKey === key) {
              setEditableKey(null)
            }
            setDataSource(newData);
            onChange(newData);
            setTimeout(() => {
              deletingRef.current = false;
            }, 100);
          },
          onCancel: () => {
            setEditableKey(null)
          },
          deletePopconfirmMessage: '将同时删除所有子节点，确认删除？',
          // 实时保存
          onValuesChange: (record, recordList) => {
            // 标记用户已交互，避免自动展开干扰编辑
            setHasUserInteracted(true)

            const map = loopConvertDataToMap(treeData)

            // 判断是否为首次选择字段名称的逻辑
            const isFirstTimeSelectingName = (currentItem, changeRecord) => {
              // 必须是新增行
              if (currentItem.id.indexOf('add') === -1) return false
              // 必须是name字段发生了变化
              if (!changeRecord?.name) return false
              // 必须是从空值变为有值（首次选择）
              if (currentItem.name && currentItem.name !== changeRecord.name) return false
              return true
            }

            const mergeData = (data) => {
              return data.map((item) => {
                // 判断当前行是否匹配变更记录
                const isCurrentRecord = item.id === record.id || item.name === record.name

                if (isCurrentRecord && isFirstTimeSelectingName(item, record)) {
                  // 首次选择字段名称时，自动导入mapItem数据
                  const mapItem = map[record.name] || {}
                  const newId = generateUUID()
                  return {
                    ...item,
                    ...record, // 保持表单中的所有用户输入
                    ...mapItem, // 自动导入的字段数据
                    id: newId,
                    content: '',
                    validate: item.validate || null, // 保持用户设置的校验器
                    validatorConfigList: item.validatorConfigList || [], // 保持校验参数
                    level: item.level,
                    disabled: true,
                    ...(item.children !== undefined && { children: item.children })
                  }
                } else if (isCurrentRecord) {
                  // 其他编辑情况，只更新用户修改的字段，不覆盖已有数据
                  return {
                    ...item,
                    ...record, // 只应用用户的编辑内容
                    ...(item.children !== undefined && { children: item.children })
                  }
                } else {
                  // 处理子节点
                  if (item.children) {
                    const newChildren = mergeData(item.children);
                    return {
                      ...item,
                      children: newChildren,
                    }
                  }
                  return item
                }
              })
            }

            const validRecords = recordList.filter(r =>
              dataSource.some(d => d.id === r.id)
            );

            const newRecordList = mergeData(validRecords)

            // 只保持当前编辑行的状态
            let newEditableKey = null
            // 如果当前有编辑行
            if (editableKey) {
              // 查找该行在新数据中是否存在
              const currentRowExists = newRecordList.some(item =>
                item.id === editableKey ||
                (item.children && findNodeInTree(item.children, editableKey))
              )
              // 如果存在，保持编辑状态
              if (currentRowExists) {
                newEditableKey = editableKey
              }
            }

            // 更新状态
            setDataSource(newRecordList)
            setEditableKey(newEditableKey)
            onChange(newRecordList)
          },
          actionRender: (row, config, defaultDom) => {
            const wrapStopPropagation = (element) => {
              return React.cloneElement(element, {
                onClick: (e) => {
                  e.stopPropagation();
                  element.props.onClick?.();
                }
              });
            };
            let arr = [
              <a
                key="addChildrenItem"
                disabled={row?.level > 3 || !/List<Map>|Map/.test(row?.type)} //类型是list或object的，则可以添加子节点
                onClick={(e) => {
                  e.stopPropagation()
                  onAdd(actionRef, row)
                }}>
                添加子节点
              </a>,
              wrapStopPropagation(defaultDom.delete),
            ]
            if (row.hasChild && !row.isExpand) {
              //有父节点，且已经展开过，则不再显示展开子节点入口
              arr.push(
                <a
                  key="expandChildrenItem"
                  onClick={() => {
                    // expandRootConfig(actionRef, row)
                  }}>
                  展开
                </a>
              )
            }

            return arr
          },
        }}
      />
    </div>
  )
}

export default Index
