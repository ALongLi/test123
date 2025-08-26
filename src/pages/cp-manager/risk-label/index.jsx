import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import TableList from '@/views/cp-manager/RiskLabel/TableList'
@MyHocPage
class Index extends BasePage {
    static menuRule = ['M00000112']
    render() {
        const { userInfo: { roles }, goto, eventPointRead, eventPointWrite } = this.props
        return (
            <div className="main-con">
                <TableList goto={goto} roles={roles} eventPointRead={eventPointRead} eventPointWrite={eventPointWrite} />
            </div>
        )
    }
}
export default Index 