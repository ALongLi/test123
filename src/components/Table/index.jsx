import React from 'react'
import { Table} from 'antd';

import './index.less'
import './index.ctc.css'


  
  function Opt(record,type){
      switch(type){
        case 'edit':
          location.href=`/ruleconfig/white_list_rule/detail?ruleId=${record.number}&type=edit`
        break
        case 'del':
        break
        case 'look':
          location.href=`/ruleconfig/white_list_rule/detail?ruleId=${record.number}&type=look`
        break
      }
  }


  export const TableView=(props)=>{
    const rowSelection = {
        selectedRowKeys:props.selectedRowKeys,
        onChange: (selectedRowKeys,rows)=>{
            props.onSelectChange(selectedRowKeys,rows)
        }
      }
      const pagination={simple :true,defaultCurrent:1,total:props.dataSource.length}
      return  <Table
      //rowSelection=null
      onRow={record => {
        return {
          onClick: event => {
             props.onRowClick && props.onRowClick(record,event)
          }, // 点击行
          onDoubleClick: event => {console.log(222)},
          onContextMenu: event => {},
          onMouseEnter: event => {}, // 鼠标移入行
          onMouseLeave: event => {},
        };
      }}
      //pagination={props.pagination || null}
      pagination={props.pagination?Object.assign({},props.pagination,pagination):pagination}
      rowSelection={props.onSelectChange?rowSelection:null}
      columns={props.columns}
      dataSource={props.dataSource}
      bordered
    />
  }

