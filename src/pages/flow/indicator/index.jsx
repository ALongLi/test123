/*
 * @Author: zhenwangYang
 * @Date: 2022-1-6
 * @LastEditTime: 2022-1-17
 * @LastEditors: zhenwangYang
 * @Description: 特征编辑
 */
import React from 'react'
import { MyHocPage } from '@/components/MyBasePage'
import { BasePage } from '@ctrip/nfes-mvc/lib'
import { NfesContext } from '@ctrip/nfes'
import { connect } from 'react-redux'
import DetailsView from '@/views/flow/indicator/DetailsView'
import { identiDetail } from '@/services/flow'
import { getDecisionCode } from '@/redux/actions'
@MyHocPage
class Index extends BasePage {
  static menuRule = ['nse_identification_tree:view'] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  async getInitialState(ctx) {
    const title = '风控决策引擎'
    return {
        title
    }
  }
  async componentDidMount() {
    // console.log(1111
      this.goto('/flow/recognition')
  }
  render() {

    return (
        <div>
            
      </div>
    )
  }
}

export default Index
