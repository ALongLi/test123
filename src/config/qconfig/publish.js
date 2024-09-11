const topublish = {
  anyRuleEdit: ['release_order:create'],
  anyRuleDelete: ['shopping_cart:delete', 'FP30642','B00000073'],
}
const publish_list = {
  anyRule: ['release_order:create'],
  reportViewRule: ['release_bypass_report:view', 'FP30655','B00000081','B00000082'],
}
const history = {
  linkUrlTyp: { WHITE_LIST: 'white_list_rule/view/' },
}
const publish_approve = {
  anyRule: ['release_order:apply', 'FP30662','B00000080','B00000085','B00000089','B00000091','B00000093'],
}

export default {
  topublish,
  publish_list,
  history,
  publish_approve,
}
