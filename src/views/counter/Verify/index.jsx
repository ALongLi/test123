import React, { useState } from 'react'
import { Tabs, Space, Button } from 'antd'
import Verify from '../Components/VerifyForm'
const { TabPane } = Tabs
const Index = (props) => {
  const { details, goto, ruleVersion,ruleNo } = props
  const [key, setKey] = useState('verify')
  const callback = (key) => {
    setKey(key)
  }
  return (
    <div
      className="con-bg"
      style={{
        padding: '0 24px',
      }}>
      <Tabs defaultActiveKey={key} onChange={callback}>
        <TabPane tab="离线验证" key="verify">
          <Verify details={details} ruleNo={ruleNo} ruleVersion={ruleVersion} />
        </TabPane>
        {/* <TabPane tab="离线验证记录" key="verifyHis">
          <VerifyHis details={details} />
        </TabPane> */}
      </Tabs>
      <div className="details_footer">
        <div className="details_footer_left"></div>
        <Space size={'large'}>
          <Button
            type="primary"
            onClick={() => {
              goto('/counter')
            }}>
            返回列表页
          </Button>
        </Space>
      </div>
    </div>
  )
}
export default Index
