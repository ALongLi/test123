import { useEffect, useRef, useState } from 'react'
import { Button, Form, Card, Row, Col, message, Modal, Popconfirm, Space, Tag } from 'antd'
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea
} from '@ant-design/pro-form'
import ProTable from '@ant-design/pro-table'
import { CodeEditor } from '@/components/CodeEditor'
import { convertListToMap } from '@/utils/common'
import { getViewDetail, getViewDetailByVersion, auditAndEnable } from '@/services/bwlist/rule'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import './detail.scss'

const FormItem = Form.Item
const layout = {
  labelCol: {
    // span: 2,
    flex: '125px',
  },
  wrapperCol: {
    span: 10,
  },
}
const scriptLayout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 15,
  },
}

const detail = ({ allEnumObj, id, goto, type, ruleNo, ruleVersion }) => {
  const { listNos, listNoMap, validityUnits, statusList } = allEnumObj
  const listNoEnum = {}
  listNos?.map(item => listNoEnum[item] = item + '-' + listNoMap[item])
  const validityUnitsEnum = convertListToMap('code', 'name', validityUnits)
  const statusEnum = convertListToMap('code', 'name', statusList)

  const [form] = Form.useForm()
  const formRef = useRef()
  //版本信息Table相关
  const [dataSource, setDataSource] = useState([])
  const [details, setDetails] = useState({})
  const globalData = useRef() //绑定details

  const initColumns = [
    {
      title: 'id',
      dataIndex: 'id',
      hideInTable: true
    },
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
      sorter: (a, b) => a.ruleNo.localeCompare(b.ruleNo, 'zh-CN'),
      render: (_, { ruleNo }) => <Tag color='cyan'>{ruleNo}</Tag>
    },
    {
      title: '版本号',
      dataIndex: 'ruleVersion',
      sorter: (a, b) => a.ruleVersion - b.ruleVersion,
    },
    {
      title: '类别',
      dataIndex: 'status', //?不清楚
      valueType: 'select',
      hideInSearch: true,
      sorter: (a, b) => a.status - b.status,
      valueEnum: statusEnum
    },
    {
      title: '变更',
      dataIndex: 'comment',
      sorter: (a, b) => a?.comment.localeCompare(b?.comment, 'zh-CN'),
    },
    {
      title: '有效期', //确认，好像是个枚举
      dataIndex: 'validity',
      hideInSearch: true,
      render: (_, { validity, validityUnit }) => {
        return <>{validity != 0 ? validity : null}{validityUnitsEnum?.[validityUnit]}</>
      },
      sorter: (a, b) => a?.validity - b?.validity
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width: 120,
      sorter: (a, b) => a.updateUserName.localeCompare(b.updateUserName, 'zh-CN'),
    },
    {
      title: '上线时间',
      dataIndex: 'releaseTime',
      hideInSearch: true,
      sorter: (a, b) =>
        new Date(a?.releaseTime).getTime() - new Date(b?.releaseTime).getTime(),
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      hideInSearch: true,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      hideInSearch: true,
      fixed: 'right',
      align: 'left',
      render: (_, { ruleNo, ruleVersion, status, id }) => (
        <Space size="middle">
          {/* <AuthWrapper auth={['ist_library:edit', 'B00000194']}> */}
          <a
            key="view"
            onClick={() => {
              goto(`/bwlist/ruleConfig/detail?type=view&id=${id}`)
            }}>
            查看
          </a>
          {/* </AuthWrapper> */}
          {/* <AuthWrapper auth={['B00000193']}> */}
          <a
            key="edit"
            onClick={() => { goto(`/bwlist/ruleConfig/detail?type=edit&id=${id}`) }}>
            编辑
          </a>
          {/* </AuthWrapper> */}
          {status == '1' && <a
            onClick={() => { reviewAndEnable(id) }}>
            审核并启用
          </a>}
        </Space>
      ),
    },
  ]

  /**
   * 审核并启用
   * @param {*} id 版本信息列表中的id
   */
  const reviewAndEnable = (id) => {
    Modal.confirm({
      title: '确认启用',
      icon: <ExclamationCircleOutlined />,
      content: <>确认要启用此版本？</>,
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await auditAndEnable({ id })
        if (res.code === '0') {
          message.success('启用成功')
          // 当前页面刷新
          requestDataSource()
        } else {
          close()
        }
      },
    })
  }

  useEffect(() => {
    requestDataSource()
  }, [id, ruleNo])

  const requestDataSource = async () => {
    let res
    if (id) {
      console.log('历史版本', id)
      res = await getViewDetailByVersion({
        id
      })
    } else if (ruleNo) {
      res = await getViewDetail({
        ruleNo: ruleNo,
      })
    }

    const initialValues = {
      ...ruleNo ? res?.body?.ruleConfig : res?.body?.ruleHistory, //后端存储数据的字段不一致
      validityUnit: res?.body?.ruleConfig?.validityUnit + '' //后端传的枚举中是string，这里将数字转为string
    }
    formRef.current.setFieldsValue(initialValues)
    setDataSource(res?.body?.histories)
    console.log(ruleNo ? res?.body?.ruleConfig?.scriptBody : res?.body?.ruleHistory?.scriptBody)
    setDetails(res?.body)
    globalData.current = res?.body
  }

  const submit = async (values) => {
    console.log('提交的value---', values)
  }


  return (
    <div className='rule-config-container'>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        submitter={false}
        onFinish={submit}
      >
        <Card title="名单库配置">
          <ProFormText
            name="ruleNo"
            label="配置编号"
            placeholder='不填则系统默认生成'
            disabled={type == 'view'}
          />
          <ProFormSelect name="listNo" label="名单库编号" valueEnum={listNoEnum} disabled={type == 'view'} />
          <FormItem name='validate' label='有效期' labelCol={{ flex: '125px' }}>
            <Space className='validity-container'>
              <ProFormText name="validity" disabled={type == 'view'} noStyle />
              <ProFormSelect name='validityUnit' valueEnum={validityUnitsEnum} disabled={type == 'view'} />
            </Space>
          </FormItem>
          <ProFormTextArea name='ruleDesc' label='配置描述' disabled={type == 'view'} />
        </Card>

        <Card title='脚本信息'>
          <FormItem
            label="脚本信息"
            name="scriptBodys"
            // rules={[{ required: true, message: '请输入脚本信息' }]}
            wrapperCol={{
              span: 22,
            }}>
            <CodeEditor
              side={false}
              // initialValue={'1234'}
              // value={scriptBody}
              originalScript={details?.ruleConfig?.scriptBody}
              value={details?.ruleConfig?.scriptBody}
              historyType="FUNCTION"
              ruleNo={ruleNo}
              onCompile={()=>{
                console.log('编译')
              }}
              onTest={()=>{
                console.log('测试')
              }}
            ></CodeEditor>
          </FormItem>
        </Card>
        {id&&<Card title='其他信息'>
          <ProFormTextArea name='changeDesc' label='变更描述' disabled={type == 'view'} />
        </Card>}

        {!id && <Card title='版本信息'>
          <ProTable
            rowKey="id"
            dataSource={dataSource}
            columns={initColumns}
            search={false}
            options={{
              show: false,
              density: false,
              fullScreen: false,
              setting: true,
              reload: false,
              search: {
                onSearch: (value) => {
                  console.log('6666', value)
                  if (!value) {
                    setDataSource(globalData.current.histories)
                  } else {
                    let globalCartQuery = dataSource.filter((item, index) => {
                      let isCheck = false
                      for (let key in item) {
                        if (String(item[key]).indexOf(value) > -1) {
                          isCheck = true
                        }
                      }
                      return isCheck
                    })

                    setDataSource(globalCartQuery)
                  }
                },
              },
            }}
          />
        </Card>}

        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
            <Button
              onClick={() => {
                goto('/bwlist/ruleConfig')
              }}>
              返回
            </Button>
          </Space>
        </div>
      </ProForm>
    </div >
  );
};

export default detail