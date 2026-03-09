/*
 * @Author: binbinyu
 * @Date: 2026-01-22
 * @LastEditTime: 2026-01-22
 * @LastEditors: binbinyu
 * @Description: 图配置服务数据详情
 */

import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailView from '@/views/graph-query/detail'

@MyHocPage
class GraphDataDetail extends BasePage {
  static menuRule = [''] //菜单权限所用字段
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    // console.log(this.props)
  }

  render() {
    return <DetailView {...this.props} />
  }
}

export default GraphDataDetail
