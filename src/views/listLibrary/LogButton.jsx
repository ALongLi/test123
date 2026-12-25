import AuthWrapper from '@/components/AuthWrapper'
import { bwLog } from '@/services/bwlist'
import { MenuUnfoldOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, Modal } from 'antd'
import { useRef, useState } from 'react'

// <td>#if($item.operate==1)<span>录黑</span>
// #elseif($item.operate==2)<span>再次录黑</span>
// #elseif($item.operate==3)<span>录黑回滚</span>
// #elseif($item.operate==4)<span>录白</span>
// #elseif($item.operate==5)<span>离线覆盖</span>
// #elseif($item.operate==6)<span>离线覆盖</span>
// #elseif($item.operate==7)<span>出黑</span>
// #elseif($item.operate==8)<span>人工删除</span>
// #elseif($item.operate==9)<span>录入</span>
// #elseif($item.operate==10)<span>删除</span>
// #end</td>

// <td>#if($item.source==1)
//     <span>实时</span>
// #elseif($item.source==2)
//     <span>离线</span>
// #elseif($item.source==3)
//     <span>人工</span>
// #elseif($item.source==4)
//     <span>海外</span>
// #end</td>

const operateEnum = {
  1: '录黑',
  2: '再次录黑',
  3: '录黑回滚',
  4: '录白',
  5: '离线覆盖',
  6: '离线覆盖',
  7: '出黑',
  8: '人工删除',
  9: '录入',
  10: '删除',
}
const sourceEnum = {
  1: '实时',
  2: '离线',
  3: '人工',
  4: '海外',
}
export default function LogButton({ record, ...props }) {
  const globalData = useRef()
  const [dataSource, setDataSource] = useState([])
  const [open, setOpen] = useState(false)

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
    },
    {
      title: '类型',
      dataIndex: 'keyType',
    },
    {
      title: '值',
      dataIndex: 'keyValue',
      render: (text) => <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span>,
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNo',
    },
    {
      title: '规则版本',
      dataIndex: 'version',
    },
    {
      title: '操作',
      dataIndex: 'operate',
      valueEnum: operateEnum,
    },
    // {
    //   title: '数据来源',
    //   dataIndex: 'source',
    //   valueEnum: sourceEnum,
    // },
    {
      title: '操作人',
      dataIndex: 'opUserName',
    },
    {
      title: '录入描述',
      dataIndex: 'opDetail',
    },
    {
      title: '数据来源',
      dataIndex: 'source',
      valueEnum: sourceEnum,
      render: (_, record) => {
        const sourceText = sourceEnum[record?.source] ?? ''
        const extraValues = [record?.extra?.sourceTenantId, record?.extra?.operationPortal].filter(
          (value) => value != null && String(value).trim() !== ''
        )
        return `${sourceText}${extraValues.map((value) => `(${value})`).join('')}`
      },
    },
    {
      title: '开始时间',
      dataIndex: 'startValidDate',
    },
    {
      title: '结束时间',
      dataIndex: 'endValidDate',
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
    },
  ]
  const openLog = async () => {
    const { id, bwNo, corp } = record
    const { code, body } = await bwLog(id, bwNo, corp)
    const { history } = body
    globalData.current = history
    setDataSource(history)
    setOpen(true)
  }
  return (
    <>
      <AuthWrapper auth={['B00000200']}>
        <Button type="primary" size="small">
          <a target="blank" onClick={openLog}>
            {/* href={`${getConfigInfosec(getEnv())}/bwlist/${record['id']}/log?bwNo=${record['bwNo']}`}> */}
            查看
          </a>
        </Button>
      </AuthWrapper>
      <Modal
        title={'名单更新日志'}
        width={'90vw'}
        open={open}
        wrapClassName="modal-wrap"
        onOk={() => {
          setOpen(false)
          // setDiffState({ openModal: false })
        }}
        onCancel={() => {
          setOpen(false)
          // setDiffState({ openModal: false })
        }}>
        <ProTable
          columns={columns}
          dataSource={dataSource || []}
          search={false}
          // options={false}
          headerTitle={
            <>
              <MenuUnfoldOutlined className="mr5" />
                <span className="inline-block font-size-16 font-bold mr5">查询结果</span>
            <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
            </>
          }
          options={{
            show: false,
            density: false,
            fullScreen: false,
            setting: true,
            reload: false,
            search: {
              onSearch: (value) => {
                if (!value) {
                  setDataSource(globalData.current)
                } else {
                  let globalCartQuery = dataSource.filter((item, index) => {
                    let isCheck = false
                    for (let key in item) {
                      let itemString = String(item[key])
                      if (key == 'operate') {
                        itemString = operateEnum[item[key]]
                      }
                      if (key == 'source') {
                        itemString = sourceEnum[item[key]]
                      }
                      if (itemString.indexOf(value) > -1) {
                        isCheck = true
                      }
                    }
                    return isCheck
                  })

                  setDataSource(globalCartQuery)
                }

                // this.globalSearch(value)
              },
            },
          }}
          rowKey="id"
          pagination={{
            hideOnSinglePage: false,
          }}
        />
      </Modal>
    </>
  )
}
