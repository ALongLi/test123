/*
 * @Author: ziqian.wang
 * @Date: 2022-12-22
 * @LastEditTime: 2022-12-22
 * @LastEditors: ziqian.wang
 * @Description: 模型
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/model-platform/history-model/TableList'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_model:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    return (
      <div className="main-con">
          {<TableList {...this.props}></TableList>}
      </div>
    )
  }
}
export default Index
