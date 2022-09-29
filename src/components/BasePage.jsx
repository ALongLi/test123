import React, { Component } from 'react'
import { connect, useSelector } from 'react-redux'
import Forbidden from '@/pages/forbidden'
import qConfigData from '@/config/qconfig'
import service from '@/services/request'
import { useNavigate } from 'react-router-dom'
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
function mapStateToProps(state) {
  const { userInfo, eventPoint } = state.common
  return { userInfo, eventPoint }
}
const MyHocPage = (WrappedComponent) => {
  @connect(mapStateToProps)
  class WrapComponent extends Component {
    componentDidMount() {
      document.title = WrappedComponent.title || '风控决策引擎'
    }
    renderView = () => {
      const { userInfo } = this.props
      const menuRule = WrappedComponent.menuRule
      if (!menuRule) {
        //不需要权限
        return <WrappedComponent {...this.props} />
      }
      const rulelist = userInfo.roles.filter((item, index) => {
        return menuRule.includes(item)
      })
      if (rulelist.length > 0) {
        return <WrappedComponent {...this.props} />
      } else {
        //无权限
        return <Forbidden {...this.props} />
      }
    }
    render() {
      //   const { res, env } = this.state
      //   const { title } = res.initialState
      return (
        <>
          {/* {title ? (
            <Head>
              <title>{`${title}[${env}]`}</title>
            </Head>
          ) : null} */}
          {this.renderView()}
        </>
      )
    }
  }
  return WrapComponent
}
export { MyHocPage }

export const withNavigation = (Component) => {
  console.log('withNavigation', location)
  // const { userInfo, eventPoint } = useSelector(({ common }) => common)
  const urlSearchParams = new URLSearchParams(window.location.search.slice(1))
  //split方法
  // 把键值对列表转换为一个对象
  const params = Object.fromEntries(urlSearchParams.entries())

  return (props) => (
    <Component
      {...props}
      navigate={useNavigate()}
      goto={useNavigate()}
      queryObj={params}
      query={params}
      userInfo={useSelector(({ common }) => common?.userInfo)}
      eventPoint={useSelector(({ common }) => common?.eventPoint)}
      roles={useSelector(({ common }) => common?.userInfo.roles)}
      // userInfo={userInfo}
      // eventPoint={eventPoint}
    />
  )
}

export default MyBasePage
