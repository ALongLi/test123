const topublish = {
  anyRuleEdit: ['release_order:create'],
  anyRuleDelete: ['shopping_cart:delete'],
}
const publish_list = {
  anyRule: ['release_order:create'],
  reportViewRule: ['release_bypass_report:view'],
}
const history = {
  linkUrlTyp: { WHITE_LIST: 'white_list_rule/view/' },
}
const publish_approve = {
  anyRule: ['release_order:apply'],
}

export default {
  topublish,
  publish_list,
  history,
  publish_approve,
}
