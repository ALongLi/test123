import React, { Component } from 'react'
import { connect, useSelector } from 'react-redux'
import Forbidden from '@/pages/forbidden'
import qConfigData from '@/config/qconfig'
import service from '@/services/request'
import { useNavigate, useSearchParams } from 'react-router-dom'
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
      }
      const options = Object.assign({}, defaultOptions, params)
      const response = await service(options)
      return response
    } catch (error) {
      if (error.response.status === 403) {
        return { code: '-1', body: {} }
      }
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
  // const { userInfo, eventPoint } = useSelector(({ common }) => common)
  const urlSearchParams = new URLSearchParams(window.location.search.slice(1))
  // 把键值对列表转换为一个对象
  const params = Object.fromEntries(urlSearchParams.entries())
  return (props) => (
    <Component
      {...props}
      goto={useNavigate()}
      query={params}
      userInfo={useSelector(({ common }) => common?.userInfo)}
      eventPoint={useSelector(({ common }) => common?.eventPoint)}
      roles={useSelector(({ common }) => common?.userInfo.roles)}
      searchParams={useSearchParams()[0]}
    />
  )
}
export const withNavigation = MyHocPage
export default MyBasePage
