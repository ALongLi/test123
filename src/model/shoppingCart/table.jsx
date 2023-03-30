import { Space, Button } from 'antd'
import AuthWrapper from '@/components/AuthWrapper'
import './table.ctc.css'
import { getEnv } from '@/utils'
export const shoppingList = (req, anyRule) => {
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
      title: '接入点',
      dataIndex: 'epNosDesc',
      width: 200,
      render: (epNosDesc) => {
        //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="wspre">{text}</span>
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
        return <span className="wsbs wbba">{comment}</span>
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
                <a href={record.linkUrl} target="_blank" name="look">
                  查看
                </a>
              </Button>
              <AuthWrapper auth={['shopping_cart:delete']}>
                <Button type="primary" size="small" danger>
                  <a className="delrow" name="delete">
                    删除
                  </a>
                </Button>
           </AuthWrapper>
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
        //epNos=['fasdfasdfsdaf','rqwerqwerqwe']
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="wspre">{text}</span>
      },
    },
    {
      title: '风险域',
      dataIndex: 'riskDomain',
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
        return <span className="wsbs wbba">{comment}</span>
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
                <a href={record.linkUrl} target="_blank" name="look">
                  查看
                </a>
              </Button>
              {anyRule.ruleDelete && (
                <Button type="primary" size="small" danger>
                  <a className="delrow" name="delete">
                    删除
                  </a>
                </Button>
              )}
            </Space>
          </div>
        )
      },
    },
  ]
  const publishColumns = [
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
        // //return <span className="wspre">{text}</span>
        // return <>{text}</>
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="wbba wsbs">{text}</span>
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
        return <span className="dib w100">{comment}</span>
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
        // //return <span className="wspre">{text}</span>
        // return <>{text}</>
        const text = epNosDesc.length > 0 && epNosDesc.join('\n\r')
        return <span className="wbba wsbs">{text}</span>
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
        return <span className="dib w100">{comment}</span>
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
        return <span className="wspre">{text}</span>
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
        return <span className="wspre">{text}</span>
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
  return {
    detail: {
      old: detailForCart,
      nes: nseDetailForCart,
    },
    publishColumns: {
      old: publishColumns,
      nse: nsePublishColumns,
    },
    shoppingCartColumns: {
      nse: columnsNSE,
      old: columns,
    },
  }
}
