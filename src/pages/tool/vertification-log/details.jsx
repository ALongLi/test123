import { Button, Card, Space } from 'antd'
import { useState, useEffect } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { publishTypeEnum } from '@/config/vertificationRule'
import { withNavigation } from '@/components/BasePage'
import { getConfigLogDetail } from '@/services/vertification-rule'

function Details({ goto, query }) {
  const { id } = query
  const [configSource, setConfigSource] = useState({})

  useEffect(() => {
    (async function fetchData() {
      const res = await getConfigLogDetail({ id })
      let data = { ...res.body }
      data.enable = data.enable == true ? '启用' : '禁用'
      data.source = publishTypeEnum.list[data?.source]
      setConfigSource(data)
    })()
  }, [])


  return (
    <div>
      <Card title="日志详情">
        <ProDescriptions
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={configSource}
          columns={[
            {
              title: '配置编号',
              dataIndex: 'refRuleNo',
              copyable: true,
            },
            {
              title: '版本',
              dataIndex: 'version',
              copyable: true,
            },
            {
              title: '变更描述',
              dataIndex: 'message',
              copyable: true,
            },
            {
              title: '应用范围',
              dataIndex: 'applyScope',
              copyable: true,
              render: (val) => ('*' === val ? '全部' : val),
            },
            {
              title: '是否启用',
              dataIndex: 'enable',
              copyable: true,
            },
            {
              title: '来源',
              dataIndex: 'source',
            },
            {
              title: '白名单',
              dataIndex: 'whitelist',
              ellipsis: true,
              render: (_, { whitelist }) => (
                whitelist ? <span>{whitelist.map(item => <>{item}<br /></>)}</span> : <div></div>
              ),
            },
            {
              title: '黑名单',
              dataIndex: 'blacklist',
              ellipsis: true,
              render: (_, { blacklist }) => (
                blacklist ? <span>{blacklist.map(item => <>{item}<br /></>)}</span> : <div></div>
              ),
            },
            {
              title: '创建人',
              dataIndex: 'createUserName',
              valueType: 'select',
            },
            {
              title: '创建时间',
              dataIndex: 'createAt',
              valueType: 'select',
            },
            {
              title: '更新人',
              dataIndex: 'updateUserName',
            },
            {
              title: '更新时间',
              dataIndex: 'updateAt',
            },
          ]}></ProDescriptions>
      </Card>
      <div className="details_footer">
          <Space size={'large'}>
            <Button
              onClick={() => {
                goto('/tool/vertification-log')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
    </div>
  )
}

export default withNavigation(Details)