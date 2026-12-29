/* eslint-disable no-prototype-builtins */

import { groupBy } from 'lodash-es'

// 推送标签平台名单库 扩展维度字段（字段名为后端契约固定值）
export const RISK_LABEL_BW_EXT_FIELDS = [
  { key: 'orderId', label: '订单号' },
  { key: 'eventSource', label: '事件来源' },
  { key: 'riskLevel', label: '风险等级' },
  { key: 'businessLine', label: '业务线' },
  { key: 'riskLabel', label: '风险标签' },
]

// 推送标签平台名单库 有效期单位：TimeInput 单位 <-> 后端 ttlUnit
const RISK_LABEL_TTL_UNIT_MAP = {
  mi: 'MINUTES',
  hh: 'HOURS',
  d: 'DAYS',
  m: 'MONTHS',
  y: 'YEARS',
}

// 有效期合法格式：正整数 + 单位（mi/hh/d/m/y），或 -1d 表示永久
export const RISK_LABEL_TTL_REG = /^([1-9]\d*)(mi|hh|d|m|y)$/i

// TimeInput 的值（如 7d、30mi、-1d）转成 { ttlValue, ttlUnit }，永久时都传 null
export const riskLabelTtlToParams = (ttl) => {
  const match = RISK_LABEL_TTL_REG.exec(ttl || '')
  if (!match) {
    return { ttlValue: null, ttlUnit: null }
  }
  return {
    ttlValue: Number(match[1]),
    ttlUnit: RISK_LABEL_TTL_UNIT_MAP[match[2].toLowerCase()],
  }
}

// { ttlValue, ttlUnit } 转回 TimeInput 的值，ttlValue 为 null 表示永久
const riskLabelTtlFromParams = (ttlValue, ttlUnit) => {
  if (ttlValue === null || ttlValue === undefined) {
    return '-1d'
  }
  const unit = Object.keys(RISK_LABEL_TTL_UNIT_MAP).find(
    (key) => RISK_LABEL_TTL_UNIT_MAP[key] === ttlUnit
  )
  return `${ttlValue}${unit || 'd'}`
}

/**
 *
 * @param {*} actions
 * 参数转化成actions配置数据
 * 配置决策操作的action数据
 * action详情回填数据
 */
