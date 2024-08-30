import React, { Component } from 'react'
import { Result } from 'antd'
import { SmileOutlined } from '@ant-design/icons'
import { platform, platformEnum } from '@/utils'
import multiplePlatformText from '@/config/multiplePlatformText'
import {getTenantGenerate} from '@/services/tenant/tenAndUser'

export default class Index extends Component {
 async componentDidMount() {
    const result=await getTenantGenerate({tenantId:'finance'})
  }

  render() {
    const resultTitle = multiplePlatformText[platform].subTitle || 'Welcome to CloudWeb'
    // const resultTitle =
    //   platform == platformEnum.NSE
    //     ? '新版决策引擎'
    //     : platform == platformEnum.SC
    //     ? '行智辅助管理平台'
    //     : '围栏决策引擎'
    return (
      <div
        style={{
          height: '100%',
          background: '#fff',
        }}>
        <Result
          // status="success"
          icon={<SmileOutlined />}
          title={resultTitle}
        />
      </div>
    )
  }
}
