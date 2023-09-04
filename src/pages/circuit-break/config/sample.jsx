/*
 * @Author: yunli5
 * @Date: 2023-8-25
 * @LastEditTime: 2023-8-28
 * @LastEditors: yunli5
 * @Description: 规则熔断采样
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Sample from  '@/views/CircuitBreak/Config/Sample'

@MyHocPage
class Details extends BasePage {
  // static menuRule = ['async_risk_task:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    const {  configId,eventPoint,desc } = this.props.query || {}
    const {
      userInfo: { roles },
      goto,
    } = this.props
    return (
      <div className="main-con">
        <Sample configId={configId} goto={goto}  eventPoint={eventPoint} desc={desc}></Sample>
      </div>
    )
  }
}
export default Details