export const paramsToActions = (actions) => {
  let newActions = {
    dataSourceTP: [],
    dataSourceQmq: [],
    dataSourceEmail: [],
    dataSourceCounter: [],
    dataSourceEngine: [],
    dataSourceWIDETABLE: [],
    dataSourceRiskLabelWideTable: [],
    dataSourceRiskLabelBwList: [], // 推送标签平台名单库
    dataSourceVARIABLE: [],
    dataSourceMerchant: [],
    dataSourceWorkOrder: [],
    dataSourceAutoMatic: [], // 自动定性且录黑服务
    dataSourceHandlerTip: [], // 处理提示
    dataSourceIvr: [], // IVR外呼
    dataSourceGraphConfig: [], // 推送图配置服务
    dataSourceIdentityVerification: [], // 风险核身决策
    dataSourceWhaleGuard: [], // 鲸盾封禁解封
    dataSourceTripAccount: [], // Trip账号处置
  }
  if (actions?.length > 0) {
    actions.forEach((item, i) => {
      const subjectJson = JSON.parse(item?.subjectJson)
      switch (item.action) {
        case 'SEND_TRIPPAL': {
          const raw = (subjectJson?.receivers || '')
            .split(',')
            .map((s) => (s || '').trim())
            .filter((s) => !!s)
          const tpIds = raw.filter((t) => /^\d+$/.test(t))
          const others = raw.filter((t) => !/^\d+$/.test(t))
          newActions.dataSourceTP.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
            // 先把纯数字归为 TP 群，其它暂放个人，飞书群由编辑页按枚举归类
            personReceivers: others.join(','),
            chatGroups: [],
            tpGroups: tpIds.join(','),
          })
          break
        }
        case 'SEND_QMQ':
          newActions.dataSourceQmq.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        case 'SEND_EMAIL':
          newActions.dataSourceEmail.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        case 'PUSH_COUNTER_LIST':
          newActions.dataSourceCounter.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        // 推送引擎名单库
        case 'PUSH_ENGINE_LIST': {
          const formatJson = {
            ...subjectJson,
            isDelete: subjectJson?.isDelete ? 'isDelete' : 'add',
            // dataMap:JSON.parse(subjectJson?.dataMap)
          }
          const dataMap = []
          const extDataMap = []
          const splitKeys = subjectJson?.splitKeys || []
          for (const key in subjectJson) {
            if (Object.hasOwnProperty.call(subjectJson, key)) {
              const element = subjectJson[key]
              if (key.startsWith('dataMap') && !key.endsWith('[script]')) {
                if (splitKeys?.indexOf(key) !== -1) {
                  dataMap.push({
                    key: key,
                    value: element,
                    splitKey: true,
                  })
                } else {
                  dataMap.push({
                    key: key,
                    value: element,
                  })
                }

              }
            }
          }
          for (const key in subjectJson) {
            if (Object.hasOwnProperty.call(subjectJson, key)) {
              const element = subjectJson[key]
              if (
                key.startsWith('extDataMap') &&
                !key.endsWith('[script]') &&
                key !== 'extDataMap.undefined' //异常数据排除掉
              ) {
                extDataMap.push({
                  key: key,
                  value: element,
                })
              }
            }
          }
          newActions.dataSourceEngine.push({
            action: item.action,
            id: `00${i}`,
            ...formatJson,
            dataMap,
            extDataMap,
          })
          break
        }
        // 推送实时宽表
        case 'WIDE_TABLE': {
          subjectJson?.inputs.forEach(input => {
            if (input.columnName === subjectJson.splitKey) {
              input.splitKey = true;
            }
          });
          delete subjectJson.splitKey;
          subjectJson?.outputs?.forEach((item) => {
            if (item.columnValueType === 'RAW') {
              item.outputType = 'constant'
            } else {
              item.outputType = 'variable'
            }
          })
          subjectJson.isDelete = subjectJson?.isDelete ? 'isDelete' : 'add'
          newActions.dataSourceWIDETABLE.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        }
        // 推送标签平台实时宽表
        case 'RISK_LABEL_WIDE_TABLE': {
          subjectJson?.inputs.forEach(input => {
            if (input.columnName === subjectJson.splitKey) {
              input.splitKey = true;
            }
          });
          delete subjectJson.splitKey;
          subjectJson?.outputs?.forEach((item) => {
            if (item.columnValueType === 'RAW') {
              item.outputType = 'constant'
            } else {
              item.outputType = 'variable'
            }
          })
          subjectJson.isDelete = subjectJson?.isDelete ? 'isDelete' : 'add'
          newActions.dataSourceRiskLabelWideTable.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        }
        // 推送标签平台名单库：属性为 {columnValueType:'ATTRIBUTE'}，脚本为 {columnValueType:'SCRIPT'}
        case 'RISK_LABEL_PUSH_BW_LIST': {
          const getColumnValue = (column) => column?.columnValue ?? undefined
          const extData = {}
          RISK_LABEL_BW_EXT_FIELDS.forEach(({ key }) => {
            extData[key] = getColumnValue(subjectJson?.[key])
          })
          newActions.dataSourceRiskLabelBwList.push({
            action: item.action,
            id: `00${i}`,
            operation: subjectJson?.operation || 'update',
            listNo: subjectJson?.listNo,
            dimensions: (subjectJson?.dimensions || []).map((dimension) => ({
              key: dimension?.key,
              value: getColumnValue(dimension?.value),
              split: !!dimension?.split,
            })),
            listHitDetail: getColumnValue(subjectJson?.listHitDetail),
            ttl: riskLabelTtlFromParams(subjectJson?.ttlValue, subjectJson?.ttlUnit),
            relationId: getColumnValue(subjectJson?.relationId),
            extData,
          })
          break
        }

        // 推送变量
        case 'PUSH_VARIABLE':
          newActions.dataSourceVARIABLE.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break

        // 自动定性且录黑 回显数据处理
        case 'OFFLINE_AUTO_WORKSHEET':
          newActions.dataSourceAutoMatic.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        case 'MERCHANT_DISPOSAL':
          newActions.dataSourceMerchant.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break

        case 'PROCESS_TIPS':
          // map转成list
          {
            let keys = Object.keys(subjectJson)
            keys = keys.filter((key) => key.endsWith('.fieldType'))
            newActions.dataSourceHandlerTip = keys.map((key) => {
              const id = key.replace('.fieldType', '')
              const fieldType = subjectJson[id + '.fieldType']
              const content = subjectJson[id + '.content']
              const styles = subjectJson[id + '.styles']

              const action = 'PROCESS_TIPS'
              return { id, fieldType, content, styles, action }
            })
          }
          break
        case 'CREATE_WORKSHEET':
          newActions.dataSourceWorkOrder.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        case 'IVR_OUTBOUND_CALL':
          newActions.dataSourceIvr.push({
            action: item.action,
            id: `00${i}`,
            ...subjectJson,
          })
          break
        case 'PUSH_GRAPH_CONFIG':
          newActions.dataSourceGraphConfig.push({
            action: item.action,
            id: `00${i}`,
            operationType: subjectJson?.operationType || 'INSERT',
            configId: subjectJson?.configId,
            mediums: subjectJson?.mediums || [],
          })
          break
        case 'PUSH_IDENTITY_VERIFICATION': {
          // API 使用 dataType 字段，内部（AttrFeatureSelect）使用 columnName，此处做转换
          const ivFieldFromApi = (f) =>
            f ? { columnName: f.dataType ?? null, columnValue: f.columnValue, columnValueType: f.columnValueType } : null
          newActions.dataSourceIdentityVerification.push({
            action: item.action,
            id: `00${i}`,
            uid: ivFieldFromApi(subjectJson?.uid),
            platform: ivFieldFromApi(subjectJson?.platform),
            serverFrom: ivFieldFromApi(subjectJson?.serverFrom),
            clientVersion: ivFieldFromApi(subjectJson?.clientVersion),
            multipleRequired: subjectJson?.multipleRequired ?? false,
            validList: (subjectJson?.validList || []).map((v, idx) => ({
              priority: v.priority ?? idx + 1,
              verificationType: v.verificationType,
              userName: ivFieldFromApi(v.userName),
              userIdNo: ivFieldFromApi(v.userIdNo),
              userEmail: ivFieldFromApi(v.userEmail),
              userMobile: ivFieldFromApi(v.userMobile),
              countryCode: ivFieldFromApi(v.countryCode),
              credentialId: ivFieldFromApi(v.credentialId),
            })),
          })
          break
        }
        case 'ANTIBOT_BLOCK_UNBLOCK':
          newActions.dataSourceWhaleGuard.push({
            id: `00${i}`,
            ...subjectJson,
          })
          break
        // Trip账号处置：uid / context 从 API 的数组格式转为内部使用的对象格式
        case 'TRIP_ACCOUNT_DISPOSAL': {
          const uidArr = Array.isArray(subjectJson?.uid) ? subjectJson.uid : []
          const contextArr = Array.isArray(subjectJson?.context) ? subjectJson.context : []
          newActions.dataSourceTripAccount.push({
            action: item.action,
            id: `00${i}`,
            operation: subjectJson?.operation || 'block',
            uid: uidArr.map((v) => ({
              columnValue: v?.columnValue,
              columnValueType: v?.columnValueType,
            })),
            reason: subjectJson?.reason,
            freezeDays: subjectJson?.freezeDays,
            context: contextArr.map((v) => ({
              columnValue: v?.columnValue,
              columnValueType: v?.columnValueType,
            })),
            remark: subjectJson?.remark,
          })
          break
        }
        default:
          break
      }
    })
  }
  return newActions
}
/**
 *
 * @param {*} actions
 * action配置数据转化成参数
 * action提交参数变化
 */
