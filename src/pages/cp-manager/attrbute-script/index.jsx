/*
 * @Author: zhenwangYang
 * @Date: 2023-4-7
 * @LastEditTime: 2023-4-7
 * @LastEditors: zhenwangYang
 * @Description: 标准属性管理
 */
import React, { Component } from 'react'
import { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/AttrbuteScript'
import TableListNew from '@/views/cp-manager/AttrbuteScript/AttrbuteScriptNew'
import { platform } from '@/utils'

@MyHocPage
class Index extends Component {
  render() {
    const {
      userInfo: { roles },
      goto,
      eventPointRead,
      eventPointWrite,
      tenantDomain: { rsk_tenant_id = '' },
    } = this.props
    const isNew = platform === 'nse' && rsk_tenant_id === 'finance'
    return (
      <div className="main-con">
        <TableListNew
          goto={goto}
          roles={roles}
          isNew={isNew} //nse 金融租户
          eventPointRead={eventPointRead}
          eventPointWrite={eventPointWrite}
        />
        {/* {isNew ? (
          <TableListNew
            goto={goto}
            roles={roles}
            isNew={isNew} //nse 金融租户
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
          />
        ) : (
          <TableList
            goto={goto}
            roles={roles}
            eventPointRead={eventPointRead}
            eventPointWrite={eventPointWrite}
          />
        )} */}
      </div>
    )
  }
}

export default Index
