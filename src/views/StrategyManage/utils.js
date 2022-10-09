/**
 *
 * @param {*} actions
 * 参数转化成actions配置数据
 */
 export const paramsToActions = (actions) => {
  let newActions = {
    dataSourceQmq: [],
    dataSourceEmail: [],
    dataSourceCounter: [],
  }
  if (actions?.length > 0) {
    actions.forEach((item, i) => {
      const subjectJson = JSON.parse(item?.subjectJson)
      switch (item.action) {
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
 */
export const actionsToParams = (
  { dataSourceQmq = [], dataSourceEmail = [], dataSourceCounter = [] },
  actionsType = ['SEND_QMQ', 'SEND_EMAIL', 'PUSH_COUNTER_LIST']
) => {
  let actions = []
  actionsType.includes('SEND_QMQ') &&
    dataSourceQmq?.forEach((item) => {
      const subjectJson = {
        topic: item?.topic,
        body: item?.body,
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
  actionsType.includes('PUSH_COUNTER_LIST') &&
    dataSourceCounter?.forEach((item) => {
      const subjectJson = { no: item?.no, prop: item?.prop, time: item?.time }
      actions.push({
        action: item.action,
        subjectJson: JSON.stringify(subjectJson),
      })
    })
  return actions
}
