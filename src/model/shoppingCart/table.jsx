import { Space, Button } from 'antd'
import AuthWrapper from '@/components/AuthWrapper'
import { isTeant } from '@/utils/index'
//export const shoppingList = (req, anyRule) => {
const columns = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
  },
  {
    title: '规则类型',
    dataIndex: 'ruleCartTypeDesc',
  },
  {
    title: '版本号',
    dataIndex: 'ruleVersion',
  },
  {
    title: '接入点',
    dataIndex: 'epNosDesc',
    width: 200,
    render: (epNosDesc) => {
      //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
      const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
      return <span className="whitespace-pre">{text}</span>
    },
  },
  {
    title: '所属平台',
    dataIndex: 'platform',
  },
  {
    title: '所属团队',
    dataIndex: 'teamdesc',
  },
  {
    title: '变更描述',
    dataIndex: 'comment',
    width: 300,
    render: (comment) => {
      return <span className="whitespace-break-spaces break-all">{comment}</span>
    },
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
  {
    title: '操作',
    key: 'action',
    render: (text, record) => {
      return (
        <div className="w120">
          <Space size="middle">
            <Button type="primary" size="small">
              <a href={record.linkUrl} target="_blank" name="look" rel="noreferrer">
                查看
              </a>
            </Button>
            <AuthWrapper auth={['shopping_cart:delete', 'FP30642']}>
              <Button type="primary" size="small" danger>
                <a className="delrow" name="delete">
                  删除
                </a>
              </Button>
            </AuthWrapper>

            <Button type="primary" size="small">
              <a className="diff" name="diff" rel="noreferrer">
                差异比较
              </a>
            </Button>
          </Space>
        </div>
      )
    },
  },
]
const columnsNSE = [
  {
    title: '名称',
    dataIndex: 'ruleNo',
    width: 200,
  },
  {
    title: '类型',
    dataIndex: 'ruleCartTypeDesc',
    width: 140,
  },
  {
    title: '版本号',
    dataIndex: 'ruleVersion',
    width: 150,
  },
  {
    title: '接入点',
    dataIndex: 'epNosDesc',
    width: 200,
    render: (epNosDesc) => {
      //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
      const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
      return <span className="whitespace-pre">{text}</span>
    },
    hideInTable: isTeant,
  },
  {
    title: '风险域',
    dataIndex: 'riskDomain',
    width: 300,
    hideInTable: isTeant,
  },
  // {
  //   title: '所属团队',
  //   dataIndex: 'teamdesc',
  //   hideInTable: isTeant,
  // },
  {
    title: '变更描述',
    dataIndex: 'comment',
    width: 300,
    render: (comment) => {
      return <span className="whitespace-break-spaces break-all">{comment}</span>
    },
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
    width: 120,
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
    width: 170,
  },
  {
    title: '操作',
    key: 'action',
    width: 200,

    render: (text, record) => {
      return (
        <div className="w120">
          <Space size="middle">
            <Button type="primary" size="small">
              <a href={record.linkUrl} target="_blank" name="look" rel="noreferrer">
                查看
              </a>
            </Button>
            <AuthWrapper auth={['shopping_cart:delete', 'FP30642']}>
              <Button type="primary" size="small" danger>
                <a className="delrow" name="delete">
                  删除
                </a>
              </Button>
            </AuthWrapper>

            <Button type="primary" size="small">
              <a className="diff" name="diff" rel="noreferrer">
                差异比较
              </a>
            </Button>
          </Space>
        </div>
      )
    },
  },
]
const oldPublishColumns = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
    render: (text, record) => {
      return (
        <a href={record.linkUrl} target="blank">
          {text}
        </a>
      )
    },
  },
  {
    title: '规则类型',
    dataIndex: 'ruleCartTypeDesc',
  },
  {
    title: '接入点',
    dataIndex: 'epNosDesc',
    width: 200,
    render: (epNosDesc) => {
      // //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
      //   const text=epNosDesc.props && epNos.props.text &&  epNos.props.text.length>0 && epNos.props.text.join('\n\r')
      // //return <span className="whitespace-pre">{text}</span>
      // return <>{text}</>
      const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
      return <span className="break-all whitespace-break-spaces">{text}</span>
    },
  },
  {
    title: '所属平台',
    dataIndex: 'platform',
  },
  {
    title: '所属团队',
    dataIndex: 'teamdesc',
  },
  {
    title: '风险域',
    dataIndex: 'riskDomain',
  },
  {
    title: '变更描述',
    dataIndex: 'comment',
    render: (comment) => {
      return <span className="inline-block w100">{comment}</span>
    },
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
]
const nsePublishColumns = [
  {
    title: '名称',
    dataIndex: 'ruleNo',
    render: (text, record) => {
      return (
        <a href={record.linkUrl} target="blank">
          {text}
        </a>
      )
    },
  },
  {
    title: '类型',
    dataIndex: 'ruleCartTypeDesc',
  },
  {
    title: '接入点',
    dataIndex: 'epNosDesc',
    width: 200,
    render: (epNosDesc) => {
      // //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
      //   const text=epNosDesc.props && epNos.props.text &&  epNos.props.text.length>0 && epNos.props.text.join('\n\r')
      // //return <span className="whitespace-pre">{text}</span>
      // return <>{text}</>
      const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
      return <span className="break-all whitespace-break-spaces">{text}</span>
    },
    hideInTable: isTeant,
  },
  {
    title: '所属平台',
    dataIndex: 'platform',
  },
  {
    title: '所属团队',
    dataIndex: 'teamdesc',
    hideInTable: isTeant,
  },
  {
    title: '风险域',
    dataIndex: 'riskDomain',
    hideInTable: isTeant,
  },
  {
    title: '变更描述',
    dataIndex: 'comment',
    render: (comment) => {
      return <span className="inline-block w100">{comment}</span>
    },
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
]

const detailForCart = [
  {
    title: '规则编号',
    dataIndex: 'ruleNo',
  },
  {
    title: '规则类型',
    dataIndex: 'ruleCartType',
    render: (text) => {
      return <span className="whitespace-pre">{text}</span>
    },
  },
  {
    title: '所属平台',
    dataIndex: 'platform',
  },
  {
    title: '所属团队',
    dataIndex: 'teamdesc',
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
]
const nseDetailForCart = [
  {
    title: '名称',
    dataIndex: 'ruleNo',
  },
  {
    title: '类型',
    dataIndex: 'ruleCartTypeDesc',
    render: (text) => {
      return <span className="whitespace-pre">{text}</span>
    },
  },
  {
    title: '所属平台',
    dataIndex: 'platform',
    hideInTable: true,
  },
  {
    title: '所属风险域',
    dataIndex: 'riskDomain',
    hideInTable: isTeant,
  },
  {
    title: '操作人',
    dataIndex: 'createUserName',
  },
  {
    title: '操作时间',
    dataIndex: 'createAt',
  },
]
const detail = {
  old: detailForCart,
  nse: nseDetailForCart,
}
const shoppingCartColumns = {
  nse: columnsNSE,
  old: columns,
}
//旁路任务页面，新建发布单用的表格
const publishColumns = {
  old: oldPublishColumns,
  nse: nsePublishColumns,
}
export { detail, shoppingCartColumns, publishColumns }
