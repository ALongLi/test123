/*
 * @Author: binbinYu
 * @Date: 2023-10-20
 * @LastEditTime: 2022-10-20
 * @LastEditors: binbinYu
 * @Description: 属性监控详情页
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import Details from '@/views/fact-monitor/attribute/details'
import { getDetail } from '@/services/fact-monitor/attribute'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['rule_biz:edit', 'B00000074'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    const title = '属性监控详情监控详情|风控决策引擎'
    let details = {}
    const { type = '', id = '' } = this.props.query || {}
    if (type == 'view' || type == 'edit') {
      const res = await getDetail({ id })
      details = res.body || {}
    }
    this.setState({
      title,
      type,
      id,
      details,
    })
  }
  render() {
    const {
      userInfo: { roles },
      eventPointWrite,
    } = this.props
    const { type, id, details } = this.state
    return (
      <div className="main-con">
        {details && (
          <Details
            {...this.props}
            roles={roles}
            type={type}
            id={id}
            details={details}
            eventPointWrite={eventPointWrite}
          />
        )}
      </div>
    )
  }
}

export default Index
