import { saveAs } from 'file-saver'
import * as XLSX from 'xlsx'
import { v4 as uuidv4 } from 'uuid'

/**
 * 导入excel文件实现思路分析
 *
 * 1.使用html支持上传标签从本地获取文件，例如type为file的input，el-upload等。
 * 2.利用FileReader将文件读取为二进制字符串。
 * 3.使用XLSX插件的XLSX.read()方法，将二进制字符串转换成excel文件的工作蒲对象workbook（简写成wb）。
 * 4.通过XLSX.utils.sheet_to_json()方法，从wb中获取第一张 Sheets表格数据并将其转换为json数据。
 * 5.重组json数据生成数组，即是根据自己的定义的列字段名，重新组成符合自己需求的json数据。因为从excel中提取的数据是没有字段名或字段名不符合要求的，
 * 而我们需要渲染在页面表格中又确实需要合适的字段名。
 */

/**
 * @param file 文件流
 * @param tableTemplate 要导入的表格模板，一个数组，如：
 * tableTemplate: ['userCode', 'userName', 'department', 'major', 'position']，其中的值
 * 为表格的字段名，注意字段的顺序应与实际的导入excel一致。
 */
export default function importExcel(file, tableTemplate = []) {
  return new Promise((resolve, reject) => {
    let reader = new FileReader()
    reader.onload = function (e) {
      let data = e.target.result
      let workbook = XLSX.read(data, { type: 'binary' })

      let sheetNames = workbook.SheetNames // 工作表名称集合
      let worksheet = workbook.Sheets[sheetNames[0]] // 这里我们只读取第一张sheet
      // row false 返回的才是原始数据
      let json = XLSX.utils.sheet_to_json(worksheet, { raw: false })

      resolve(
        json.map((item) => ({
          ...item,
          decisionTable$Id: uuidv4(),
        }))
      )
    }
    reader.readAsBinaryString(file)
  })
}
