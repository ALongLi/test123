/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2021-10-12
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
// import { connect } from 'react-redux'
import TableList from '@/components/CpManager/CpInfo/Details'
import { getDetail } from '@/services/cp-manager'
import { querystring } from '@ctrip/nfes-util'
@MyHocPage
class Index extends MyBasePage {
  // async getInitialState(ctx) {
  //   let details = {}
  //   const { epNo = '', sceneCode = '', type = '', sceneContractVersion = '' } = ctx.query || {}
  //   if (sceneCode) {
  //     let res = await getDetail({
  //       epNo: epNo,
  //       sceneCode: sceneCode,
  //       sceneContractVersion,
  //     })
  //     if (res.code === '0') {
  //       details = res.body
  //     }
  //   }
  //   return {
  //     details,
  //     type,
  //     sceneContractVersion,
  //   }
  // }
  async componentDidMount() {
    let details = {}
    const {
      epNo = '',
      sceneCode = '',
      type = '',
      sceneContractVersion = '',
    } = this.props?.query || {}

    if (sceneCode) {
      let res = await getDetail({
        epNo: epNo,
        sceneCode: sceneCode,
        sceneContractVersion,
      })
      if (res.code === '0') {
        details = res.body
      }
    }
    this.setState({
      type,
      details,
    })
  }
  render() {
    const { details, type = '' } = this.state
    return (
      <div className="main-con">
        {type && (
          <h3 className="main-title">{type === 'view' ? '场景契约查看' : '场景契约编辑'}</h3>
        )}

        {/* <NfesContext.Consumer>
          {({ goto }) => <TableList goto={goto} details={details} type={type}></TableList>}
        </NfesContext.Consumer> */}
        {details && <TableList goto={this.props.goto} details={details} type={type} />}
      </div>
    )
  }
}
export default Index
