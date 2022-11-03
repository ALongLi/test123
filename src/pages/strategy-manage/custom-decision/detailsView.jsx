/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/customDecision/DetailsView'
import React from 'react'

@MyHocPage
class Index extends BasePage {
  static menuRule = ['custom_decision:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }

  render() {
    return (
      <div className="main-con">
        <DetailsView {...this.props} />
      </div>
    )
  }
}

export default Index
