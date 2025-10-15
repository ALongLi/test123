/*
 * @Description: 决策分管理-查看详情页面
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import DetailsView from '@/views/StrategyManage/DesionPoint/DetailsView'
import { getRiskLevelDetail } from '@/services/strategy-manage'

@MyHocPage
class Index extends BasePage {
    static menuRule = ["M00000032", "risk_level:view"]
    constructor(props) {
        super(props)
    }
    async componentDidMount() {
        const { ruleNo = '', ruleVersion = '' } = this.props.query || {}
        let details = {}
        if (ruleNo) {
            const res = await getRiskLevelDetail({ configNo: ruleNo, ruleVersion })
            if (res.code === '0') {
                details = res.body || {}
            }
        }
        this.setState({ details })
    }
    render() {
        const {
            userInfo: { roles },
            goto,
        } = this.props
        const { details } = this.state || {}
        return (
            <div className="main-con">
                {details && <DetailsView goto={goto} roles={roles} details={details} />}
            </div>
        )
    }
}
function mapStateToProps(state) {
    return {}
}
export default connect(mapStateToProps)(Index) 