import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import Details from '@/views/cp-manager/RiskLabel/Details'
@MyHocPage
class Index extends BasePage {
    render() {
        const { goto } = this.props
        return (
            <div className="main-con">
                <Details goto={goto} />
            </div>
        )
    }
}
export default Index 