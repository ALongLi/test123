/*
 * @Author: zhenwangYang
 * @Date: 2023-4-11
 * @LastEditTime: 2023-4-11
 * @LastEditors: zhenwangYang
 * @Description: 拼接属性管理
 */
import React,{Component} from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/contract/contract-scene'

@MyHocPage
class Index extends Component {
  static menuRule = ['complex_attribute:view'] //菜单权限所用字段
  render() {
    const {
      userInfo: { roles },
      goto,
      query
    } = this.props
    return (
      <div className="main-con">
         <TableList goto={goto} roles={roles} query={query}></TableList>
      </div>
    )
  }
}

export default Index
