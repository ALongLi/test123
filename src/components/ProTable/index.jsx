import React, { useState, Component } from 'react'
import { SearchOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
// import { Table} from 'antd';
import './index.less'
// import './index.ctc.css'

export class ProTableView extends Component {
  state = {
    selectedRowKeys: [],
    globalCartQuery: [],
    selectedRows: [],
    currentPage: 1,
    pageSize: 20,
  }
  // componentDidMount() {}
  selectRow = (record) => {
    let selectedRowKeys = [...this.state.selectedRowKeys]
    let { selectedRows } = this.state
    if (selectedRowKeys.indexOf(record.key) >= 0) {
      selectedRows.splice(selectedRowKeys.indexOf(record.key), 1)
      selectedRowKeys.splice(selectedRowKeys.indexOf(record.key), 1)
    } else {
      selectedRows.push(record)
      selectedRowKeys.push(record.key)
    }
    this.setState({
      selectedRowKeys,
      selectedRows,
    })
  }
  changeRowColor = (record) => {
    return record.rowColor ? 'table-color-dust' : ''
  }
  destroy = () => {
    this.setState({
      selectedRowKeys: [],
      selectedRows: [],
    })
  }
  destroyAll = () => {
    this.setState({
      selectedRowKeys: [],
      globalCartQuery: [],
      selectedRows: [],
    })
  }
  globalSearch = (val) => {
    const { dataSource } = this.props
    if (!val) {
      this.setState({
        globalCartQuery: dataSource,
        selectedRowKeys: [],
      })
      return
    }
    let globalCartQuery = dataSource.filter((item, index) => {
      let isCheck = false
      for (let key in item) {
        if (String(item[key]).indexOf(val) > -1) {
          isCheck = true
        }
      }
      return isCheck
    })
    this.setState({
      globalCartQuery,
      selectedRowKeys: [],
    })
  }
  setPageStatus = (curPage, size) => {

    this.setState({
      pageSize: size,
      currentPage: curPage
    })

  }
  render() {
    const { selectedRowKeys, globalCartQuery } = this.state
    const { expandable = undefined } = this.props
    const config = { bordered: true, size: 'middle' }
    const pagination = {
      // simple: true,
      //  defaultCurrent: 1,
      //  current: this.state.currentPage,
      // hideOnSinglePage: true,
      total: this.props.dataSource.length,
      pageSize: this.state.pageSize,

      pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
      onChange: (current, pageSize) => {
        console.log("current--", current, pageSize)
        this.setPageStatus(current, pageSize)
      },
      onShowSizeChange: (current, size) => {
        console.log("current每页查询数量切换--", current, size)
        this.setPageStatus(current, size)
      },

    }
    const options = {
      show: false,
      density: false,
      fullScreen: false,
      setting: true,
      reload: false,
      search: {
        onSearch: (value) => {
          this.globalSearch(value)
        },
      },
    }
    const rowSelection = {
      selectedRowKeys: selectedRowKeys,
      onChange: (selectedRowKeys, rows) => {
        // 2023-4-18 契约属性异步补齐、业务契约配置在创建发布单时,数据来源默认选：无需流量，仅更新配置（新增枚举），旁路配置默认选
        let isNoopFlowNew = rows?.every((item) => {
          return ['RISK_CONTRACT', 'CONTRACT_ATTRIBUTES'].includes(item?.ruleCartType)
        })
        this.props?.setState?.(isNoopFlowNew)
        this.setState({ selectedRowKeys, selectedRows: rows })
      },
    }
    return (
      <ProTable
        {...config}
        scroll={this.props.scroll}
        rowClassName={(record) => this.changeRowColor(record)}
        search={false}
        options={options}
        toolBarRender={this.props.toolBarRender == false ? false : null}
        headerTitle={
          this.props.isShowHeaderTitle == false ? (
            ' '
          ) : (
            <>
              <MenuUnfoldOutlined className="mr5px" />
              <span className="inline-block font-size-16 font-bold mr5px">查询结果</span>
              <span className="font-size-13 c-#9eacb4">最多显示1000条数据</span>
            </>
          )
        }
        pagination={
          this.props.pagination ? Object.assign({}, pagination, this.props.pagination) : pagination
        }
        columns={this.props.columns}
        dataSource={globalCartQuery.length > 0 ? globalCartQuery : this.props.dataSource}
        rowKey={(record) => record.key || record.id}
        rowSelection={this.props.rowSelection ? rowSelection : false}
        columnsState={this.props.columnsState}
        onRow={(record) => {
          return {
            onClick: (event) => {
              if (!event.target.name) {
                //如果该行点击区域上带了name属性，即是特定意义按钮，不默认选中该行
                this.selectRow(record)
              }

              this.props.onRowClick && this.props.onRowClick(record, event)
            }, // 点击行
            onDoubleClick: (event) => {
              console.log(222)
            },
            onContextMenu: (event) => { },
            onMouseEnter: (event) => { }, // 鼠标移入行
            onMouseLeave: (event) => { },
          }
        }}
        expandable={expandable}
      />
    )
  }
}
