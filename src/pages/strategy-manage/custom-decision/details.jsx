/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-10
 * @LastEditors: zhenwangYang
 * @Description: 特征详情
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/customDecision/Detail'
@MyHocPage
class Index extends BasePage {
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props)
  }
  render() {
    const {
  
      eventPointRead,
      eventPointWrite
    } = this.props
    return (
      <div className="main-con">
        <TableList {...this.props}
        eventPointRead={eventPointRead}
        eventPointWrite={eventPointWrite}
         />
      </div>
    )
  }
}
export default Index
