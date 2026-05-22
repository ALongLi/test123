import React, { Component } from 'react'
import MyBasePage, { MyHocPage } from '@/components/BasePage'
import GraphView from '@/views/bwgraph'
import { bwAtlas } from '@/config/bwconfig'
import { queryGraph } from '@/services/bwlist/graph'

@MyHocPage
export default class Index extends MyBasePage {
  constructor(props) {
    super(props)
  }
  state = {}
  async getInitialState() {
    let { id, corp, listNo, type, value, disable } = this.props.query
    const result = await queryGraph({ ids: [id], corp, step: 3 })
    console.log('result---', result)
    const { nodes = [], types = [] } = result.body[id] || {}
    type = decodeURIComponent(type)
    value = decodeURIComponent(value)
    this.setState({
      detail: {
        id,
        listNo,
        disable: disable == '0' ? 'false' : 'true',
        type,
        value,
        children: nodes,
        types,
      },
      query: {
        id,
        corp,
        listNo,
        type,
        value,
        disable,
      },
    })
  }
  componentDidMount() {
    this.getInitialState()
  }
  renderSearch = () => {
    const { id, listNo, type, value, disable, corp } = this.props.query
    return (
      <>
        <span className="inline-block mr20">{`id：${id}`}</span>
        <span className="inline-block mr20">{`站点：${corp == '0' ? 'CN' : 'SG'}`}</span>
        <span className="inline-block mr20">{`名单库编号：${listNo}`}</span>
        <span className="inline-block mr20">{`类型：${type}`}</span>
        <span className="inline-block mr20">{`值：${value}`}</span>
        <span className="inline-block mr20">{`状态：${disable == 'true' ? '无效' : '有效'}`}</span>
      </>
    )
  }
  render() {
    const { query, detail } = this.state
    return (
      <div
        style={{
          background: '#fff',
          padding: '30px',
        }}>
        <div className="font-bold">查询条件</div>
        <div className="mb10">{this.renderSearch()}</div>
        {detail && <GraphView query={query} detail={detail} />}
      </div>
    )
  }
}
