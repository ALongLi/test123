import React, { Component } from 'react'
import { useSelector } from 'react-redux'
// import Forbidden from '@/pages/forbidden'
import qConfigData from '@/config/qconfig'
import service from '@/services/request'
import { useNavigate, useRouteLoaderData, useSearchParams } from 'react-router-dom'
import queryString from 'query-string'
import * as clogging from '@/utils/clogging'

class MyBasePage extends Component {
  constructor(props) {
    super(props)
    this.state = { date: new Date() }
  }
  async componentDidMount() {
    // 更新入口参数
    this.setState({ date: new Date(), name: 'lal' })
  }
  async fetchData(params = {}) {
    try {
      const defaultOptions = {
        method: 'POST',
        showMsg: true,
      }
      const options = Object.assign({}, defaultOptions, params)
      const response = await service(options)
      return response
    } catch (error) {
      if (error.response.status === 403) {
        return { code: '-1', body: {} }
      }
      clogging.custom({
        type: "error",
        title: "组件BasePage.fetchData方法出错",
        message: error.message
      })
      throw error
    }
  }
  async fetchDataForNSE(params = {}) {
    // try {
    //   const response = await requestNSE(params)
    //   return response
    // } catch (error) {
    //   if (error.response.status === 403) {
    //     return { code: '-1', body: {} }
    //   }
    //   throw error
    // }
  }
  //第一个参数分类，第二个参数具体key
  getQConfig = (category, key) => {
    const configData = qConfigData[category]
    if (!configData && Object.key(configData).length < 1) {
      return {}
    }
    if (key) {
      //传了第二个参数只取对应数据
      return qConfigData[category]?.[key] || {}
    }
    return configData
  }
  sendMetric = ({ product = 'NFES', type, value }) => {
    //待完善
  }
  /*
  errObj类型，
  示例：{type:'error',title:'请尔发送出错',message:'xxxxxxxx',addInfo:{name:'test',clientid:'111111'}}
  */
  clogErr = ({ type = 'error', title, error, addInfo = {} }) => {
    //待完善
  }
}
export const MyHocPage = (Component) => {
  return (props) => (
    <Component
      {...props}
      goto={useNavigate()}
      userInfo={useSelector(({ common }) => common?.userInfo)}
      eventPoint={useSelector(({ common }) => common?.eventPoint)}
      eventPointRead={useSelector(({ common }) => common?.eventPointRead)}
      eventPointWrite={useSelector(({ common }) => common?.eventPointWrite)}
      roles={useSelector(({ common }) => common?.userInfo.roles)}
      searchParams={useSearchParams()[0]}
      tenantDomain={useRouteLoaderData('root-layout') || {}}
      // query={Object.fromEntries(useSearchParams()[0].entries())}
      query={queryString.parse(location.search)}
      type={useSearchParams()[0].get('type')}
    />
  )
}
export const withNavigation = MyHocPage
export default MyBasePage
