/*
 * 计费配置查看页：复用编辑页的布局，只读展示，不展示保存和版本信息
 */
import { withNavigation } from '@/components/BasePage'

import { BillingConfig } from './index'

function BillingConfigView(props) {
  return <BillingConfig {...props} readOnly />
}

export default withNavigation(BillingConfigView)
