import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import DetailsView from '@/views/cp-manager/RiskLabel/DetailsView'
@MyHocPage
class Index extends BasePage {
    render() {
        const { goto } = this.props
        return (
            <div className="main-con">
                <DetailsView goto={goto} />
            </div>
        )
    }
}
export default Index 