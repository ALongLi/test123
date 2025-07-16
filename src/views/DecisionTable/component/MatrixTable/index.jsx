import { exportExcel } from '@/services/decision-table'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import {  Space, Select, Row, Button,Tooltip } from 'antd'
import React, { useEffect, useImperativeHandle, useState } from 'react'
import { ContextMenu, ContextMenuTrigger, MenuItem } from 'react-contextmenu'
import { createPortal } from 'react-dom'
const { Option } = Select
import Import from '../Import'

import './index.scss'
import * as clogging from '@/utils/clogging'

function isPlainObject(val) {
  return Object.prototype.toString.call(val) == '[object Object]'
}

export default function Index(props) {
  const { dataSource, params, fields, contentEditable, ruleVersion, ruleNo } = props
  const [rows, setRows] = useState(() => [])
  const [delList, setDelList] = useState(() => [])
  const [checkOutput, setCheckOutput] = useState(fields[0].name)
  const [isAll, setIsAll] = useState(false)
  const [importVisible, setImportVisible] = useState(false)

  useImperativeHandle(props.onRef, () => {
    // 需要将暴露的接口返回出去
    return {
      getData: () => {
        let data = matrix2list(rows)
        return {
          data,
          isAll,
          delList: delList.filter(Boolean),
        }
      },
    }
  })
  function onRowDelete(e, { rowIdx, colIdx }) {
    console.log({ rowIdx, colIdx, row: rows[rowIdx] })
    //  rows[rowIdx] 删除的行数据
    const dataIdList = rows[rowIdx].map((item) => item.dataId).filter(Boolean)
    setDelList([...delList, ...dataIdList])

    setRows([...rows.slice(0, rowIdx), ...rows.slice(rowIdx + 1)])
  }

  const onColDelete = (e, { colIdx }) => {
    // setCols([...cols.slice(0, colIdx), ...cols.slice(colIdx + 1)])
    const dataIdList = []
    const newRows = rows.map((row) => {
      dataIdList.push(row[colIdx]?.dataId)
      return [...row.slice(0, colIdx), ...row.slice(colIdx + 1)]
    })
    console.log({ dataIdList })
    // const dataIdList  = rows[rowIdx].map((item,) => item.dataId).filter(Boolean)
    setDelList([...delList, ...dataIdList])
    setRows(newRows)
  }

  const insertRow = (e, { rowIdx }) => {
    const newRow = Array(rows[0].length).fill({})
    newRow[0] = ''
    setRows([...rows.slice(0, rowIdx + 1), newRow, ...rows.slice(rowIdx + 1)])
  }

  const insertCol = (e, { colIdx }) => {
    // setCols([...cols.slice(0, rowIdx + 2), cols[rowIdx + 1], ...cols.slice(rowIdx + 2)])
    const newRows = rows.map((row, i) => {
      if (i == 0) {
        return [...row.slice(0, colIdx + 1), '', ...row.slice(colIdx + 1)]
      } else {
        return [...row.slice(0, colIdx + 1), {}, ...row.slice(colIdx + 1)]
      }
    })
    setRows(newRows)
    // const newRow = Array(cols.length).fill('')
    // setRows([...rows.slice(0, rowIdx+1), newRow, ...rows.slice(rowIdx+1)])
  }

  const handleChange = (e, rowIdx, colIdx) => {
    const value = e.target.value || e.target.innerText

    if (rowIdx == 0) {
      // 入参1变了，更新出参配置
      rows[rowIdx][colIdx] = value
      rows.forEach((row, index) => {
        if (index > 0) {
          row[colIdx][params[0].name] = value
        }
      })
    } else if (colIdx == 0) {
      // 入参2变了，更新出参配置
      rows[rowIdx][colIdx] = value
      rows[rowIdx].forEach((row, index) => {
        if (index > 0) {
          row[params[1].name] = value
        }
      })
    } else {
      rows[rowIdx][colIdx] = {
        ...rows[rowIdx][colIdx],
        [checkOutput]: value,
        [params[0].name]: rows[0][colIdx],
        [params[1].name]: rows[rowIdx][0],
      }
    }
    console.log({
      rows,
      row: rows[rowIdx][colIdx],
      value,
      rowIdx,
      colIdx,
    })
    setRows([...rows])
    setTimeout(() => {
      // 处理重新渲染光标问题
      try {
        let _td = document.querySelector('.td' + rowIdx + '-' + colIdx)
        let range = document.createRange()
        range.selectNodeContents(_td)
        range.collapse(false)
        let selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
      } catch (error) {
        clogging.custom({
          type: "error",
          title: "光标重新渲染处理失败",
          message: error.message
        })
        console.log(error)
      }
    }, 0)
  }
  const matrix2list = (matrix) => {
    let list = []
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix[i].length; j++) {
        const row = matrix[i][j]
        if (isPlainObject(row) && Object.keys(row).length != 0) {
          list.push({
            ...row,
            params: params.reduce((pre, next) => {
              pre[next.name] = row[next.name]?.trim()
              return pre
            }, {}),
            outputs: Object.assign(
              {},
              row?.outputs,
              fields.reduce((pre, next) => {
                if (row[next.name]) {
                  pre[next.name] = row[next.name]?.trim()
                }
                if (row.dataId) {
                  pre[next.name] = row[next.name]?.trim()
                }
                return pre
              }, {})
            ),
          })
        }
      }
    }
    return list.filter((item)=>Object.keys(item?.outputs|| {}).length>0)
  }

  const handleFileChange = (data) => {
    const formatExcelData = data?.map((item) => ({
      ...item,
      decisionTable$Id: item.dataId,
      ...Object.assign({}, item.params, item.outputs),
    }))
    // setDataSource([...dataSource, ...data])
    formatData(formatExcelData)
    setIsAll(true)
    setImportVisible(false)
  }
  const formatData = (dataSource) => {
    const params1 = [
      'placeholder',
      ...Array.from(new Set(dataSource.map((item) => item.params[params[0].name]))),
    ]
    const params2 = [
      'placeholder',
      ...Array.from(new Set(dataSource.map((item) => item.params[params[1].name]))),
    ]
    // const params1 =dataSource.map((item) => item.params[params[0].name])
    let arr = []
    for (let i = 0; i < params2.length; i++) {
      const element2 = params2[i]
      arr.push([])
      for (let j = 0; j < params1.length; j++) {
        const element = params1[j]
        // arr[i].push(element)
        if (0 === i) {
          arr[i].push(element)
        } else {
          // arr[i].push(element)
          const data =
            dataSource.find((data) => {
              if (data[params[0].name] == element && data[params[1].name] == element2) {
                return data
              }
            }) || {}
          arr[i].push(data)
          arr[i][0] = element2
        }
      }
    }
    console.log({ arr, dataSource })
    setRows(arr)
  }
  useEffect(() => {
    console.log({ dataSource })
    formatData(dataSource)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const handleOutputChange = (val) => {
    console.log({ val })
    setCheckOutput(val)
  }
  return (
    <>
      <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
        <Row style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Space>
            <span>
              出参名称：
              <Select
                defaultValue={fields[0].name}
                style={{ width: 120 }}
                onChange={handleOutputChange}>
                {fields.map((item) => {
                  return (
                    <Option key={item.name} value={item.name}>
                      {item.name}
                    </Option>
                  )
                })}
              </Select>
            </span>

            {contentEditable && (
              <Tooltip placement="top" title="出参只有一个才支持批量录入,并且导入数据将覆盖原数据">
                <Button
                  key="import"
                  icon={<ExclamationCircleOutlined />}
                  disabled={fields?.length > 1}
                  onClick={() => {
                    setImportVisible(true)
                  }}>
                  批量录入
                </Button>
              </Tooltip>
            )}
            <Button
              key="import"
              onClick={() => {
                exportExcel({
                  decisionName: ruleNo,
                  version: ruleVersion,
                })
              }}>
              导出数据
            </Button>
          </Space>
        </Row>
        <Row style={{ display: 'flex', justifyContent: 'center' }}>
          <div id="result">
            <table>
              <tbody>
                {rows.map((row, rowIdx) => {
                  return (
                    <>
                      <tr>
                        {row.map((col, colIdx) => {
                          if (rowIdx == 0 && colIdx == 0) {
                            return (
                              <>
                                <td className="diagonal">
                                  <ContextMenuTrigger
                                    holdToDisplay={-1}
                                    id="grid-context-add"
                                    key={rowIdx + '-' + colIdx}
                                    collect={() => ({ rowIdx: rowIdx, colIdx: colIdx })}>
                                    <div>
                                      <div className="param1">参数一</div>
                                      <div className="param2">参数二</div>
                                    </div>
                                  </ContextMenuTrigger>
                                </td>
                              </>
                            )
                          } else if (rowIdx == 0 && colIdx != 0) {
                            return (
                              <td>
                                <ContextMenuTrigger
                                  holdToDisplay={-1}
                                  id="grid-context-col"
                                  key={0 + '-' + colIdx}
                                  collect={() => ({ rowIdx: 0, colIdx: colIdx })}>
                                  {/* <Input
                                className={'td' + rowIdx + '-' + colIdx}
                                value={col}
                                placeholder="参数一"
                                autoSize={false}
                                onChange={(e) => handleChange(e, rowIdx, colIdx)}
                              /> */}
                                  <div className="box ">
                                    <div
                                      className={'param1cell ant-input td' + rowIdx + '-' + colIdx}
                                      suppressContentEditableWarning
                                      contentEditable={contentEditable}
                                      onInput={(e) => handleChange(e, rowIdx, colIdx)}>
                                      {col}
                                    </div>
                                  </div>
                                </ContextMenuTrigger>
                              </td>
                            )
                          } else if (rowIdx != 0 && colIdx == 0) {
                            return (
                              // <ContextMenuTrigger
                              // holdToDisplay={-1}
                              //   id="grid-context-row"
                              //   key={rowIdx + '-' + colIdx}
                              //   collect={() => ({ rowIdx: rowIdx, colIdx: colIdx })}>
                              //   <td
                              //     className={'td' + rowIdx + '-' + colIdx}
                              //     suppressContentEditableWarning
                              //     contentEditable
                              //     onInput={(e) => handleChange(e, rowIdx, colIdx)}>
                              //     {col}
                              //   </td>
                              // </ContextMenuTrigger>
                              <td>
                                <ContextMenuTrigger
                                  holdToDisplay={-1}
                                  id="grid-context-row"
                                  key={rowIdx + '-' + colIdx}
                                  collect={() => ({ rowIdx: rowIdx, colIdx: colIdx })}>
                                  {/* <Input
                                className={'td' + rowIdx + '-' + colIdx}
                                value={col}
                                placeholder="参数二"
                                autoSize={false}
                                onChange={(e) => handleChange(e, rowIdx, colIdx)}
                              /> */}
                                  <div className="box">
                                    <div
                                      className={'ant-input td' + rowIdx + '-' + colIdx}
                                      suppressContentEditableWarning
                                      contentEditable={contentEditable}
                                      onInput={(e) => handleChange(e, rowIdx, colIdx)}>
                                      {col}
                                    </div>
                                  </div>
                                </ContextMenuTrigger>
                              </td>
                            )
                          } else {
                            return (
                              <td key={rowIdx + '-' + colIdx}>
                                {/* <Input
                              className={'td' + rowIdx + '-' + colIdx}
                              value={col ? col[checkOutput] : ''}
                              // placeholder="出参"
                              autoSize={false}
                              onChange={(e) => handleChange(e, rowIdx, colIdx)}
                            /> */}
                                <div className="box">
                                  <div
                                    className={'ant-input td' + rowIdx + '-' + colIdx}
                                    suppressContentEditableWarning
                                    contentEditable={contentEditable}
                                    onInput={(e) => handleChange(e, rowIdx, colIdx)}>
                                    {col ? col[checkOutput] : ''}
                                  </div>
                                </div>
                              </td>
                            )
                          }
                        })}
                      </tr>
                    </>
                  )
                })}
              </tbody>
            </table>

            {createPortal(
              <div>
                <ContextMenu id="grid-context-row">
                  <MenuItem onClick={onRowDelete}>删除行</MenuItem>
                  <MenuItem onClick={insertRow}>添加行</MenuItem>
                </ContextMenu>
              </div>,
              document.body
            )}
            {createPortal(
              <div>
                <ContextMenu id="grid-context-col">
                  <MenuItem onClick={onColDelete}>删除列</MenuItem>
                  <MenuItem onClick={insertCol}>添加列</MenuItem>
                  {/* <MenuItem onClick={onRowDelete}>删除行</MenuItem>
              <MenuItem onClick={onRowDelete}>添加行</MenuItem> */}
                </ContextMenu>
              </div>,
              document.body
            )}
            {createPortal(
              <div>
                <ContextMenu id="grid-context-add">
                  <MenuItem onClick={insertRow}>添加行</MenuItem>
                  <MenuItem onClick={insertCol}>添加列</MenuItem>
                </ContextMenu>
              </div>,
              document.body
            )}
          </div>
        </Row>
      </Space>
      <Import
        importVisible={importVisible}
        setImportVisible={setImportVisible}
        ruleNo={ruleNo}
        type="matrix"
        params={{
          decisionName: ruleNo,
          version: ruleVersion,
          matrix: true,
        }}
        ruleVersion={ruleVersion}
        onChange={handleFileChange}
      />
    </>
  )
}
