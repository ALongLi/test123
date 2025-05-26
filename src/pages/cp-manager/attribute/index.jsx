/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-10-12
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/Attrbute/TableList'
import TableListNew from '@/views/cp-manager/Attrbute/TableListNew'
import { platform } from '@/utils'
import { useRouteLoaderData } from 'react-router-dom'
@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      query: { ruleNo },
      tenantDomain: { rsk_tenant_id = '' },
    } = this.props
    const isNew = platform === 'nse' && rsk_tenant_id === 'finance'
    return (
      <div className="main-con">
        {isNew ? (
          <TableListNew
            goto={this.props.goto}
            roles={roles}
            ruleNo={ruleNo}
          />
        ) : (
          <TableList
            goto={this.props.goto}
            roles={roles}
            ruleNo={ruleNo}
          />
        )}
      </div>
    )
  }
}
export default Index
