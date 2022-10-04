import React, { Component } from 'react'
import { Result } from 'antd'
import { SmileOutlined } from '@ant-design/icons'

export default class Index extends Component {
  // componentDidMount() {}

  render() {
    return (
      <div
        style={{
          height: '100%',
          background: '#fff',
        }}>
        <Result
          // status="success"
          icon={<SmileOutlined />}
          title={'欢迎来到风控决策引擎'}
        />
      </div>
    )
  }
}
