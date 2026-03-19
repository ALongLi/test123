/**
 * and|or 新版相关接口
 */
import { get, post } from '@/services/request'
//获取所有表达式
export async function getOperatorsV2(param) {
  let map = {},
    list = []
  const operator = await get({
    url: 'expression/operators',
    param,
  })
  if (operator.code == '0') {
    list = operator.body.map((item) => {
      map[item.code] = item
      return {
        ...item,
        label: item.name,
        value: item.code,
      }
    })
  }
  return {
    map,
    list,
  }
}
export async function getAttrFeatureV2(param) {
  let map = {},
    list = []
  const attrFeature = await get({
    url: 'common/getExpressionParameters',
    param,
  })
  if (attrFeature.code == '0') {
    list = attrFeature.body
    attrFeature.body.forEach((item) => {
      item.value = item.key
      item.selectable = false
      item.title = (
        <b style={{ color: '#003DD8' }}>{`${item.title}${item.shared == true ? '(共享)' : ''}`}</b>
      )

      item.children.forEach((childrenItem) => {
        childrenItem.value = childrenItem.key
        if (childrenItem.type == 'node') {
          map[childrenItem.code] = childrenItem
        } else if (childrenItem.type == 'root') {
          childrenItem.selectable = false
          childrenItem.title = <b style={{ color: '#003DD8' }}>{childrenItem.title}</b>

          childrenItem.children.forEach((threeItem) => {
            threeItem.value = threeItem.key

            if (threeItem.type == 'root') {
              threeItem.selectable = false
              threeItem.title = <b style={{ color: '#003DD8' }}>{threeItem.title}</b>
              threeItem.children.forEach((last) => {
                last.value = last.key
                map[last.code] = last
              })
            } else if (threeItem.type == 'node') {
              map[threeItem.code] = threeItem
            }
          })
        }
      })
    })
  }
  return {
    map,
    list,
  }
}

export async function getAttrFeatureOnlyUse(param) {
  let map = {},
    list = []
  const attrFeature = await post({
    url: 'common/checkExpressionParameterExist',
    param,
  })
  if (attrFeature.code == '0') {
    list = attrFeature.body
    attrFeature.body.forEach((item) => {
      item.value = item.key
      item.selectable = false
      item.title = (
        <b style={{ color: '#003DD8' }}>{`${item.title}${item.shared == true ? '(共享)' : ''}`}</b>
      )

      item.children.forEach((childrenItem) => {
        childrenItem.value = childrenItem.key
        if (childrenItem.type == 'node') {
          map[childrenItem.code] = childrenItem
          if (childrenItem.originConfigNo) {
            const prefixKey =
              childrenItem.originConfigType == 'ATTRIBUTE'
                ? 'attr-' + childrenItem.originConfigNo
                : 'feature' + childrenItem.originConfigNo
            map[prefixKey] = childrenItem
          }
        } else if (childrenItem.type == 'root') {
          childrenItem.selectable = false
          childrenItem.title = <b style={{ color: '#003DD8' }}>{childrenItem.title}</b>

          childrenItem.children.forEach((threeItem) => {
            threeItem.value = threeItem.key

            if (threeItem.type == 'root') {
              threeItem.selectable = false
              threeItem.title = <b style={{ color: '#003DD8' }}>{threeItem.title}</b>
              threeItem.children.forEach((last) => {
                last.value = last.key
                map[last.code] = last
                if (last.originConfigNo) {
                  const prefixKey =
                    last.originConfigType == 'ATTRIBUTE'
                      ? 'attr-' + last.originConfigNo
                      : 'feature' + last.originConfigNo
                  map[prefixKey] = last
                }
              })
            } else if (threeItem.type == 'node') {
              map[threeItem.code] = threeItem
              if (threeItem.originConfigNo) {
                const prefixKey =
                  threeItem.originConfigType == 'ATTRIBUTE'
                    ? 'attr-' + threeItem.originConfigNo
                    : 'feature' + threeItem.originConfigNo
                map[prefixKey] = threeItem
              }
            }
          })
        }
      })
    })
  }
  return {
    map,
    list,
  }
}
export async function queryFieldListAsTree(param) {
  let map = {},
    list = []
  const attrFeature = await post({
    url: 'bizContract/queryFieldListAsTreeNode',
    param,
  })
  // const attrFeature = {
  //   body: [
  //     {
  //       "key": "eventBody",
  //       "code": "eventBody",
  //       "title": "eventBody",
  //       "name": "eventBody",
  //       "desc": "请求入参",
  //       "type": "root",
  //       "ruleType": null,
  //       "shared": false,
  //       "dataType": null,
  //       "level": 0,
  //       "status": null,
  //       "children": [
  //         {
  //           "key": "eventBody.uid",
  //           "code": "eventBody.uid",
  //           "title": "uid(string)",
  //           "name": "uid",
  //           "desc": "用户账户uid",
  //           "type": "node",
  //           "ruleType": null,
  //           "shared": false,
  //           "dataType": "string",
  //           "level": 0,
  //           "status": null,
  //           "children": [],
  //           "riskDomain": null,
  //           "originConfigNo": null,
  //           "originConfigType": null,
  //           "replace": false
  //         }
  //       ],
  //       "riskDomain": null,
  //       "originConfigNo": null,
  //       "originConfigType": null,
  //       "replace": false
  //     }
  //   ],
  //   code: '0'
  // }
  const recursion = (data) => {
    data.forEach(item => {
      if (item.children?.length > 0) {
        recursion(item.children)
      } else {
        map[item.code] = item
      }
    })
  }
  if (attrFeature.code == '0') {
    list = attrFeature.body
    recursion(attrFeature.body[0]?.children || [])
  }
  return {
    map,
    list,
  }
}

//获取获形数据，传了configNo说明xxxxxxxxxx
export async function getTreeDataByConfig(param) {
  let attrResult={
    map:{},
    list:[]
  }
  if(param.configType=='BIZ_SCENE_CONTRACT'){
    attrResult=await queryFieldListAsTree(param)
  }else{
     attrResult=await getAttrFeatureV2(param)
  }
  return attrResult
}