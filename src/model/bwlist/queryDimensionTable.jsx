import { Space,Button, AutoComplete, Select  } from 'antd'
import './bwTable.ctc.css'
import {SelectView,TableView,ModalView,ConfirmView,WarningView,ProTableView} from '@/components/antdView'
import {CmpTestView}from '@/components/cmptest'

const { Option } = Select;
import './queryDimensionTable.ctc.css'
/**
 * @description Data fields and Dimension Map table
 * @author ziqian.wang 
 * @since 2021/3/26
 */
export const queryDimensionColumns=(req, that)=>{
    function change(val,option,record){
      that.onDimensionSelect && that.onDimensionSelect(val,option,record)
    }
    const list=[
        {
          title: '数据字段',
          dataIndex: 'dataFieldDesc',
          width:'50%',
          render:(val,record)=>{
            return <div>
              <span>{val}</span>
              {
                record.flag && <span className="dib  pl10 pr10 pt3 pb3 br20 bgc002062 cFFFFFF tac ml10">固定值</span>
              }
            </div>
          }
        },
        {
          title: '维度映射',
          dataIndex: 'dimensionList',
          width:'50%',
          render: (dimensionList,record) => {
             return <div>
                     {/* <SelectView option={dimensionList || []}  onChange={(val,option) =>onDimensionSelect(val,option,record)} /> */}
                     <SelectView option={dimensionList || []}  onChange={(val,option) =>change(val,option,record)} />
                  </div>
            // let selected = false
            // let selectedScenesFiled
            // Object.keys(record.dataFieldMap).forEach(dataField => {
            //   if (record.createQueryDimension[dataField]) {
            //     selected = true
            //     selectedScenesFiled = record.createQueryDimension[dataField]
            //   }
            // })

            // if (selected) {
            //   return (
            //     <div className="w40">
            //       <Select key={record.source + record.key} style={{ width: 200 }} defaultValue={scenesFileds[selectedScenesFiled] + "( " + selectedScenesFiled + ")"} onChange={(val)=>
            //         onDimensionSelect(val,record)
            //         } allowClear>
            //         {
            //           Object.keys(scenesFileds).map(scenesFiled => 
            //             <Option value={scenesFiled} key={record.source + record.key + scenesFiled}>{scenesFileds[scenesFiled] + "( " + scenesFiled + ")"}</Option>
            //           )
            //         }
            //       </Select>
            //     </div>
            //     )
            // } else {
            //   return (
            //     <div className="w40">
            //       <Select key={record.source + record.key} style={{ width: 200 }} placeholder="请选择" onChange={(val)=>
            //         onDimensionSelect(val,record)
            //         } allowClear>
            //         {
            //           Object.keys(scenesFileds).map(scenesFiled => 
            //             <Option value={scenesFiled} key={record.source + record.key + scenesFiled}>{scenesFileds[scenesFiled] + "( " + scenesFiled + ")"}</Option>
            //           )
            //         }
            //       </Select>
            //     </div>
            //     )
            // }
          }
        },
      ]

      const editAndCheckList=[
        {
          title: '数据字段',
          dataIndex: 'dataFieldDesc',
          width:'50%'
        },
        {
          title: '维度映射',
          dataIndex: 'dimensionList',
          width:'50%',
          render: (dimensionList,record) => {
             return <div>
                      <div onClick={()=>that.updateCurrentNewCode(record)}>testtest</div>
                      <input onChange={(v) =>that.updateCurrentNewCode(record)} />
                      <CmpTestView updateCurrentNewCode={()=>that.updateCurrentNewCode(record)} />
                     <SelectView option={dimensionList || []} defaultValue={record.newCode}  onChange={(val,option) =>change(val,option,record)} />
                  </div>
          },
          shouldCellUpdate: (record, prevRecord) => {
            console.log(record.newCode, prevRecord.newCode);
            return record.newCode !== prevRecord.newCode;
          }
        },
      ]

      return {
          list,
          editAndCheckList
      }
}



