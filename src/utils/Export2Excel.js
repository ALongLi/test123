import { saveAs } from 'file-saver'
import XLSX from 'xlsx'

function sheet_from_array_of_arrays(data, opts) {
  let ws = {}
  let range = {
    s: {
      c: 10000000,
      r: 10000000,
    },
    e: {
      c: 0,
      r: 0,
    },
  }
  for (let R = 0; R != data.length; ++R) {
    for (let C = 0; C != data[R].length; ++C) {
      if (range.s.r > R) range.s.r = R
      if (range.s.c > C) range.s.c = C
      if (range.e.r < R) range.e.r = R
      if (range.e.c < C) range.e.c = C
      let cell = {
        v: data[R][C],
      }
      if (cell.v == null) continue
      let cell_ref = XLSX.utils.encode_cell({
        c: C,
        r: R,
      })

      if (typeof cell.v === 'number') cell.t = 'n'
      else if (typeof cell.v === 'boolean') cell.t = 'b'
      else cell.t = 's'

      ws[cell_ref] = cell
    }
  }
  if (range.s.c < 10000000) ws['!ref'] = XLSX.utils.encode_range(range)
  return ws
}

function Workbook() {
  if (!(this instanceof Workbook)) return new Workbook()
  this.SheetNames = []
  this.Sheets = {}
}

function str2arraybuffer(s) {
  let buf = new ArrayBuffer(s.length)
  let view = new Uint8Array(buf)
  for (let i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
  return buf
}

function deepClone(source) {
  if (!source && typeof source !== 'object') {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach((keys) => {
    if (source[keys] && typeof source[keys] === 'object') {
      targetObj[keys] = deepClone(source[keys])
    } else {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}

const formatJson = (columns, jsonData) => {
  return jsonData.map((v) =>
    columns.map((j) => {
      let val = v[j.dataIndex]

      if (j.valueEnum != null) {
        j.valueEnum[val]?.text || val
        return j.valueEnum[val]?.text || val
      }
      if (j?.json2excelType) {
        switch (j.json2excelType) {
          case 'Array':
            return val?.join(',')
          default:
            break
        }
      }
      return val
    })
  )
}

/**
 *
 * @param {Object} param0
 * @param {Array} param0.columns  react antd 表格columns
 * @param {Array} param0.data 二维数组， data[0] 第一行内容 ， data[0][0]，第一行第一列内容
 * [ ["第一列"，”第二列“] ， ["第一列"，”第二列“]    ]
 * @param {String} param0.filename  导出文件名
 * @param {String} param0.bookType  导出文件名
 * @param {Function | Boolean} param0.formatData The formatData of the param
 * @param {Boolean} param0.removeLastCol 是否移除最后操作列
 * @example
 *  json2excel({
      columns:initColumns,
      data:tempData,
      filename: 'test',
    })
 *
 */
export function json2excel({
  columns,
  data,
  filename = 'excel',
  autoWidth = true,
  bookType = 'xlsx',
  formatData = formatJson,
  removeLastCol = true,
} = {}) {
  // 取出表头 hideIntable 为 true 得不要
  columns = columns.filter((item) => !item.hideInTable)
  // 看是否移除最后操作列，默认移除
  if (removeLastCol) {
    columns.pop()
  }
  if (formatData != false) {
    data = formatData(columns, data)
  }
  const tHeader = columns.map((item) => item.title)

  data = [...data]
  data.unshift(tHeader)

  let ws_name = 'SheetJS'
  let wb = new Workbook(),
    ws = sheet_from_array_of_arrays(data)

  if (autoWidth) {
    // 设置worksheet每列的最大宽度
    const colWidth = data.map((row) =>
      row.map((val) => {
        // 先判断是否为null/undefined
        if (val == null) {
          return {
            wch: 10,
          }
        }
        // 计算字符长度，汉字按照 2 ，英文按照 1 ,默认值给3，撑开一些空间，不至于太紧凑
        let strArr = val.toString().split('')
        let total = strArr.reduce((accumulator, currentValue) => {
          if (currentValue.toString().charCodeAt(0) > 255) {
            accumulator += 2
          } else {
            accumulator++
          }
          return accumulator
        }, 3)

        return {
          wch: total,
        }
      })
    )
    // 以第一行为初始值
    let result = colWidth[0]
    for (let i = 1; i < colWidth.length; i++) {
      for (let j = 0; j < colWidth[i].length; j++) {
        if (result[j]['wch'] < colWidth[i][j]['wch']) {
          result[j]['wch'] = colWidth[i][j]['wch']
        }
      }
    }
    ws['!cols'] = result
  }

  // add worksheet to workbook
  wb.SheetNames.push(ws_name)
  wb.Sheets[ws_name] = ws

  let wbout = XLSX.write(wb, {
    bookType: bookType,
    bookSST: false,
    type: 'binary',
  })
  saveAs(
    new Blob([str2arraybuffer(wbout)], {
      type: 'application/octet-stream',
    }),
    `${filename}.${bookType}`
  )
}
