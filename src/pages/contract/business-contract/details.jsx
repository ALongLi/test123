/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/contract/business-contract/Details'
import { getDetail, queryFieldList } from '@/services/business-contract'

@MyHocPage
class Index extends Component {
  static menuRule = ['B00000271'] //菜单权限所用字段
  state = {}
  async componentDidMount() {
    const query = this.props?.query || {}
    const { type, epNo } = query
    let details = {}
    if (type == 'edit' || type == 'copy') {
      let res = await getDetail({
        epNo,
        isDraft: true
      })
      const fieldList = await queryFieldList({ epNo, isDraft: true, isEdit: true })

      if (res.code === '0' && fieldList.code == '0') {
        details = {
          ...res.body,
          fields: fieldList.body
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
          <TableList goto={goto} roles={roles} query={query} details={details}></TableList>
        )}
      </div>
    )
  }
}

export default Index
