/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/cp-manager/AttrbuteScript/DetailsView'
import DetailsViewNew from '@/views/cp-manager/AttrbuteScript/DetailsViewNew'
import { getDetail } from '@/services/cp-manager/attrbute-script'
import { platform } from '@/utils'
@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    const { ruleNo = '', ruleVersion = '' } = this.props?.query || {}
    let details = {}
    if (ruleNo) {
      let res = await getDetail({
        configNo: ruleNo,
        ruleVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      details,
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
      query: { ruleNo, ruleVersion },
      tenantDomain: { rsk_tenant_id = '' },
    } = this.props
    const { details } = this.state
    const isNew = platform === 'nse' && rsk_tenant_id === 'finance'
    return (
      <div className="main-con">
        {details && (
          isNew ? (
            <DetailsViewNew
              goto={goto}
              ruleNo={ruleNo}
              ruleVersion={ruleVersion}
              roles={roles}
              details={details}></DetailsViewNew>
          ) : (
            <DetailsView
              goto={goto}
              ruleNo={ruleNo}
              ruleVersion={ruleVersion}
              roles={roles}
              details={details}></DetailsView>
          )
        )}
      </div>
    )
  }
}

export default Index
