/*
 * @Author: yunli5
 * @Date: 2023-8-25
 * @LastEditTime: 2023-8-25
 * @LastEditors: yunli5
 * @Description: 策略熔断配置
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/CircuitBreak/Config/TableList'
import {getAllRiskDomains} from '@/services/common'

@MyHocPage
class Index extends Component {
  state = {
    authDomainList:[],
  }
  async componentDidMount() {
    const riskdomain = await getAllRiskDomains()
    if (riskdomain.code == '0') {
     
      this.setState({
        authDomainList:riskdomain.body,
      })
    }   
   
  }
  render() {
    const {
      userInfo: { roles, authDomainTree },
      goto,
      eventPoint,
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        <TableList roles={roles} goto={goto} eventPoint={eventPoint} 
         eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} authDomains={this?.state?.authDomainList}></TableList>
      </div>
    )
  }
}

export default Index
