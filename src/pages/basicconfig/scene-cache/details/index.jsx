import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  notification,
  Row,
  Select,
  Space,
  Spin,
  Switch,
} from 'antd'
import { useRef, useState } from 'react'
// import { useParams } from 'react-router-dom'
// import SqlMap from '../components/SqlMap'
import { save, getDetail } from '@/services/sceneCache'
import { useAsyncEffect } from 'ahooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fuzzyQueryAttribute, querySceneContractPageList } from '@/services/cp-manager'
import { debounce } from 'lodash-es'
import GraphView from '@/components/Graph2'

const FormItem = Form.Item
const { TextArea } = Input
const { Option } = Select

const layout = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}
const formItemLayout2 = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 20,
  },
}

const Index = () => {
  // const { goto, query } = props
  const goto = useNavigate()
  const myGraphRef = useRef()

  const query = Object.fromEntries(useSearchParams()[0].entries())
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(true)
  const [details, setDetails] = useState({
    enabled: false,
  })
  const [sceneCodeList, setSceneCodeList] = useState([])

  // 模糊查询属性字典--start
  const [optionsList, setOptionsList] = useState([])
  const handleSearch = async (val) => {
    if (val) {
      let res = await fuzzyQueryAttribute({
        queryText: val,
        // type: 'BASIC',
        queryCategory: false,
      })
      if (res.code === '0') {
        setOptionsList(res.body)
      } else {
        setOptionsList([])
      }
    }
  }

  const handleSceneSearch = async (val) => {
    if (val) {
      let res = await querySceneContractPageList({
        epNos: [],
        pageNo: 1,
        pageSize: 50,
        sceneCode: val,
      })
      setSceneCodeList(res.data)
    }
  }

  const onFinish = async () => {
    let values = await form.validateFields()

    const graphData = await myGraphRef.current.getGraphData()

    if (graphData?.code === '0') {
      let res = await save({
        ...details,
        ...values,
        cacheConditionExpression: graphData?.graphJSON,

        id: query?.id,
      })
      if (res.code === '0') {
        message.success('保存成功')
        goto('/basicconfig/scene/cache')
      } else {
        notification['error']({
          message: '保存失败!!!',
          description: res.message,
          duration: 5,
          key: 'error',
        })
      }
      return res
    } else {
      Modal.warning({
        title: '配置信息错误',
        content: <div className={'notices'}>{graphData?.message.join('\n\r')}</div>,
      })
    }
  }
  useAsyncEffect(async () => {
    if (query?.sceneCode) {
      let res = await getDetail(query?.sceneCode)
      setLoading(false)
      if (res.code === '0') {
        setDetails({
          ...res?.body,
        })
        // form.resetFields()
        form.setFieldsValue({
          ...res?.body,
        })
      }
    } else {
      setLoading(false)

      // form.resetFields()
      // form.setFieldsValue({
      //   databaseColumns: databaseColumnsDefault,
      // })
    }
  }, [form])

  return (
    <div>
      <Card title={<>场景缓存</>}>
        <Spin spinning={loading}>
          <Form
            form={form}
            // onFinish={onFinish}
            initialValues={{
              ...details,
            }}
            {...layout}>
            <Row gutter={16}>
              <Col span={24}>
                <FormItem
                  label="场景英文名:"
                  name="sceneCode"
                  rules={[{ required: true, message: '不能为空' }]}>
                  {/* <Input placeholder="请输入场景英文名" /> */}
                  <Select
                    showSearch
                    onSearch={(val) => {
                      debounce(handleSceneSearch(val), 300)
                    }}
                    // onSelect={handleSelect}
                    disabled={query?.sceneCode}
                    notFoundContent={null}
                    filterOption={false}
                    placeholder="请输入选择"
                    allowClear>
                    {sceneCodeList.map((item) => (
                      <Option key={item.sceneCode}>{`${item.sceneCode} (${item?.epNo})`}</Option>
                    ))}
                  </Select>
                </FormItem>
              </Col>
              <Col span={24}>
                {' '}
                <FormItem
                  label="缓存key:"
                  name="cacheKeys"
                  // rules={[{ required: true, message: '请选择' }]}
                >
                  <Select
                    showSearch
                    onSearch={(val) => {
                      debounce(handleSearch(val), 300)
                    }}
                    // onSelect={handleSelect}
                    notFoundContent={null}
                    filterOption={false}
                    placeholder="请输入选择"
                    allowClear
                    mode="multiple">
                    {optionsList.map((item) => (
                      <Option
                        key={item.code}
                        className={
                          item.nodeType === 'CATEGORY' ? 'item_class' : ''
                        }>{`${item.code} | ${item?.name}`}</Option>
                    ))}
                  </Select>
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem
                  label="缓存条件:"
                  name="cacheConditionExpression"
                  {...formItemLayout2}
                  // rules={[{ required: true, message: '请选择' }]}
                >
                  <GraphView
                    ref={myGraphRef}
                    graphRef={myGraphRef}
                    id="graph-strategy"
                    configNo={query?.sceneCode}
                    configVersion={'' + query?.id}
                    configType="sceneCache"
                    graphData={details?.cacheConditionExpression || ''}
                    highlightID={[]}
                    isRuleFlag
                  />
                </FormItem>
              </Col>

              <Col span={24}>
                <FormItem label="TTL" name="ttl">
                  <InputNumber addonAfter="秒" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="是否启用" name="enabled" valuePropName="checked">
                  <Switch checkedChildren="开启" unCheckedChildren="关闭" />
                </FormItem>
              </Col>
              <Col span={24}>
                <FormItem label="描述" name="desc">
                  <TextArea placeholder="请输入" rows={4} />
                </FormItem>
              </Col>
            </Row>
          </Form>
          <div className="details_footer">
            <Space size={'large'}>
              <Button type="primary" onClick={onFinish}>
                保存
              </Button>
              <Button
                onClick={() => {
                  goto('/distributionPolicy/list')
                }}>
                返回列表页
              </Button>
            </Space>
          </div>
        </Spin>
      </Card>
    </div>
  )
}
export default Index
