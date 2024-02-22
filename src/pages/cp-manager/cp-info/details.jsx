/*
 * @Author: zhenwangYang
 * @Date: 2021-10-22
 * @LastEditTime: 2023-5-10
 * @LastEditors: zhenwangYang
 * @Description: CP管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/CpInfo/Details'
import { getDetail } from '@/services/cp-manager'

@MyHocPage
class Index extends Component {
  state = {
    details: null,
  }
  async componentDidMount() {
    let details = {}
    const { epNo = '', sceneCode = '', sceneContractVersion = '' } = this.props?.query || {}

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
      details,
    })
  }
  render() {
    const { details } = this.state
    const {
      userInfo: { roles },
      goto,
      query: { type = '' },
      eventPointRead,
      eventPointWrite
    } = this.props || {}
    //  const { type = '' } = this.props?.query || {}
    return (
      <div className="main-con">
        {details && <TableList goto={goto} details={details} type={type} 
             eventPointRead={eventPointRead}
             eventPointWrite={eventPointWrite}
          />}
      </div>
    )
  }
}
export default Index
