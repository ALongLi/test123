/*
 * @Author: yunli5
 * @Date: 2023-8-25
 * @LastEditTime: 2023-8-25
 * @LastEditors: yunli5
 * @Description: 策略熔断配置详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Detail from '@/views/CircuitBreak/Config/Detail'
import { getDetailById } from '@/services/circuit-break'
import {getAllRiskDomains} from '@/services/common'

@MyHocPage
class Details extends BasePage {
  static menuRule = ['rule_circuit_break:view', 'rule_circuit_break:edit'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  state = {
    authDomainList:[],
  }
  async getInitialState(ctx) {
    let details = {}
    const { type = '', id = '' } = this.props.query || {}
    if (type == 'view' || type == 'edit') {
      const res = await getDetailById(id)
      details = res.body || {}
      this.setState({
        details,
      })
    }
  
  }
  componentDidMount = async () => {
    await this.getInitialState()
    const riskdomain = await getAllRiskDomains()
    if (riskdomain.code == '0') {
     
      this.setState({
        authDomainList:riskdomain.body,
      })
    }   


  }
  renderView = () => {
    const { type, id } = this.props.query || {}
    const {
      userInfo: { roles, authDomainTree },
      goto,
      eventPoint,
      eventPointRead,
      eventPointWrite,
    } = this.props
    const { details } = this.state
    if (['view', 'edit'].includes(type) && details) {
      return (
        <Detail
          type={type}
          id={id}
          goto={goto}
          roles={roles}
          eventPoint={eventPoint}
          eventPointRead={eventPointRead} 
          eventPointWrite={eventPointWrite}
           authDomains={this?.state?.authDomainList}
          details={details}></Detail>
      )
    } else if (type == 'add') {
      return (
        <Detail
          type={type}
          id={id}
          goto={goto}
          roles={roles}
          eventPoint={eventPoint}
          eventPointRead={eventPointRead} 
           eventPointWrite={eventPointWrite}
          authDomains={this?.state?.authDomainList}
          details={details}></Detail>
      )
    }
  }

  render() {
    return <div className="main-con">{this.renderView()}</div>
  }
}
export default Details
