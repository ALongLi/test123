import * as XLSX from 'xlsx'

const excelMapping = {
    "模型入参名称":"key",
    "引擎参数类型":"valueType",
    "引擎参数名称":"value",
    "描述（非必填）":"desc",
    "数据类型":"dataType",
}

export async function parseInputValues(val, type, inputs=[], inputTypeMap = {}, dataTypeMapping = {}) {
    let jsons
    if ("excel" === type) {
        jsons = await parseExcel(val)
        jsons = jsons.map(json => mapExcelObj(json))
    } else if ("text" === type) {
        jsons = parseText(val)
    }
    jsons = jsons.map(json => mapBasicPropsObj(json, dataTypeMapping, inputTypeMap))
    let jsonMap = jsons.reduce((map, item) => { 
        map[item?.key] = item
        return map
    }, {})
    //第一步原来已存在，处理原来已有数据
    const newInputs=inputs.map(input =>{
        if(input?.key in jsonMap){
            //原本已有：本次上传也有：用上传的覆盖
            jsonMap[input?.key].exist=true  //先打个标记位
            return {
                ...jsonMap[input?.key],
                source: input.source,
            }
        }else{
            //否则不处理
            return input
        }
    })
    //第二步，上传中的参数是新的，则添加新行
    for(let key in jsonMap){
        if(jsonMap[key].exist!=true){
            newInputs.push({
                ...jsonMap[key],
                source: 'manual',
            })
        }
    }
    console.log(newInputs) 
    return newInputs
   
}

function mapExcelObj(json) {
    let newJson = Object.keys(json).reduce((item, key) => {
        let newKey = key in excelMapping ? excelMapping[key] : key
        item[newKey] = json[key]
        return item
    }, {})
    return newJson
}

function mapBasicPropsObj(json, dataTypeMapping = {}, inputTypeMap = {}) {
    if (!json?.valueType && !!json?.value && json?.value in inputTypeMap ) {
        json.valueType = inputTypeMap[json?.value]
    } else if (json?.valueType === "特征") {
        json.valueType = "feature"
    } else if (json?.valueType === "属性") {
        json.valueType = "arrtibute"
    }
    if (json?.valueType && json?.value) {
        json.valueSelect = [json.valueType, json.value]
    } else {
        json.valueSelect = []
        delete json.valueType
        delete json.value
    }
    if (json?.dataType && json?.dataType in dataTypeMapping) {
        json.dataType = dataTypeMapping[json?.dataType]
    }
    return json
}

async function parseExcel(file) {
    return new Promise((resolve, reject) => {
        let reader = new FileReader()
        reader.onload = function (e) {
            let data = e.target.result
            let workbook = XLSX.read(data, { type: 'binary' })
            let sheetNames = workbook.SheetNames // 工作表名称集合
            let worksheet = workbook.Sheets[sheetNames[0]] // 这里我们只读取第一张sheet
            resolve(XLSX.utils.sheet_to_json(worksheet))
        }
        reader.readAsBinaryString(file?.originFileObj)
      })
}

function parseText(str) {
    let lines = str.split(/\r?\n/)
    return lines.map(line => {
        let json = {}
        let arr = line.split(",")
        if (arr?.length > 0) {
            json.key = arr[0]?.trim()
        }
        if (arr?.length > 1) {
            json.value = arr[1]?.trim()
        }
        if (arr?.length > 2) {
            json.dataType = arr[2]?.trim()
        }
        if (arr?.length > 3) {
            arr.splice(0,3);
            json.desc = arr.join(",")?.trim()
        }
        return json
    })
}