/*
 * @Author: yunli5
 * @Date: 2023-8-25
 * @LastEditTime: 2023-8-25
 * @LastEditors: yunli5
 * @Description: 策略熔断配置详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Detail from  '@/views/CircuitBreak/Config/Detail'

@MyHocPage
class Details extends BasePage {
  static menuRule = ['rule_circuit_break:view','rule_circuit_break:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    const { type, id } = this.props.query || {}
    const {
      userInfo: { roles,authDomainTree },
      goto,
      eventPoint
    } = this.props
    
    return (
      <div className="main-con">
        <Detail type={type} id={id} goto={goto} roles={roles} eventPoint={eventPoint} authDomains={authDomainTree}></Detail>
      </div>
    )
  }
}
export default Details

