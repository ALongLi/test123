/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/contract/business-contract/DetailsView'
import { getDetail,queryFieldList, queryFieldListAgg } from '@/services/business-contract'
@MyHocPage
class Index extends Component {
  static menuRule = ['B00000270'] //菜单权限所用字段
  state = {}
  async componentDidMount() {
    const query = this.props?.query || {}
    const { type, epNo } = query
    let details = {}
    if (epNo) {
      let res = await getDetail({
        epNo,
        isDraft: true,
      })
      const fieldList=await queryFieldListAgg({ epNo,isDraft:true,isEdit:false})
debugger
      if (res.code === '0' && fieldList.code=='0') {
        details={
          ...res.body,
          fields:fieldList.body
        }
      }
    }
    this.setState({
      details,
      query,
    })
  }

  render() {
    const {
      userInfo: { roles },
      goto,
    } = this.props
    const { details, query } = this.state
    return (
      <div className="main-con">
        {details && (
          <DetailsView goto={goto} roles={roles} query={query} details={details}></DetailsView>
        )}
      </div>
    )
  }
}

export default Index
