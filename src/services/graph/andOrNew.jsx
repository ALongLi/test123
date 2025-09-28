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
            debugger
            map[childrenItem.originConfigNo] = childrenItem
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
                  debugger
                  map[last.originConfigNo] = last
                }
              })
            } else if (threeItem.type == 'node') {
              map[threeItem.code] = threeItem
              if (threeItem.originConfigNo) {
                debugger
                map[threeItem.originConfigNo] = threeItem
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
