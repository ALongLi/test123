/*
 * @Author: yunli5
 * @Date: 2023-8-25
 * @LastEditTime: 2023-8-28
 * @LastEditors: yunli5
 * @Description: 规则熔断采样
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Sample from '@/views/CircuitBreak/Config/Sample'

@MyHocPage
class Details extends BasePage {
  static menuRule = ['rule_circuit_break:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    const { configId, eventPoint, desc, thresholdType, configNo } = this.props.query || {}
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        <Sample
          configId={configId}
          configNo={configNo}
          goto={goto}
          eventPoint={eventPoint}
          desc={desc}
          thresholdType={thresholdType}></Sample>
      </div>
    )
  }
}
export default Details
