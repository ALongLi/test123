import { deepClone, generateUUID } from '@/utils/common'
import { Button, Select } from 'antd'
import { PlusCircleOutlined, MinusCircleOutlined } from '@ant-design/icons'
import React, { useRef, useState, useImperativeHandle, useEffect } from 'react'
import './index.scss'
/*
  dimensionList右侧的值
  dimensionNew查看时返显的列表
  query2Local右侧值跟左侧值对应关系
  localDimension左侧值对应key-value格式
*/
function Index(props) {
  console.log('props--', props)
  const {
    dimensionList,
    dimensionNew = [],
    localDimension = {},
    query2Local,
    multiRef = {},
  } = props
  const [dimenList, setDimenList] = useState([])
  const addRow = () => {
    const data = deepClone(dimenList)
    data.push({
      leftDimen: '',
      rightDimen: [],
      key: generateUUID(),
    })
    setDimenList(data)
  }
  const delRow = (rowIndex) => {
    const data = deepClone(dimenList)
    data.splice(rowIndex, 1)
    setDimenList(data)
  }
  const onChange = (val, rowIndex) => {
    const data = deepClone(dimenList)
    const leftTitle = val.map((item) => {
      const convert2val = query2Local[item]
      return `${localDimension[convert2val]}`
    })
    data[rowIndex]['rightDimen'] = val
    data[rowIndex]['leftDimen'] = leftTitle.join('&&')
    setDimenList(data)
  }
  useEffect(() => {
    if (dimensionNew.length == 0) return
    if (Object.keys(localDimension).length == 0) return
    const data = dimensionNew.map((item) => {
      const rightList = item.newCode.split('&&')
      const leftList = item.localCode.split('&&')
      //取左侧显示的内容
      const leftTitle = leftList.map((item) => {
        return `${localDimension[item]}`
      })
      return {
        key: generateUUID(),
        rightDimen: rightList,
        leftDimen: leftTitle.join('&&'),
      }
    })
    setDimenList(data)
  }, [localDimension])
  const checkData = () => {
    let isOK = true
    dimenList.forEach((item) => {
      if (item.rightDimen.length == 0) {
        isOK = false
        return
      }
    })
    if (isOK == false) {
      return {
        code: '-1',
        message: '查询维度不可为空',
      }
    }
    return {
      code: '0',
    }
  }
  useImperativeHandle(multiRef, () => ({
    getData: () => {
      const check = checkData()
      if (check.code == '-1') {
        return check
      }
      const data = dimenList.map((item) => {
        const rightDimen = item.rightDimen.sort()
        let label = [],
          localCode = []
        rightDimen.forEach((rightItem) => {
          //右侧的值要转成左侧显示的值，除了mail和identity_code左右长一样，其它都是一样的
          const convert2val = query2Local[rightItem]
          label.push(`${localDimension[convert2val]}`)
          localCode.push(convert2val)
        })
        //localCode左边的值，newcode、originCode、value是右列的值
        return {
          key: item.key,
          flag: '',
          label: label.join('&&'),
          localCode: localCode.join('&&'),
          newCode: rightDimen.join('&&'),
          originCode: rightDimen.join('&&'),
          value: rightDimen.join('&&'),
        }
      })
      return {
        code: '0',
        data,
      }
    },
  }))
  const renderDimen = () => {
    const view = dimenList.map((item, index) => {
      return (
        <div className="row flex mt10 items-center pb10 mulitRow" key={item.key}>
          <div className="w50% mulitRowLeft break-all">{item.leftDimen}</div>
          <div className="w50% pl20">
            <Select
              value={item.rightDimen}
              style={{ marginRight: '10px', marginBottom: '5px' }}
              onChange={(val) => onChange(val, index)}
              showSearch
              allowClear
              mode="multiple"
              options={dimensionList.list}
            />
          </div>
          <MinusCircleOutlined
            className="font-size-18 ml5 c-#ff0000"
            onClick={() => delRow(index)}
          />
        </div>
      )
    })
    return view
  }
  return (
    <>
      <div className="mulitBorder w80% pl10 pr10">
        <div className="mulitTitle">
          <span className="inline-block w50% text-center font-bold">本地维度</span>
          <span className="inline-block w50% text-center font-bold">查询维度</span>
        </div>
        <div className="overflow-auto h400">{renderDimen()}</div>
      </div>
      <Button className="mt10" type="primary" onClick={addRow}>
        新增一行
      </Button>
    </>
  )
}
export default Index
