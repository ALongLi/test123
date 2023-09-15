/*
 * @Author: yunli5
 * @Date: 2023-8-28
 * @LastEditTime: 2023-8-28
 * @LastEditors: yunli5
 * @Description: 策略熔断解除操作
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
// import TableList from '@/views/CircuitBreak/Unbind'
import TableList from '@/views/CircuitBreak/Unbind'

//'@/views/CircuitBreak/Log'

@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles, authDomainTree },
      goto,
      eventPoint
    } = this.props
    return (
      <div className="main-con">
        <TableList roles={roles} goto={goto} eventPoint={eventPoint} authDomains={authDomainTree}></TableList>
      </div>
    )
  }
}

export default Index
