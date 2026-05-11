import React, { useEffect, useRef, useState } from 'react'
import ProDescriptions from '@ant-design/pro-descriptions'
import { Button, Space, Card, Modal, message, Table } from 'antd'
import { connect, useSelector } from 'react-redux'
import MyEditor from '@/components/MyEditor'
import { EditTableBus, History } from '../../component'

import styles from './index.module.scss'

const DetailsView = (props) => {
  const { goto, query } = props
  const type = query.type
  const [details, setDetail] = useState(() => {
    const newRickText = props.details.richTextDesc?.replace('<br>', '') || '' //把第一行的<br>替换掉，这个换行符是自动生成的
    let is_finite = true
    if (newRickText.indexOf('\n') > -1) {
      //有换行符是要显示的
      is_finite = true
    } else {
      //就一行，判断下这里面有没内容
      is_finite = />(.+)<\/p>/.test(newRickText) //判断是否有值
    }

    return {
      ...props.details,
      is_finite,
    }
  })
  const [param, setParam] = useState(() => {
    let tmp = { input: [], output: [] }
    details.fields?.forEach((item) => {
      if (item.validateType == 'REQUEST') {
        tmp.input.push(item)
      } else {
        tmp.output.push(item)
      }
    })
    return tmp
  })
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)
  // 契约-入参信息
  const inputTableRef = useRef()
  // 契约-出参信息
  const outputTableRef = useRef()
  return (
    <div className="con-bg">
      <Card title="基础信息">
        <ProDescriptions
          labelStyle={{
            width: '100px',
            justifyContent: 'flex-end',
          }}
          column={1}
          title=""
          dataSource={details}
          columns={[
            {
              title: '接入点',
              dataIndex: 'epNo',
              render: (value) => {
                return <span>{eventPointRead.selectMap[value]}</span>
              },
            },
            {
              title: '业务契约描述',
              dataIndex: 'desc',
            },
          ]}></ProDescriptions>
      </Card>
      <Card title="契约入参">
        <EditTableBus
          tableRef={inputTableRef}
          validateType="REQUEST"
          query={query}
          fieldsData={param.input}
        />
      </Card>
      <Card title="契约出参">
        <EditTableBus
          tableRef={outputTableRef}
          validateType="RESPONSE"
          query={query}
          fieldsData={param.output}
        />
      </Card>
      {details.is_finite && (
        <Card title="契约备注">
          <MyEditor readOnly value={details.richTextDesc} />
        </Card>
      )}

      {/* <History goto={goto} query={query} /> */}
      <div className={styles.fmDetails_footer}>
        <div className={styles.fmDetails_footer_left}></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/business-contract/contract-list')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default DetailsView