export const actionsToParams = (
  {
    dataSourceTP = [],
    dataSourceQmq = [],
    dataSourceEmail = [],
    dataSourceCounter = [],
    dataSourceEngine = [],
    dataSourceWIDETABLE = [],
    dataSourceRiskLabelWideTable = [],
    dataSourceRiskLabelBwList = [], // 推送标签平台名单库
    dataSourceVARIABLE = [],
    dataSourceMerchant = [],
    dataSourceWorkOrder = [],
    dataSourceAutoMatic = [], // 自动定性且录黑服务
    dataSourceHandlerTip = [], // 处理提示
    dataSourceIvr = [], // IVR外呼
    dataSourceGraphConfig = [], // 推送图配置服务
    dataSourceIdentityVerification = [], // 风险核身决策
    dataSourceWhaleGuard = [], // 鲸盾封禁解封
    dataSourceTripAccount = [], // Trip账号处置
  },
  actionsType = [
    'SEND_TRIPPAL',
    'SEND_QMQ',
    'SEND_EMAIL',
    'PUSH_ENGINE_LIST',
    'WIDE_TABLE', // 推送实时宽表
    'RISK_LABEL_WIDE_TABLE', // 推送标签平台实时宽表
    'RISK_LABEL_PUSH_BW_LIST', // 推送标签平台名单库
    'PUSH_VARIABLE',
    'MERCHANT_DISPOSAL',
    'CREATE_WORKSHEET',
    'OFFLINE_AUTO_WORKSHEET', // 自动定性且录黑服务
    'PROCESS_TIPS', // 处理提示
    'IVR_OUTBOUND_CALL', // IVR外呼
    'PUSH_GRAPH_CONFIG', // 推送图配置服务
    'PUSH_IDENTITY_VERIFICATION', // 风险核身决策
    'ANTIBOT_BLOCK_UNBLOCK', // 鲸盾封禁解封
    'TRIP_ACCOUNT_DISPOSAL', // Trip账号处置
  ]
) => {
  let actions = []
  // 发送飞书消息（合并个人账号与群聊ID到 receivers，英文逗号分隔）
  actionsType.includes('SEND_TRIPPAL') &&
    dataSourceTP?.forEach((item) => {
      const personalList = (item?.personReceivers || '')
        .split(',')
        .map((s) => (s || '').trim())
        .filter((s) => !!s)
      const groupList = Array.isArray(item?.chatGroups) ? item.chatGroups : []
      const tpList = (item?.tpGroups || '')
        .split(',')
        .map((s) => (s || '').trim())
        .filter((s) => !!s && /^\d+$/.test(s))
      const mergedReceivers = Array.from(new Set([...personalList, ...groupList, ...tpList])).join(',')

      const subjectJson = {
        receivers: mergedReceivers,
        content: item?.content,
      }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('SEND_QMQ') &&
    dataSourceQmq?.forEach((item) => {
      const subjectJson = {
        topic: item?.topic,
        body: item?.body,
        payloadKey: item?.payloadKey,
      }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('SEND_EMAIL') &&
    dataSourceEmail?.forEach((item) => {
      const subjectJson = {
        receivers: item?.receivers,
        subject: item?.subject,
        content: item?.content,
      }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })

  if (actionsType.includes('PROCESS_TIPS')) {
    const subjectJsonMap = dataSourceHandlerTip?.reduce((previous, current) => {
      const { id, content, fieldType, styles } = current

      previous[id + '.fieldType'] = fieldType
      previous[id + '.content'] = content
      previous[id + '.styles'] = styles
      return previous
    }, {})
    actions.push({
      action: 'PROCESS_TIPS',
      subjectJson: JSON.stringify(subjectJsonMap),
    })
  }


  //提交接口时传入参extDataMap 推送引擎名单库
  actionsType.includes('PUSH_ENGINE_LIST') &&
    dataSourceEngine?.forEach(
      ({ listNo, listHitDetail, dataMap, ttl,
        action, relationId, extDataMap, isDelete
      }) => {
        const splitKeyList = []
        console.log('dataMap', dataMap)
        const formatDataMap = dataMap.reduce((previous, current) => {
          previous[current.key] = current.value
          if (current.splitKey) {
            splitKeyList.push(current.key)
          }
          return previous
        }, {})
        console.log('formatDataMap', formatDataMap)
        console.log('splitKeyList', splitKeyList)
        const formatExtData = {}
        for (const key in extDataMap) {
          if (extDataMap.hasOwnProperty(key) && !extDataMap[key].key) {
            // const newKey = extDataMap[key].key.replace("extDataMap.", "");
            // formatExtData[newKey] = extDataMap[key].value;
            formatExtData[`extDataMap.${key}`] = extDataMap[key]
          } else if (
            extDataMap.hasOwnProperty(key) &&
            extDataMap[key] &&
            extDataMap[key].key &&
            extDataMap[key].key.startsWith('extDataMap.')
          ) {
            const newKey = extDataMap[key].key
            formatExtData[newKey] = extDataMap[key].value
          }
        }
        const isDeleteData = isDelete === 'isDelete' ? true : false
        const subjectJson = {
          listNo,
          ...formatDataMap,
          ttl,
          listHitDetail,
          relationId,
          ...formatExtData,
          isDelete: isDeleteData,
          splitKeys: splitKeyList,

        }
        console.log('subjectJson', subjectJson)
        actions.push({
          action,
          subjectJson: JSON.stringify(subjectJson),
        })
      }
    )
  // 推送实时宽表
  actionsType.includes('WIDE_TABLE') &&
    dataSourceWIDETABLE?.forEach(({ tableName, inputs, outputs, action, isDelete }) => {
      const subjectJson = { tableName, inputs, outputs, isDelete: isDelete === 'isDelete' ? true : false }
      let splitKeyValue = null;
      console.log('inputs宽表提交', inputs)
      subjectJson?.inputs?.forEach(input => {
        if (input.splitKey === true) {
          splitKeyValue = input?.columnName;
          delete input.splitKey;
        }
      });

      subjectJson.splitKey = splitKeyValue;
      console.log('subjectJson宽表', subjectJson)
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // 推送标签平台实时宽表
  actionsType.includes('RISK_LABEL_WIDE_TABLE') &&
    dataSourceRiskLabelWideTable?.forEach(({ tableName, inputs, outputs, action, isDelete }) => {
      const subjectJson = { tableName, inputs, outputs, isDelete: isDelete === 'isDelete' ? true : false }
      let splitKeyValue = null;
      subjectJson?.inputs?.forEach(input => {
        if (input.splitKey === true) {
          splitKeyValue = input?.columnName;
          delete input.splitKey;
        }
      });
      subjectJson.splitKey = splitKeyValue;
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // 推送标签平台名单库：删除时只保留 operation、listNo、dimensions，其余字段传 null
  actionsType.includes('RISK_LABEL_PUSH_BW_LIST') &&
    dataSourceRiskLabelBwList?.forEach(
      ({ action, operation = 'update', listNo, dimensions = [], listHitDetail, ttl, relationId, extData = {} }) => {
        const isDelete = operation === 'delete'
        // 脚本字段：无输入时整个字段传 null
        const toScript = (val) =>
          !isDelete && val !== undefined && val !== null && `${val}`.trim() !== ''
            ? { columnValueType: 'SCRIPT', columnValue: val }
            : null
        const { ttlValue, ttlUnit } = isDelete
          ? { ttlValue: null, ttlUnit: null }
          : riskLabelTtlToParams(ttl)
        const extParams = {}
        RISK_LABEL_BW_EXT_FIELDS.forEach(({ key }) => {
          extParams[key] = toScript(extData?.[key])
        })
        const subjectJson = {
          operation,
          listNo,
          dimensions: (dimensions || [])
            .filter((dimension) => dimension?.key)
            .map(({ key, value, split }) => ({
              key,
              value: { columnValueType: 'ATTRIBUTE', columnValue: value },
              split: !!split,
            })),
          listHitDetail: toScript(listHitDetail),
          ttlValue,
          ttlUnit,
          relationId: toScript(relationId),
          ...extParams,
        }
        actions.push({
          action: action || 'RISK_LABEL_PUSH_BW_LIST',
          subjectJson: JSON.stringify(subjectJson),
        })
      }
    )
  // 推送实时变量
  actionsType.includes('PUSH_VARIABLE') &&
    dataSourceVARIABLE?.forEach(({ tableName, columns, action }) => {
      const subjectJson = { tableName, columns }
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('PUSH_GRAPH_CONFIG') &&
    dataSourceGraphConfig?.forEach(({ action, configId, operationType, mediums }) => {
      const subjectJson = {
        configId,
        operationType,
        mediums: mediums || [],
      }
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // 自动定性且录黑服务保存提交 快速规则深度规则提交
  actionsType.includes('OFFLINE_AUTO_WORKSHEET') &&
    dataSourceAutoMatic?.forEach(({ judgeType, columns, action, blackColumns }) => {
      const subjectJson = { columns: columns.concat(blackColumns) }

      // 往数组中添加对象
      const addObject = (obj) => {
        // 检查是否已存在相同对象
        const existingIndex = subjectJson?.columns.findIndex((item) => {
          // 对象的唯一属性相同
          return item.columnValue === obj.columnValue
        })

        // 如果找不到相同对象，则将新对象添加到数组中
        if (existingIndex === -1) {
          subjectJson?.columns.push(obj)
        }
      }
      if (judgeType === 'judgeB') {
        addObject({
          columnName: 'judgeType',
          columnValue: 'M',
          columnValueType: 'RAW',
        })
      } else if (judgeType === 'judgeA') {
        addObject({
          columnName: 'judgeType',
          columnValue: 'A',
          columnValueType: 'RAW',
        })
      }

      subjectJson.columns = subjectJson?.columns?.filter(
        (column) => column && column.columnName !== undefined && column.columnValue !== undefined
      )

      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('MERCHANT_DISPOSAL') &&
    dataSourceMerchant?.forEach(({ columns, action }) => {
      const subjectJson = { columns }
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('CREATE_WORKSHEET') &&
    dataSourceWorkOrder?.forEach(({ worksheetType, action }) => {
      const subjectJson = { worksheetType }
      actions.push({
        action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  actionsType.includes('IVR_OUTBOUND_CALL') &&
    dataSourceIvr?.forEach((item) => {
      const planDialTime = item.planDialTime?.columnValue
        ? {
            columnValue: item.planDialTime.columnValue,
            columnValueType: item.planDialTime.columnValueType,
          }
        : undefined
      const subjectJson = {
        skillGroup: item.skillGroup,
        ivrFlow: item.ivrFlow,
        dnis: item.dnis,
        retryStrategy: item.retryStrategy,
        languageCode: item.languageCode,
        ttlDays: item.ttlDays,
        maxRetryCount: item.maxRetryCount,
        retryInterval: item.retryInterval,
        planDialTime,
        tts1: item.tts1,
        uui: item.uui,
        extData: item.extData,
      }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // 风险核身决策：内部使用 columnName，API 使用 dataType，提交时做转换
  actionsType.includes('PUSH_IDENTITY_VERIFICATION') &&
    dataSourceIdentityVerification?.forEach((item) => {
      const ivFieldToApi = (f) =>
        f ? { dataType: f.columnName ?? null, columnValue: f.columnValue, columnValueType: f.columnValueType } : null
      const validList = (item.validList || []).map((v, idx) => ({
        priority: idx + 1,
        verificationType: v.verificationType,
        userName: v.verificationType === 'face' ? ivFieldToApi(v.userName) : null,
        userIdNo: v.verificationType === 'face' ? ivFieldToApi(v.userIdNo) : null,
        userEmail: v.verificationType === 'email' ? ivFieldToApi(v.userEmail) : null,
        userMobile: v.verificationType === 'mobile' ? ivFieldToApi(v.userMobile) : null,
        countryCode: v.verificationType === 'mobile' ? ivFieldToApi(v.countryCode) : null,
        credentialId: v.verificationType === 'passkey' ? ivFieldToApi(v.credentialId) : null,
      }))
      const subjectJson = {
        uid: ivFieldToApi(item.uid),
        platform: ivFieldToApi(item.platform),
        serverFrom: ivFieldToApi(item.serverFrom),
        clientVersion: ivFieldToApi(item.clientVersion),
        multipleRequired: item.multipleRequired ?? false,
        validList,
      }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // 鲸盾封禁解封
  actionsType.includes('ANTIBOT_BLOCK_UNBLOCK') &&
    dataSourceWhaleGuard?.forEach((item) => {
      const isBan = (item?.operation ?? 'block') === 'block'
      const hasSafeInterval =
        item?.safeIntervalSeconds !== undefined &&
        item?.safeIntervalSeconds !== null &&
        item?.safeIntervalSeconds !== ''
      const subjectJson = isBan
        ? {
            operation: item?.operation,
            listId: item?.listId,
            dimension: item?.dimension,
            action: item?.action,
            durationSecond: item?.durationSecond,
            ...(hasSafeInterval ? { safeIntervalSeconds: Number(item.safeIntervalSeconds) } : {}),
            values: item?.values,
          }
        : {
            operation: item?.operation,
            listId: item?.listId,
            dimension: item?.dimension,
            values: item?.values,
          }
      actions.push({
        action: 'ANTIBOT_BLOCK_UNBLOCK',
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  // Trip账号处置：uid / context 使用 [{columnValue, columnValueType}] 数组格式
  actionsType.includes('TRIP_ACCOUNT_DISPOSAL') &&
    dataSourceTripAccount?.forEach((item) => {
      const toArr = (v) =>
        (Array.isArray(v) ? v : [])
          .filter((x) => x && x.columnValue !== undefined && x.columnValue !== null && x.columnValue !== '')
          .map((x) => ({
            columnValue: x.columnValue,
            columnValueType: x.columnValueType,
          }))
      const subjectJson = {
        uid: toArr(item?.uid),
        reason: item?.reason,
        context: toArr(item?.context),
      }
      if (item?.freezeDays !== undefined && item?.freezeDays !== null && item?.freezeDays !== '') {
        subjectJson.freezeDays = Number(item.freezeDays)
      }
      if (item?.remark) {
        subjectJson.remark = item.remark
      }
      actions.push({
        action: 'TRIP_ACCOUNT_DISPOSAL',
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  return actions
}
